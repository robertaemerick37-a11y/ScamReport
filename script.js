document.addEventListener('DOMContentLoaded', function () {
  // ==========================================
  // File a Complaint Smooth Scroll Action
  // ==========================================
  var button = document.getElementById('complaintButton');
  if (button) {
    button.addEventListener('click', function (e) {
      e.preventDefault(); // Prevents default link/button jumps
      
      // Target the contact section element
      var contactSection = document.querySelector('.contact-section') || document.getElementById('contactSection');
      
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  // Hamburger menu toggle
  var hamburgerBtn = document.getElementById('hamburgerBtn');
  var mainNav = document.getElementById('mainNav');

  if (hamburgerBtn && mainNav) {
    hamburgerBtn.addEventListener('click', function () {
      hamburgerBtn.classList.toggle('active');
      mainNav.classList.toggle('active');
      document.body.classList.toggle('menu-open');
    });

    // Close menu when a link is clicked
    var navLinks = mainNav.querySelectorAll('a');
    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        hamburgerBtn.classList.remove('active');
        mainNav.classList.remove('active');
        document.body.classList.remove('menu-open');
      });
    });

    // Close menu when clicking outside
    document.addEventListener('click', function (event) {
      if (!hamburgerBtn.contains(event.target) && !mainNav.contains(event.target)) {
        hamburgerBtn.classList.remove('active');
        mainNav.classList.remove('active');
        document.body.classList.remove('menu-open');
      }
    });
  }

  // ==========================================
  // Dynamic Counter Animation
  // ==========================================
  var counters = document.querySelectorAll('.stat-number[data-target]');
  var speed = 2000; // Total duration of animation in milliseconds (2 seconds)

  counters.forEach(function (counter) {
    var target = parseInt(counter.getAttribute('data-target'), 10);
    var startTime = null;

    function updateCount(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = timestamp - startTime;
      
      // Calculate current value based on time progress
      var currentValue = Math.min(Math.floor((progress / speed) * target), target);
      
      counter.innerText = currentValue;

      if (progress < speed) {
        requestAnimationFrame(updateCount);
      }
    }

    requestAnimationFrame(updateCount);
  });

  // ==========================================
  // FAQ Accordion Interactivity
  // ==========================================
  var accordionHeaders = document.querySelectorAll('.accordion-header');

  accordionHeaders.forEach(function (header) {
    header.addEventListener('click', function () {
      var currentItem = this.parentElement;
      
      // Close all other open accordion rows
      document.querySelectorAll('.accordion-item').forEach(function (item) {
        if (item !== currentItem) {
          item.classList.remove('active');
        }
      });

      // Toggle the active class on the clicked element
      currentItem.classList.toggle('active');
    });
  });

  // ==========================================
  // Testimonials Slider Logic (8 Cards Shift + 6s Autoplay)
  // ==========================================
  var track = document.getElementById('testimonialTrack');
  var dots = document.querySelectorAll('#carouselDots .dot');
  var counterDisplay = document.getElementById('carouselCounter');
  var prevBtn = document.getElementById('prevTestimonial');
  var nextBtn = document.getElementById('nextTestimonial');
  
  var currentIndex = 0;
  var totalItems = dots.length;
  var autoplayTimer = null;

  function updateCarousel(index) {
    if (!track) return;
    
    var cards = document.querySelectorAll('.testimonial-card');
    if (cards.length === 0) return;

    // Calculate exact width to translate (Card width + layout gap spacing)
    var cardWidth = cards[0].getBoundingClientRect().width;
    var gap = 24; 
    var moveAmount = index * (cardWidth + gap);

    // Slide the track container horizontally
    track.style.transform = 'translateX(-' + moveAmount + 'px)';
    
    // Update the layout dot indicators
    dots.forEach(function(dot, i) {
      if (i === index) dot.classList.add('active');
      else dot.classList.remove('active');
    });
    
    // Update text numerical counter
    if (counterDisplay) {
      counterDisplay.innerText = (index + 1) + " / " + totalItems;
    }
    
    currentIndex = index;
  }

  function handleNextSlide() {
    var visibleCards = window.innerWidth <= 640 ? 1 : (window.innerWidth <= 1024 ? 2 : 3);
    var maxIndex = totalItems - visibleCards;
    
    var nextIndex = currentIndex + 1;
    if (nextIndex > maxIndex) nextIndex = 0; // Loops back cleanly to start
    
    updateCarousel(nextIndex);
  }

  function startAutoplay() {
    stopAutoplay(); // Clear any existing intervals safely
    autoplayTimer = setInterval(handleNextSlide, 6000); // 6000ms = 6 seconds
  }

  function stopAutoplay() {
    if (autoplayTimer) {
      clearInterval(autoplayTimer);
    }
  }

  if (nextBtn && prevBtn) {
    nextBtn.addEventListener('click', function() {
      handleNextSlide();
      startAutoplay(); // Resets the 6-second timer on manual click
    });

    prevBtn.addEventListener('click', function() {
      var visibleCards = window.innerWidth <= 640 ? 1 : (window.innerWidth <= 1024 ? 2 : 3);
      var maxIndex = totalItems - visibleCards;
      
      var prevIndex = currentIndex - 1;
      if (prevIndex < 0) prevIndex = maxIndex; // Jumps to end structural index bounds
      
      updateCarousel(prevIndex);
      startAutoplay(); // Resets the 6-second timer on manual click
    });

    // Handle recalculating offsets smoothly if browser scales dynamically
    window.addEventListener('resize', function() {
      updateCarousel(currentIndex);
    });

    // Fire off the autoplay interval loop on initial script load
    startAutoplay();
  }

  // ==========================================
  // Validated Server-Side Inquiry Submission
  // ==========================================

  var recoveryForm = document.getElementById("recoveryForm");
  var successCard = document.getElementById("successCard");
  var formTitleTag = document.getElementById("formTitleTag");
  var referenceCode = document.getElementById("referenceCode");
  var resetFormBtn = document.getElementById("resetFormBtn");

  if (recoveryForm && successCard) {
    recoveryForm.addEventListener("submit", function (event) {
      event.preventDefault();

      var honeypot = document.getElementById("website_hp");
      if (honeypot && honeypot.value !== "") {
        console.warn("Spam submission detected.");
        return;
      }

      var fullName = document.getElementById("fullName");
      var emailAddress = document.getElementById("emailAddress");
      var phoneNumber = document.getElementById("phoneNumber");
      var platformName = document.getElementById("platformName");
      var country = document.getElementById("country");
      var estimatedLoss = document.getElementById("estimatedLoss");
      var urgency = document.querySelector('input[name="urgency"]:checked');
      var caseDetails = document.getElementById("caseDetails");

      if (fullName) fullName.value = fullName.value.trim();
      if (emailAddress) emailAddress.value = emailAddress.value.trim();
      if (phoneNumber) phoneNumber.value = phoneNumber.value.trim();
      if (platformName) platformName.value = platformName.value.trim();
      if (country) country.value = country.value.trim();
      if (estimatedLoss) estimatedLoss.value = estimatedLoss.value.trim();
      if (caseDetails) caseDetails.value = caseDetails.value.trim();

      var submitBtn = recoveryForm.querySelector('button[type="submit"]');
      var originalBtnText = submitBtn ? submitBtn.textContent : "SUBMIT CASE INQUIRY";

      if (submitBtn) {
        submitBtn.textContent = "SENDING...";
        submitBtn.disabled = true;
      }

      var formStatus = document.getElementById("formStatus");
      if (formStatus) formStatus.style.display = "none";

      var payload = {
        website_hp: document.getElementById("website_hp")?.value || "",
        fullName: fullName ? fullName.value : "",
        emailAddress: emailAddress ? emailAddress.value : "",
        phoneNumber: phoneNumber ? phoneNumber.value : "",
        platformName: platformName ? platformName.value : "",
        country: country ? country.value : "",
        estimatedLoss: estimatedLoss ? estimatedLoss.value : "",
        urgency: urgency ? urgency.value : "normal",
        caseDetails: caseDetails ? caseDetails.value : "",
        _subject: "New Caldermont inquiry",
        _captcha: "false"
      };

      var requestController = new AbortController();
      var requestTimeout = window.setTimeout(function () {
        requestController.abort();
      }, 20000);

      fetch("/api/inquiry", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        signal: requestController.signal,
        body: JSON.stringify(payload)
      })
        .then(function (response) {
          return response.json().then(function (data) {
            if (!response.ok) {
              throw new Error(data.error || "Submission failed with status " + response.status);
            }
            return data;
          });
        })
        .then(function (data) {
          if (!data || data.success !== true) {
            throw new Error(data && data.error ? data.error : "Submission was not accepted.");
          }
          if (referenceCode) {
            referenceCode.textContent = "Reference: " + data.reference;
          }

          recoveryForm.style.display = "none";
          if (formTitleTag) formTitleTag.style.display = "none";
          successCard.style.display = "block";
          recoveryForm.reset();
        })
        .catch(function (error) {
          console.error("Inquiry submission error:", error);
          var formStatus = document.getElementById("formStatus");
          if (formStatus) {
            formStatus.textContent = error.name === "AbortError"
              ? "The request timed out. Please try again or email contact@caldermont.org."
              : (error.message || "The form could not be sent. Please try again or email contact@caldermont.org.");
            formStatus.style.display = "block";
          }
        })
        .finally(function () {
          window.clearTimeout(requestTimeout);
          if (submitBtn) {
            submitBtn.textContent = originalBtnText;
            submitBtn.disabled = false;
          }
        });
    });

    if (resetFormBtn) {
      resetFormBtn.addEventListener("click", function () {
        successCard.style.display = "none";
        recoveryForm.style.display = "block";
        if (formTitleTag) formTitleTag.style.display = "inline-block";
      });
    }
  }
});