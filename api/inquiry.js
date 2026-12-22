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

function formatEnum(value, labels, fallback) {
  return labels[value] || fallback || value;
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

  const fullName = clean(body.fullName, 100);
  const emailAddress = clean(body.emailAddress, 254);
  const phoneNumber = clean(body.phoneNumber, 50);
  const platformName = clean(body.platformName, 150);
  const country = clean(body.country, 80);
  const estimatedLoss = clean(body.estimatedLoss, 40);
  const urgency = clean(body.urgency, 20);
  const caseDetails = clean(body.caseDetails, 4000);
  const countryLabels = {
    US: "United States",
    GB: "United Kingdom",
    CA: "Canada",
    AU: "Australia",
    NZ: "New Zealand",
    IE: "Ireland",
    ZA: "South Africa"
  };
  const lossLabels = {
    "under-10k": "Under $10,000",
    "10k-50k": "$10,000 - $50,000",
    "50k-250k": "$50,000 - $250,000",
    "250k-plus": "$250,000+"
  };
  const urgencyLabel = urgency === "urgent" ? "Urgent" : "Normal";

  if (
    fullName.length < 2 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailAddress) ||
    phoneNumber.length < 7 ||
    platformName.length < 2 ||
    country.length < 2 ||
    caseDetails.length < 20
  ) {
    return response.status(400).json({
      success: false,
      error: "Please complete the required fields with valid information."
    });
  }

  const recipient = process.env.FORMSUBMIT_EMAIL || "contact@caldermont.org";
  const reference = Array.from({ length: 7 }, () =>
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"[Math.floor(Math.random() * 36)]
  ).join("");
  const deliveryController = new AbortController();
  const deliveryTimeout = setTimeout(() => deliveryController.abort(), 10000);

  try {
    const formSubmitResponse = await fetch(`https://formsubmit.co/ajax/${recipient}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      signal: deliveryController.signal,
      body: JSON.stringify({
        "Reference": `#${reference}`,
        "Full name": fullName,
        "Email address": emailAddress,
        "Phone number": phoneNumber,
        "Company / Platform": platformName,
        "Country of residence": formatEnum(country, countryLabels, country),
        "Estimated loss": formatEnum(estimatedLoss, lossLabels, "Not provided"),
        "Urgency": urgencyLabel,
        "Case details": caseDetails,
        _subject: `New Caldermont inquiry ${reference}`,
        _replyto: emailAddress,
        _template: "table",
        _captcha: "false"
      })
    });

    if (!formSubmitResponse.ok) {
      throw new Error(`Form delivery failed with status ${formSubmitResponse.status}`);
    }

    return response.status(200).json({ success: true, reference: `#${reference}` });
  } catch (error) {
    console.error("Inquiry delivery failed:", error.message);
    return response.status(502).json({
      success: false,
      error: "The form could not be sent right now. Please try again or email us directly."
    });
  } finally {
    clearTimeout(deliveryTimeout);
  }
}
