
/* =====================================
   KOVAREL CONTACT SETTINGS
   EDIT THESE THREE SETTINGS
===================================== */

// Company email address
const companyEmail = "jasimproman.7@gmail.com";

// WhatsApp number: country code + number
// Pakistan example format: 923155429918
// Do not include +, spaces or dashes.
const whatsappNumber = "923155429918";

// WhatsApp opening message
const whatsappMessage = "Hello KOVAREL! I would like to discuss a project.";


/* =====================================
   AUTOMATIC CONTACT SETUP
===================================== */

const emailLink = document.getElementById("contact-email");
const phoneLink = document.getElementById("contact-phone");
const whatsappButton = document.getElementById("whatsapp-button");

const validEmail =
  companyEmail !== "YOUR_EMAIL@example.com" &&
  companyEmail.includes("@");

const validPhone =
  /^92\d{10}$/.test(whatsappNumber) &&
  !whatsappNumber.includes("X");

if (emailLink && validEmail) {
  emailLink.textContent = companyEmail;
  emailLink.href = "mailto:" + companyEmail;
}

if (phoneLink && validPhone) {
  phoneLink.textContent = "+" + whatsappNumber;
  phoneLink.href = "tel:+" + whatsappNumber;
}

if (whatsappButton && validPhone) {
  whatsappButton.href =
    "https://wa.me/" + whatsappNumber +
    "?text=" + encodeURIComponent(whatsappMessage);
} else if (whatsappButton) {
  whatsappButton.style.display = "none";
}


/* =====================================
   MOBILE NAVIGATION
===================================== */

const menuToggle = document.getElementById("menu-toggle");
const mainNav = document.getElementById("main-nav");

if (menuToggle && mainNav) {

  menuToggle.addEventListener("click", function() {

    const isOpen = mainNav.classList.toggle("open");

    menuToggle.setAttribute(
      "aria-expanded",
      String(isOpen)
    );

    menuToggle.textContent = isOpen ? "✕" : "☰";

  });

  mainNav.querySelectorAll("a").forEach(function(link) {

    link.addEventListener("click", function() {

      mainNav.classList.remove("open");

      menuToggle.setAttribute(
        "aria-expanded",
        "false"
      );

      menuToggle.textContent = "☰";

    });

  });

}


/* =====================================
   CONTACT FORM
===================================== */

const contactForm = document.getElementById("contact-form");

if (contactForm) {

  contactForm.addEventListener("submit", function(event) {

    event.preventDefault();

    if (!validEmail) {
      alert("Please configure the company email in script.js first.");
      return;
    }

    const name = document.getElementById("name").value.trim();
    const senderEmail = document.getElementById("email").value.trim();
    const subject = document.getElementById("subject").value.trim();
    const message = document.getElementById("message").value.trim();

    const emailBody =
      "Name: " + name + "\n" +
      "Sender Email: " + senderEmail + "\n\n" +
      "Message:\n" + message;

    const mailtoLink =
      "mailto:" + companyEmail +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(emailBody);

    window.location.href = mailtoLink;

  });

}


/* =====================================
   FOOTER YEAR
===================================== */

const yearElement = document.getElementById("year");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}


/* =====================================
   SCROLL ANIMATIONS
===================================== */

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {

  const observer = new IntersectionObserver(function(entries) {

    entries.forEach(function(entry) {

      if (entry.isIntersecting) {

        entry.target.classList.add("visible");
        observer.unobserve(entry.target);

      }

    });

  }, {
    threshold: 0.12
  });

  revealElements.forEach(function(element) {
    observer.observe(element);
  });

} else {

  revealElements.forEach(function(element) {
    element.classList.add("visible");
  });

}
