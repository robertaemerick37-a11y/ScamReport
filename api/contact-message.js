const recentRequests = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;

function getClientIp(request) {
  const forwarded = request.headers["x-forwarded-for"];
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers["x-real-ip"] || "unknown";
}

function clean(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function isAllowedNow(ip) {
  const now = Date.now();
  const entries = (recentRequests.get(ip) || []).filter((time) => now - time < WINDOW_MS);
  if (entries.length >= MAX_REQUESTS) {
    recentRequests.set(ip, entries);
    return false;
  }
  entries.push(now);
  recentRequests.set(ip, entries);
  return true;
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };
    return entities[character];
  });
}

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ success: false, error: "Method not allowed" });
  }

  const ip = getClientIp(request);
  if (!isAllowedNow(ip)) {
    return response.status(429).json({
      success: false,
      error: "Too many submissions. Please wait before trying again."
    });
  }

  const body = request.body || {};
  if (clean(body.website_hp, 200)) {
    return response.status(400).json({ success: false, error: "Submission rejected" });
  }

  const emailAddress = clean(body.emailAddress, 254);
  const message = clean(body.message, 1500);
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailAddress) ||
    message.length < 10 ||
    body.officialReportNotice !== true
  ) {
    return response.status(400).json({
      success: false,
      error: "Enter a valid email, a short website question, and confirm the notice."
    });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) {
    console.error("Email delivery is not configured: set RESEND_API_KEY and RESEND_FROM_EMAIL.");
    return response.status(503).json({
      success: false,
      error: "Email delivery is not configured yet. Please try again later or email contact@caldermont.org."
    });
  }

  const deliveryController = new AbortController();
  const deliveryTimeout = setTimeout(() => deliveryController.abort(), 10000);
  const text = `Website message\n\nReply-to: ${emailAddress}\n\nMessage:\n${message}\n\nThis message was submitted as a website question, not an official scam report.`;
  const html = `<p><strong>Website message</strong></p><p><strong>Reply-to:</strong> ${escapeHtml(emailAddress)}</p><p><strong>Message:</strong></p><p style="white-space:pre-wrap;">${escapeHtml(message)}</p><hr><p>This message was submitted as a website question, not an official scam report.</p>`;

  try {
    const deliveryResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      signal: deliveryController.signal,
      body: JSON.stringify({
        from,
        to: ["contact@caldermont.org"],
        reply_to: emailAddress,
        subject: "Website question | Caldermont",
        text,
        html
      })
    });

    const deliveryResult = await deliveryResponse.json();
    if (!deliveryResponse.ok || !deliveryResult.id) {
      console.error("Resend rejected website message:", deliveryResponse.status);
      return response.status(502).json({
        success: false,
        error: "We couldn't send your message. Please try again or email contact@caldermont.org."
      });
    }

    return response.status(200).json({ success: true });
  } catch (error) {
    console.error("Resend website message failed:", error.name);
    return response.status(502).json({
      success: false,
      error: "The message could not be sent right now. Please try again or email contact@caldermont.org."
    });
  } finally {
    clearTimeout(deliveryTimeout);
  }
}
