// ======================================================
// Projects Loader
// Loads all portfolio projects from FastAPI
// ======================================================

const PROJECTS_API = window.APP_CONFIG?.API_BASE_URL || "http://127.0.0.1:8000";

async function loadProjects() {

    try {

        const response = await fetch(`${PROJECTS_API}/projects/`);

        if (!response.ok) {
            throw new Error("Unable to load projects.");
        }

        const projects = await response.json();

        console.log("Projects Loaded:", projects);

        const list = document.getElementById("project-list");

        if (!list) return;

        list.innerHTML = "";

        if (!Array.isArray(projects) || projects.length === 0) {

            list.innerHTML = `
                <p style="text-align:center;">
                    No projects available.
                </p>
            `;

            return;
        }

        projects.forEach(project => {

            const thumbnail = project.thumbnail
                ? `${PROJECTS_API}/uploads/projects/${project.thumbnail}`
                : "./assets/images/project-placeholder.png";

            const techStack = Array.isArray(project.tech_stack)
                ? project.tech_stack.join(" • ")
                : "";

            list.innerHTML += `
                <li class="project-item active">

                    <a href="project.html?id=${project._id}">

                        <figure class="project-img">

                            <div class="project-item-icon-box">
                                <ion-icon name="eye-outline"></ion-icon>
                            </div>

                            <img
                                src="${thumbnail}"
                                alt="${project.title}"
                                loading="lazy"
                            >

                        </figure>

                        <h3 class="project-title">
                            ${project.title}
                        </h3>

                        <p class="project-category">
                            ${techStack}
                        </p>

                    </a>

                </li>
            `;

        });

        console.log("Projects rendered successfully.");

    }

    catch (err) {

        console.error("Project loading error:", err);

        const list = document.getElementById("project-list");

        if (list) {

            list.innerHTML = `
                <p style="text-align:center;color:red;">
                    Unable to load projects.
                </p>
            `;

        }

    }

}

// ======================================================
// Load Projects
// ======================================================

document.addEventListener("DOMContentLoaded", () => {

    loadProjects();

});
