
// ==========================================
// 1. PAGE / SECTION NAVIGATION
// ==========================================

const sectionIds = ["home", "about", "skills", "projects", "contact"];

const pageSections = sectionIds
    .map(id => document.getElementById(id))
    .filter(section => section !== null);

const navigationLinks = document.querySelectorAll('a[href^="#"]');

function showSection(sectionId) {
    const selectedSection = pageSections.find(
        section => section.id === sectionId
    );

    if (!selectedSection) {
        return;
    }

    // Display only the selected section
    pageSections.forEach(section => {
        section.hidden = section.id !== sectionId;
    });

    // Update active navigation link
    document.querySelectorAll(".nav-links a").forEach(link => {
        const isActive = link.getAttribute("href") === "#" + sectionId;

        link.classList.toggle("active", isActive);

        if (isActive) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }
    });

    // Close mobile navigation
    if (navLinks) {
        navLinks.classList.remove("active");
    }

    // Scroll to top
    window.scrollTo(0, 0);

    // Activate reveal animations
    if (revealObserver) {
        selectedSection.querySelectorAll(".reveal").forEach(element => {
            revealObserver.observe(element);
        });
    }
}

// Handle navigation links
navigationLinks.forEach(link => {
    link.addEventListener("click", function (event) {
        const href = this.getAttribute("href");

        if (href === "#") {
            event.preventDefault();
            history.pushState(null, "", "#home");
            showSection("home");
            return;
        }

        const sectionId = href.substring(1);

        if (sectionIds.includes(sectionId)) {
            event.preventDefault();
            history.pushState(null, "", "#" + sectionId);
            showSection(sectionId);
        }
    });
});

// Browser Back and Forward support
window.addEventListener("popstate", function () {
    const sectionId = window.location.hash.substring(1) || "home";
    showSection(sectionIds.includes(sectionId) ? sectionId : "home");
});


// ==========================================
// 2. MOBILE NAVIGATION MENU
// ==========================================

const menuButton = document.getElementById("menuButton");
const navLinks = document.getElementById("navLinks");

if (menuButton && navLinks) {
    menuButton.addEventListener("click", function () {
        navLinks.classList.toggle("active");
    });
}


// ==========================================
// 3. WORKING CONTACT FORM
// ==========================================

const contactForm = document.getElementById("contactForm");

if (contactForm) {

    // Create a message area for success and errors
    let formStatus = document.getElementById("contactFormStatus");

    if (!formStatus) {
        formStatus = document.createElement("p");
        formStatus.id = "contactFormStatus";
        formStatus.className = "contact-form-status";
        formStatus.setAttribute("role", "status");
        formStatus.setAttribute("aria-live", "polite");

        contactForm.appendChild(formStatus);
    }

    contactForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const subject = document.getElementById("subject").value.trim();
        const message = document.getElementById("message").value.trim();

        const recipient = "muhammedsiraj1441@gmail.com";

        // Validate form fields
        if (!name || !email || !subject || !message) {
            formStatus.textContent = "Please complete all fields.";
            formStatus.style.color = "#ff6b6b";
            return;
        }

        // Find submit button
        const submitButton = contactForm.querySelector(
            'button[type="submit"], input[type="submit"]'
        );

        const originalButtonText = submitButton
            ? (submitButton.textContent || submitButton.value)
            : "";

        if (submitButton) {
            submitButton.disabled = true;

            if (submitButton.tagName === "INPUT") {
                submitButton.value = "Sending...";
            } else {
                submitButton.textContent = "Sending...";
            }
        }

        formStatus.textContent = "Sending your message...";
        formStatus.style.color = "#b58aff";

        try {
            // Send message through FormSubmit
            const response = await fetch(
                "https://formsubmit.co/ajax/" + recipient,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },

                    body: JSON.stringify({
                        name: name,
                        email: email,
                        _replyto: email,
                        subject: subject,
                        message: message,
                        _subject: "New Portfolio Contact: " + subject,
                        _template: "table"
                    })
                }
            );

            const result = await response.json();

            if (!response.ok || result.success === false ||
                result.success === "false") {
                throw new Error(
                    result.message || "Your message could not be sent."
                );
            }

            // Successful submission
            formStatus.textContent =
                "Your message has been sent successfully! Thank you for contacting me.";

            formStatus.style.color = "#4ade80";

            contactForm.reset();

        } catch (error) {

            console.error("Contact form error:", error);

            formStatus.textContent =
                "Sorry, your message could not be sent. Please try again later or contact me by email.";

            formStatus.style.color = "#ff6b6b";

        } finally {

            // Restore submit button
            if (submitButton) {
                submitButton.disabled = false;

                if (submitButton.tagName === "INPUT") {
                    submitButton.value = originalButtonText;
                } else {
                    submitButton.textContent = originalButtonText;
                }
            }
        }
    });
}


// ==========================================
// 4. SCROLL REVEAL ANIMATION
// ==========================================

const revealElements = document.querySelectorAll(
    ".section-heading, .about-content, .skill-card, .project-card, .contact-container"
);

const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("active");
            observer.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.15
});

revealElements.forEach(element => {
    element.classList.add("reveal");
});


// ==========================================
// 5. BACK TO TOP BUTTON
// ==========================================

const backToTopButton = document.getElementById("backToTop");

if (backToTopButton) {
    window.addEventListener("scroll", function () {
        if (window.scrollY > 300) {
            backToTopButton.style.display = "block";
        } else {
            backToTopButton.style.display = "none";
        }
    });

    backToTopButton.addEventListener("click", function () {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });
}


// ==========================================
// 6. OPEN CORRECT SECTION ON PAGE LOAD
// ==========================================

const initialSection = window.location.hash.substring(1) || "home";

showSection(
    sectionIds.includes(initialSection) ? initialSection : "home"
);
