const API = window.APP_CONFIG?.API_BASE_URL || "http://127.0.0.1:8000";

const params = new URLSearchParams(window.location.search);
const id = params.get("id");


// ======================================================
// Build Upload URL
// ======================================================

function uploadUrl(path) {

    if (!path) {
        return "";
    }

    if (
        path.startsWith("http://") ||
        path.startsWith("https://")
    ) {
        return path;
    }

    if (path.startsWith("/")) {
        return `${API}${path}`;
    }

    return `${API}/uploads/projects/${path}`;
}


// ======================================================
// Safe Text Helper
// ======================================================

function setText(id, value, fallback = "") {

    const element = document.getElementById(id);

    if (!element) {
        return;
    }

    element.textContent =
        value !== undefined &&
        value !== null &&
        value !== ""
            ? value
            : fallback;
}


// ======================================================
// Show / Hide Element
// ======================================================

function toggleElement(id, show) {

    const element = document.getElementById(id);

    if (!element) {
        return;
    }

    element.style.display =
        show ? "" : "none";
}


// ======================================================
// Load Project
// ======================================================

async function loadProject() {

    try {

        if (!id) {
            throw new Error(
                "No project ID supplied."
            );
        }


        const response =
            await fetch(
                `${API}/projects/${id}`
            );


        if (!response.ok) {

            throw new Error(
                "Project not found."
            );

        }


        const project =
            await response.json();


        console.log(
            "Project Loaded:",
            project
        );


        // ==================================================
        // PAGE TITLE
        // ==================================================

        document.title =
            `${project.title || "Project"} | Portfolio`;


        // ==================================================
        // BASIC INFORMATION
        // ==================================================

        setText(
            "title",
            project.title,
            "Untitled Project"
        );

        setText(
            "short_description",
            project.short_description
        );

        setText(
            "description",
            project.description
        );


        // ==================================================
        // PROJECT METADATA
        // ==================================================

        setText(
            "status",
            project.status,
            "Not specified"
        );

        setText(
            "difficulty",
            project.difficulty,
            "Not specified"
        );

        setText(
            "duration",
            project.project_duration,
            "Not specified"
        );

        setText(
            "team_size",
            project.team_size,
            "Not specified"
        );

        setText(
            "role",
            project.role,
            "Not specified"
        );


        // ==================================================
        // PROBLEM / SOLUTION
        // ==================================================

        setText(
            "problem",
            project.problem_statement,
            "No problem statement provided."
        );

        setText(
            "solution",
            project.solution,
            "No solution description provided."
        );

        setText(
            "challenges",
            project.challenges,
            "No challenges documented."
        );

        setText(
            "lessons",
            project.lessons_learned,
            "No lessons documented."
        );


        // ==================================================
        // HERO IMAGE
        // ==================================================

        const thumbnail =
            document.getElementById("thumbnail");


        if (
            thumbnail &&
            project.thumbnail
        ) {

            thumbnail.src =
                uploadUrl(project.thumbnail);

            thumbnail.style.display =
                "block";

        } else {

            toggleElement(
                "thumbnail",
                false
            );

        }


        // ==================================================
        // GITHUB
        // ==================================================

        const github =
            document.getElementById("github");


        if (
            github &&
            project.github
        ) {

            github.href =
                project.github;

            github.style.display =
                "inline-flex";

        } else {

            toggleElement(
                "github",
                false
            );

        }


        // ==================================================
        // LIVE DEMO
        // ==================================================

        const demo =
            document.getElementById("demo");


        if (
            demo &&
            project.live_demo
        ) {

            demo.href =
                project.live_demo;

            demo.style.display =
                "inline-flex";

        } else {

            toggleElement(
                "demo",
                false
            );

        }


        // ==================================================
        // DOCUMENTATION
        // ==================================================

        const documentation =
            document.getElementById(
                "documentation"
            );


        if (
            documentation &&
            project.documentation_pdf
        ) {

            documentation.href =
                uploadUrl(
                    project.documentation_pdf
                );

            documentation.style.display =
                "inline-flex";

        } else {

            toggleElement(
                "documentation",
                false
            );

        }


        // ==================================================
        // TECHNOLOGY BADGES
        // ==================================================

        const badges =
            document.getElementById("badges");


        if (badges) {

            badges.innerHTML = "";


            (
                project.tech_stack || []
            ).forEach(tag => {

                const badge =
                    document.createElement(
                        "span"
                    );

                badge.className =
                    "tech-badge";

                badge.textContent =
                    tag;

                badges.appendChild(
                    badge
                );

            });

        }


        // ==================================================
        // ARCHITECTURE
        // ==================================================

        const architecture =
            document.getElementById(
                "architecture"
            );


        if (
            architecture &&
            project.architecture_image
        ) {

            architecture.src =
                uploadUrl(
                    project.architecture_image
                );

            architecture.style.display =
                "block";

        } else {

            toggleElement(
                "architectureSection",
                false
            );

        }


        // ==================================================
        // SCREENSHOT GALLERY
        // ==================================================

        renderGallery(
            "gallery",
            project.screenshots || []
        );


        // ==================================================
        // HANDS-ON EVIDENCE
        //
        // For now screenshots are also used as
        // hands-on evidence.
        // Later we can add a separate field in
        // the database for dedicated evidence.
        // ==================================================

        renderGallery(
            "handsOnGallery",
            project.screenshots || []
        );


        // ==================================================
        // ENABLE IMAGE LIGHTBOX
        // ==================================================

        initializeLightbox();


        console.log(
            "Project rendered successfully."
        );

    } catch (error) {

        console.error(
            "Project loading error:",
            error
        );


        document.body.innerHTML = `

            <div style="
                min-height:100vh;
                display:flex;
                align-items:center;
                justify-content:center;
                text-align:center;
                padding:30px;
                font-family:Arial,sans-serif;
                background:#080d17;
                color:white;
            ">

                <div>

                    <h1>
                        Project Not Found
                    </h1>

                    <p>
                        ${error.message}
                    </p>

                    <a
                        href="index.html"
                        style="
                            display:inline-block;
                            margin-top:20px;
                            padding:12px 20px;
                            background:#0d6efd;
                            color:white;
                            text-decoration:none;
                            border-radius:8px;
                        "
                    >
                        Back to Portfolio
                    </a>

                </div>

            </div>

        `;

    }

}


// ======================================================
// Render Gallery
// ======================================================

function renderGallery(
    elementId,
    images
) {

    const gallery =
        document.getElementById(
            elementId
        );


    if (!gallery) {
        return;
    }


    gallery.innerHTML = "";


    if (!images.length) {

        gallery.innerHTML = `
            <p>
                No project screenshots available yet.
            </p>
        `;

        return;
    }


    images.forEach(
        (image, index) => {

            const card =
                document.createElement(
                    "div"
                );

            card.className =
                "gallery-card";


            const img =
                document.createElement(
                    "img"
                );

            img.src =
                uploadUrl(image);

            img.className =
                "gallery-image";

            img.alt =
                `Project screenshot ${index + 1}`;

            img.loading =
                "lazy";


            img.addEventListener(
                "click",
                () => {

                    openLightbox(
                        uploadUrl(image)
                    );

                }
            );


            card.appendChild(img);

            gallery.appendChild(card);

        }
    );

}


// ======================================================
// Lightbox
// ======================================================

function initializeLightbox() {

    const lightbox =
        document.getElementById(
            "lightbox"
        );

    const close =
        document.getElementById(
            "lightboxClose"
        );


    if (!lightbox) {
        return;
    }


    if (close) {

        close.onclick =
            closeLightbox;

    }


    lightbox.addEventListener(
        "click",
        event => {

            if (
                event.target === lightbox
            ) {

                closeLightbox();

            }

        }
    );


    document.addEventListener(
        "keydown",
        event => {

            if (
                event.key === "Escape"
            ) {

                closeLightbox();

            }

        }
    );

}


// ======================================================
// Open Lightbox
// ======================================================

function openLightbox(
    imageUrl
) {

    const lightbox =
        document.getElementById(
            "lightbox"
        );

    const image =
        document.getElementById(
            "lightboxImage"
        );


    if (!lightbox || !image) {
        return;
    }


    image.src =
        imageUrl;


    lightbox.classList.add(
        "active"
    );

}


// ======================================================
// Close Lightbox
// ======================================================

function closeLightbox() {

    const lightbox =
        document.getElementById(
            "lightbox"
        );


    if (lightbox) {

        lightbox.classList.remove(
            "active"
        );

    }

}


// ======================================================
// Load Project
// ======================================================

document.addEventListener(
    "DOMContentLoaded",
    loadProject
);
