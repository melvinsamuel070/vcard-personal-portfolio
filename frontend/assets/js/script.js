'use strict';

// =============================
// Element Toggle
// =============================
const elementToggleFunc = function (elem) {
    elem.classList.toggle("active");
};

// =============================
// Sidebar
// =============================
const sidebar = document.querySelector("[data-sidebar]");
const sidebarBtn = document.querySelector("[data-sidebar-btn]");

if (sidebar && sidebarBtn) {
    sidebarBtn.addEventListener("click", function () {
        elementToggleFunc(sidebar);
    });
}

// =============================
// Testimonials
// =============================
const testimonialsItem = document.querySelectorAll("[data-testimonials-item]");
const modalContainer = document.querySelector("[data-modal-container]");
const modalCloseBtn = document.querySelector("[data-modal-close-btn]");
const overlay = document.querySelector("[data-overlay]");

const modalImg = document.querySelector("[data-modal-img]");
const modalTitle = document.querySelector("[data-modal-title]");
const modalText = document.querySelector("[data-modal-text]");

const testimonialsModalFunc = function () {
    if (modalContainer) modalContainer.classList.toggle("active");
    if (overlay) overlay.classList.toggle("active");
};

for (let i = 0; i < testimonialsItem.length; i++) {
    testimonialsItem[i].addEventListener("click", function () {
        if (modalImg) modalImg.src = this.querySelector("[data-testimonials-avatar]").src;
        if (modalImg) modalImg.alt = this.querySelector("[data-testimonials-avatar]").alt;
        if (modalTitle) modalTitle.innerHTML = this.querySelector("[data-testimonials-title]").innerHTML;
        if (modalText) modalText.innerHTML = this.querySelector("[data-testimonials-text]").innerHTML;

        testimonialsModalFunc();
    });
}

if (modalCloseBtn) modalCloseBtn.addEventListener("click", testimonialsModalFunc);
if (overlay) overlay.addEventListener("click", testimonialsModalFunc);

// =============================
// Portfolio Filter
// =============================
const select = document.querySelector("[data-select]");
const selectItems = document.querySelectorAll("[data-select-item]");
const selectValue = document.querySelector("[data-select-value]");
const filterBtn = document.querySelectorAll("[data-filter-btn]");
const filterItems = document.querySelectorAll("[data-filter-item]");

if (select) {
    select.addEventListener("click", function () {
        elementToggleFunc(this);
    });
}

const filterFunc = function (selectedValue) {
    filterItems.forEach(item => {
        if (selectedValue === "all" || selectedValue === item.dataset.category) {
            item.classList.add("active");
        } else {
            item.classList.remove("active");
        }
    });
};

selectItems.forEach(item => {
    item.addEventListener("click", function () {
        const selectedValue = this.innerText.toLowerCase();

        if (selectValue) selectValue.innerText = this.innerText;
        if (select) elementToggleFunc(select);

        filterFunc(selectedValue);
    });
});

let lastClickedBtn = filterBtn[0];

filterBtn.forEach(btn => {
    btn.addEventListener("click", function () {
        const selectedValue = this.innerText.toLowerCase();

        if (selectValue) selectValue.innerText = this.innerText;

        filterFunc(selectedValue);

        if (lastClickedBtn) lastClickedBtn.classList.remove("active");
        this.classList.add("active");
        lastClickedBtn = this;
    });
});

// =============================
// Contact Form Validation
// =============================
const form = document.querySelector("[data-form]");
const formInputs = document.querySelectorAll("[data-form-input]");
const formBtn = document.querySelector("[data-form-btn]");

if (form) {
    formInputs.forEach(input => {
        input.addEventListener("input", function () {
            if (form.checkValidity()) {
                formBtn.removeAttribute("disabled");
            } else {
                formBtn.setAttribute("disabled", "");
            }
        });
    });
}

// =============================
// Navigation
// =============================
const navigationLinks = document.querySelectorAll("[data-nav-link]");
const pages = document.querySelectorAll("[data-page]");

navigationLinks.forEach(link => {
    link.addEventListener("click", function () {

        const selectedPage = this.dataset.page;

        // Close testimonial modal when navigating
        if (modalContainer) {
            modalContainer.classList.remove("active");
        }

        if (overlay) {
            overlay.classList.remove("active");
        }

        // Show selected page and hide the others
        pages.forEach(page => {
            page.classList.toggle(
                "active",
                page.dataset.page === selectedPage
            );
        });

        // Update active navigation button
        navigationLinks.forEach(navLink => {
            navLink.classList.remove("active");
        });

        this.classList.add("active");

        // Keep URL synchronized with the active page
        history.replaceState(null, "", `#${selectedPage}`);

        // Scroll to top
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });
});
// =============================
// Contact Form (EmailJS)
// =============================
const contactForm = document.getElementById("contact-form");

if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
        e.preventDefault();

        emailjs.sendForm(
            "service_glr7zly",
            "template_ixrfb1x",
            contactForm,
            {
                publicKey: "M0UznsuamAWKoSHGd"
            }
        )
        .then(function () {
            alert("✅ Message sent successfully!");
            contactForm.reset();
        })
        .catch(function (error) {
            console.log(error);
            alert("Status: " + error.status + "\nText: " + error.text);
        });
    });
}

// =============================
// FastAPI Portfolio Loader
// =============================
const API = window.APP_CONFIG?.API_BASE_URL || "http://127.0.0.1:8000";

async function loadPortfolio() {
    try {
        const response = await fetch(`${API}/portfolio/`);

        if (!response.ok) throw new Error("Unable to load portfolio.");

        const portfolio = await response.json();
        if (!portfolio) return;

        const setText = (id, value) => {
            const el = document.getElementById(id);
            if (el) el.textContent = value || "";
        };

        setText("hero-title", portfolio.hero_title);
        setText("hero-subtitle", portfolio.hero_subtitle);

        const heroSection = document.querySelector(".hero-section");

        if (heroSection && portfolio.hero_background) {
            heroSection.style.backgroundImage = `url("${API}${portfolio.hero_background}")`;
            heroSection.style.backgroundSize = "cover";
            heroSection.style.backgroundPosition = "center";
            heroSection.style.backgroundRepeat = "no-repeat";
        }

        setText("profile-name", portfolio.full_name);
        setText("profile-title", portfolio.title);
        setText("profile-location", portfolio.location);

        const profileBio = document.getElementById("profile-bio-primary");
        if (profileBio) {
            profileBio.textContent = portfolio.bio || "";
        }

        const email = document.getElementById("profile-email");
        if (email) {
            email.textContent = portfolio.email || "";
            email.href = portfolio.email ? `mailto:${portfolio.email}` : "#";
        }

        const phone = document.getElementById("profile-phone");
        if (phone) {
            phone.textContent = portfolio.phone || "";
            phone.href = portfolio.phone ? `tel:${portfolio.phone}` : "#";
        }

        const github = document.getElementById("profile-github");
        if (github) github.href = portfolio.github || "#";

        const linkedin = document.getElementById("profile-linkedin");
        if (linkedin) linkedin.href = portfolio.linkedin || "#";

        const image = document.getElementById("profile-image");
        if (image && portfolio.profile_image) image.src = API + portfolio.profile_image;

        // Resume Handling
        if (portfolio.resume) {
            const resumeURL = API + portfolio.resume;

            // Sidebar download
            const resumeDownload = document.getElementById("resume-download");
            if (resumeDownload) {
                resumeDownload.href = resumeURL;
            }

            // Resume page - View
            const resumeView = document.getElementById("resume-view");
            if (resumeView) {
                resumeView.href = resumeURL;
            }

            // Resume page - Download
            const resumeDownloadPage = document.getElementById("resume-download-page");
            if (resumeDownloadPage) {
                resumeDownloadPage.href = resumeURL;
            }
        }

        const skills = document.getElementById("skills-list");

        if (skills && Array.isArray(portfolio.skills)) {
            skills.innerHTML = "";

            portfolio.skills.forEach(skill => {
                let skillName = skill;
                let percentage = 85;

                // Allow skills to be written as:
                // AWS:95
                // Terraform:90
                // Docker:95
                if (skill.includes(":")) {
                    const parts = skill.split(":");
                    skillName = parts[0].trim();
                    percentage = parseInt(parts[1], 10) || 85;
                }

                // Keep percentage between 0 and 100
                percentage = Math.max(0, Math.min(100, percentage));

                skills.innerHTML += `
                    <li class="skills-item">
                        <div class="title-wrapper">
                            <h5 class="h5">${skillName}</h5>
                            <data value="${percentage}">${percentage}%</data>
                        </div>

                        <div class="skill-progress-bg">
                            <div
                                class="skill-progress-fill"
                                style="width: ${percentage}%;">
                            </div>
                        </div>
                    </li>
                `;
            });
        }

        console.log("Portfolio loaded successfully.");
    } catch (err) {
        console.error("Portfolio loading failed:", err);
    }
}

// =============================
// Projects Loader (FastAPI)
// =============================
async function loadProjects() {
    try {
        const response = await fetch(`${API}/projects/`);

        if (!response.ok) {
            throw new Error("Unable to load projects.");
        }

        const projects = await response.json();
        console.log("Projects Loaded:", projects);

        const projectList = document.getElementById("project-list");

        if (!projectList) {
            console.warn("project-list element not found.");
            return;
        }

        // Clear existing projects
        projectList.innerHTML = "";

        // No projects
        if (!Array.isArray(projects) || projects.length === 0) {
            projectList.innerHTML = `
                <li class="project-item active">
                    <p>No projects available.</p>
                </li>
            `;
            return;
        }

        // Render projects
        projects.forEach(project => {
            const image = project.thumbnail
                ? `${API}/uploads/projects/${project.thumbnail}`
                : "./assets/images/project-1.jpg";

            const techStack = Array.isArray(project.tech_stack)
                ? project.tech_stack
                : [];

            const techHTML = techStack.length
                ? techStack.map(tech => `<span>${tech}</span>`).join("")
                : "";

            const category = project.status
                ? project.status.toLowerCase()
                : "devops";

            const projectHTML = `
                <li class="project-item active"
                    data-filter-item
                    data-category="${category}">

                    <a href="#"
                       class="project-detail-link"
                       data-project-id="${project._id}">

                        <figure class="project-img">
                            <div class="project-item-icon-box">
                                <ion-icon name="eye-outline"></ion-icon>
                            </div>

                            <img
                                src="${image}"
                                alt="${project.title || "Project"}"
                                loading="lazy"
                                onerror="this.src='./assets/images/project-1.jpg';"
                            >
                        </figure>

                        <h3 class="project-title">
                            ${project.title || "Untitled Project"}
                        </h3>

                        <p class="project-category">
                            ${project.short_description || project.description || ""}
                        </p>

                        <div class="project-tech">
                            ${techHTML}
                        </div>

                        <div class="project-view-label">
                            View Project →
                        </div>
                    </a>
                </li>
            `;

            projectList.insertAdjacentHTML("beforeend", projectHTML);
        });

        // =============================
        // Project Detail Viewer (link binding)
        // =============================
        document.querySelectorAll(".project-detail-link").forEach(link => {
            link.addEventListener("click", async function (event) {
                event.preventDefault();

                const projectId = this.dataset.projectId;

                if (!projectId) {
                    console.error("Project ID missing.");
                    return;
                }

                try {
                    const response = await fetch(`${API}/projects/${projectId}`);

                    if (!response.ok) {
                        throw new Error("Unable to load project.");
                    }

                    const project = await response.json();

                    showProjectDetails(project);
                } catch (error) {
                    console.error("Project details loading failed:", error);
                    alert("Unable to load project details.");
                }
            });
        });

        console.log(`Successfully rendered ${projects.length} project(s).`);
    } catch (error) {
        console.error("Projects loading failed:", error);
    }
}

// =============================
// Project Detail Viewer
// =============================
function showProjectDetails(project) {
    let screenshotsHTML = "";

    if (Array.isArray(project.screenshots) && project.screenshots.length > 0) {
        screenshotsHTML = `
            <section class="project-detail-section">
                <h3>Screenshots</h3>

                <div class="project-screenshot-grid">
                    ${project.screenshots.map(screenshot => `
                        <img
                            src="${API}${screenshot.startsWith("/")
                                ? screenshot
                                : `/uploads/projects/${screenshot}`}"
                            alt="${project.title} screenshot"
                            loading="lazy"
                        >
                    `).join("")}
                </div>
            </section>
        `;
    }

    const architectureHTML = project.architecture_image
        ? `
            <section class="project-detail-section">
                <h3>Architecture</h3>

                <img
                    class="project-architecture-image"
                    src="${API}${project.architecture_image.startsWith("/")
                        ? project.architecture_image
                        : `/uploads/projects/${project.architecture_image}`}"
                    alt="${project.title} architecture"
                    loading="lazy"
                >
            </section>
        `
        : "";

    const linksHTML = `
        <div class="project-detail-links">
            ${project.github ? `
                <a
                    href="${project.github}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="project-action-btn"
                >
                    <ion-icon name="logo-github"></ion-icon>
                    GitHub
                </a>
            ` : ""}

            ${project.live_demo ? `
                <a
                    href="${project.live_demo}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="project-action-btn"
                >
                    <ion-icon name="globe-outline"></ion-icon>
                    Live Demo
                </a>
            ` : ""}

            ${project.youtube_url ? `
                <a
                    href="${project.youtube_url}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="project-action-btn"
                >
                    <ion-icon name="logo-youtube"></ion-icon>
                    Video Demo
                </a>
            ` : ""}

            ${project.documentation_pdf ? `
                <a
                    href="${API}${project.documentation_pdf}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="project-action-btn"
                >
                    <ion-icon name="document-text-outline"></ion-icon>
                    Documentation
                </a>
            ` : ""}
        </div>
    `;

    const existing = document.getElementById("project-detail-modal");

    if (existing) {
        existing.remove();
    }

    const modal = document.createElement("div");

    modal.id = "project-detail-modal";
    modal.className = "project-detail-modal";

    modal.innerHTML = `
        <div class="project-detail-overlay"></div>

        <div class="project-detail-container">
            <button
                type="button"
                class="project-detail-close"
                aria-label="Close project"
            >
                <ion-icon name="close-outline"></ion-icon>
            </button>

            <figure class="project-detail-cover">
                <img
                    src="${project.thumbnail
                        ? `${API}/uploads/projects/${project.thumbnail}`
                        : "./assets/images/project-1.jpg"}"
                    alt="${project.title || "Project"}"
                >
            </figure>

            <div class="project-detail-content">
                <span class="project-detail-status">
                    ${project.status || "Completed"}
                </span>

                <h2>
                    ${project.title || "Untitled Project"}
                </h2>

                <p class="project-detail-description">
                    ${project.description || project.short_description || ""}
                </p>

                ${project.tech_stack?.length ? `
                    <section class="project-detail-section">
                        <h3>Technologies</h3>

                        <div class="project-tech project-detail-tech">
                            ${project.tech_stack.map(tech => `<span>${tech}</span>`).join("")}
                        </div>
                    </section>
                ` : ""}

                ${project.problem_statement ? `
                    <section class="project-detail-section">
                        <h3>Problem</h3>
                        <p>${project.problem_statement}</p>
                    </section>
                ` : ""}

                ${project.solution ? `
                    <section class="project-detail-section">
                        <h3>Solution</h3>
                        <p>${project.solution}</p>
                    </section>
                ` : ""}

                ${project.challenges ? `
                    <section class="project-detail-section">
                        <h3>Challenges</h3>
                        <p>${project.challenges}</p>
                    </section>
                ` : ""}

                ${project.lessons_learned ? `
                    <section class="project-detail-section">
                        <h3>Lessons Learned</h3>
                        <p>${project.lessons_learned}</p>
                    </section>
                ` : ""}

                ${architectureHTML}

                ${screenshotsHTML}

                ${linksHTML}
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    requestAnimationFrame(() => {
        modal.classList.add("active");
    });

    const closeModal = () => {
        modal.classList.remove("active");

        setTimeout(() => {
            modal.remove();
        }, 250);
    };

    modal.querySelector(".project-detail-close").addEventListener("click", closeModal);
    modal.querySelector(".project-detail-overlay").addEventListener("click", closeModal);
}

// =============================
// DOM Initialization
// =============================
document.addEventListener("DOMContentLoaded", function () {
    loadPortfolio();
    loadProjects();
});