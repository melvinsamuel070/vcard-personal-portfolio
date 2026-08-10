const API = window.APP_CONFIG?.API_BASE_URL || "http://127.0.0.1:8000";
const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "login.html";
}

// =============================
// Authentication Helper
// =============================
const getAuthHeaders = (contentType = "application/json") => {
    const headers = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    if (contentType) headers["Content-Type"] = contentType;
    return headers;
};

// =============================
// Logout Handler
// =============================
document.getElementById("logout").onclick = () => {
    localStorage.removeItem("token");
    window.location.href = "login.html";
};

// =============================
// Bootstrap Modal Setup
// =============================
const modal = new bootstrap.Modal(document.getElementById("projectModal"));

// =============================
// New Project Modal Reset
// =============================
document.getElementById("newProject").onclick = () => {
    document.getElementById("projectId").value = "";
    document.getElementById("title").value = "";
    document.getElementById("slug").value = "";
    document.getElementById("short_description").value = "";
    document.getElementById("description").value = "";
    document.getElementById("github").value = "";
    document.getElementById("live_demo").value = "";
    document.getElementById("tech_stack").value = "";
    document.getElementById("status").value = "Completed";
    document.getElementById("difficulty").value = "Intermediate";
    document.getElementById("featured").checked = false;
    document.getElementById("thumbnail").value = "";
    document.getElementById("screenshots").value = "";
    document.getElementById("architecture_image").value = "";
    document.getElementById("demo_video").value = "";
    document.getElementById("youtube_url").value = "";
    document.getElementById("documentation_pdf").value = "";
    document.getElementById("project_duration").value = "";
    document.getElementById("team_size").value = "";
    document.getElementById("role").value = "";
    document.getElementById("problem_statement").value = "";
    document.getElementById("solution").value = "";
    document.getElementById("challenges").value = "";
    document.getElementById("lessons_learned").value = "";

    modal.show();
};

// =============================
// Initialize Dashboard Data
// =============================
loadProjects();
loadMessages();
loadMedia();
loadPortfolio();
loadBooks();

// =============================
// Projects Manager
// =============================
async function loadProjects() {
    try {
        const response = await fetch(`${API}/projects/`);
        const projects = await response.json();

        document.getElementById("projectCount").innerText = projects.length;
        const projectList = document.getElementById("projectList");
        projectList.innerHTML = "";

        projects.forEach(project => {
            const image = project.thumbnail
                ? `${API}/uploads/projects/${project.thumbnail}`
                : "../assets/images/project-1.jpg";

            projectList.innerHTML += `
                <div class="project-card">
                    <img
                        src="${image}"
                        class="img-fluid rounded mb-3"
                        style="width:100%;height:220px;object-fit:cover;"
                    >
                    <h3>${project.title}</h3>
                    <p>${project.short_description || project.description}</p>
                    <div class="project-meta">
                        <span class="badge bg-success">${project.status}</span>
                        <span class="badge bg-warning text-dark">${project.difficulty}</span>
                        ${project.featured ? '<span class="badge bg-primary">Featured</span>' : ""}
                    </div>
                    <p>
                        <strong>GitHub:</strong><br>
                        <a href="${project.github}" target="_blank">${project.github}</a>
                    </p>
                    <div style="margin:15px 0;">
                        ${(project.tech_stack || []).map(tag => `
                            <span class="badge bg-primary me-1">${tag}</span>
                        `).join("")}
                    </div>
                    ${project.demo_video ? `
                        <p>
                            <a href="${project.demo_video}" target="_blank" class="btn btn-sm btn-success">
                               ▶ Demo Video
                            </a>
                        </p>
                    ` : ""}
                    <div class="actions">
                        <button onclick="editProject('${project._id}')">Edit</button>
                        <button onclick="deleteProject('${project._id}')">Delete</button>
                    </div>
                </div>
            `;
        });
    } catch (error) {
        console.error("Failed to load projects:", error);
    }
}

document.getElementById("saveProject").onclick = async () => {
    try {
        const projectId = document.getElementById("projectId").value;

        // ==========================================
        // Get existing project when editing
        // ==========================================
        let currentProject = null;

        if (projectId) {
            const currentResponse = await fetch(`${API}/projects/${projectId}`, {
                headers: getAuthHeaders(null)
            });

            if (!currentResponse.ok) {
                throw new Error("Unable to load existing project.");
            }

            currentProject = await currentResponse.json();
        }

        // ==========================================
        // Upload helper
        // ==========================================
        async function uploadFile(file) {
            if (!file) {
                return "";
            }

            const formData = new FormData();
            formData.append("file", file);

            const response = await fetch(`${API}/projects/upload`, {
                method: "POST",
                headers: getAuthHeaders(null),
                body: formData
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error("Upload failed:", errorText);
                throw new Error(`Failed to upload ${file.name}`);
            }

            const result = await response.json();
            return result.filename;
        }

        // ==========================================
        // Thumbnail
        // ==========================================
        let thumbnailName = currentProject?.thumbnail || "";
        const thumbnailFile = document.getElementById("thumbnail").files[0];

        if (thumbnailFile) {
            thumbnailName = await uploadFile(thumbnailFile);
        }

        // ==========================================
        // Screenshots
        // ==========================================
        let screenshotNames = currentProject?.screenshots || [];
        const screenshotFiles = document.getElementById("screenshots").files;

        if (screenshotFiles.length > 0) {
            screenshotNames = [];

            for (const file of screenshotFiles) {
                const filename = await uploadFile(file);

                if (filename) {
                    screenshotNames.push(filename);
                }
            }
        }

        // ==========================================
        // Architecture Image
        // ==========================================
        let architectureImage = currentProject?.architecture_image || "";
        const architectureFile = document.getElementById("architecture_image").files[0];

        if (architectureFile) {
            architectureImage = await uploadFile(architectureFile);
        }

        // ==========================================
        // Documentation PDF
        // ==========================================
        let documentationPdf = currentProject?.documentation_pdf || "";
        const documentationFile = document.getElementById("documentation_pdf").files[0];

        if (documentationFile) {
            documentationPdf = await uploadFile(documentationFile);
        }

        // ==========================================
        // Build Project
        // ==========================================
        const project = {
            title: document.getElementById("title").value.trim(),
            slug: document.getElementById("slug").value.trim(),
            short_description: document.getElementById("short_description").value.trim(),
            description: document.getElementById("description").value.trim(),
            github: document.getElementById("github").value.trim(),
            live_demo: document.getElementById("live_demo").value.trim(),
            thumbnail: thumbnailName,
            screenshots: screenshotNames,
            architecture_image: architectureImage,
            demo_video: document.getElementById("demo_video").value.trim(),
            youtube_url: document.getElementById("youtube_url").value.trim(),
            documentation_pdf: documentationPdf,
            tech_stack: document.getElementById("tech_stack").value
                .split(",")
                .map(tag => tag.trim())
                .filter(tag => tag !== ""),
            featured: document.getElementById("featured").checked,
            status: document.getElementById("status").value,
            difficulty: document.getElementById("difficulty").value,
            project_duration: document.getElementById("project_duration").value.trim(),
            team_size: document.getElementById("team_size").value.trim(),
            role: document.getElementById("role").value.trim(),
            problem_statement: document.getElementById("problem_statement").value.trim(),
            solution: document.getElementById("solution").value.trim(),
            challenges: document.getElementById("challenges").value.trim(),
            lessons_learned: document.getElementById("lessons_learned").value.trim()
        };

        // ==========================================
        // Save / Update
        // ==========================================
        let response;

        if (projectId) {
            response = await fetch(`${API}/projects/${projectId}`, {
                method: "PUT",
                headers: getAuthHeaders("application/json"),
                body: JSON.stringify(project)
            });
        } else {
            response = await fetch(`${API}/projects/`, {
                method: "POST",
                headers: getAuthHeaders("application/json"),
                body: JSON.stringify(project)
            });
        }

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Project save failed:", errorText);
            throw new Error("Failed to save project.");
        }

        modal.hide();
        await loadProjects();

        alert(projectId ? "Project updated successfully!" : "Project created successfully!");
    } catch (error) {
        console.error("Project save error:", error);
        alert(error.message);
    }
};

async function editProject(id) {
    try {
        const response = await fetch(`${API}/projects/${id}`);
        if (!response.ok) {
            throw new Error("Failed to load project.");
        }

        const project = await response.json();

        document.getElementById("projectId").value = project._id;
        document.getElementById("title").value = project.title;
        document.getElementById("slug").value = project.slug;
        document.getElementById("short_description").value = project.short_description;
        document.getElementById("description").value = project.description;
        document.getElementById("github").value = project.github;
        document.getElementById("live_demo").value = project.live_demo;
        document.getElementById("tech_stack").value = (project.tech_stack || []).join(", ");
        document.getElementById("status").value = project.status;
        document.getElementById("difficulty").value = project.difficulty;
        document.getElementById("featured").checked = project.featured;
        document.getElementById("project_duration").value = project.project_duration || "";
        document.getElementById("team_size").value = project.team_size || "";
        document.getElementById("role").value = project.role || "";
        document.getElementById("demo_video").value = project.demo_video || "";
        document.getElementById("youtube_url").value = project.youtube_url || "";
        document.getElementById("problem_statement").value = project.problem_statement || "";
        document.getElementById("solution").value = project.solution || "";
        document.getElementById("challenges").value = project.challenges || "";
        document.getElementById("lessons_learned").value = project.lessons_learned || "";

        modal.show();
    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}

async function deleteProject(id) {
    if (!confirm("Are you sure you want to delete this project?")) {
        return;
    }

    try {
        const response = await fetch(`${API}/projects/${id}`, {
            method: "DELETE",
            headers: getAuthHeaders(null)
        });

        if (!response.ok) {
            throw new Error("Failed to delete project.");
        }

        await loadProjects();
        alert("Project deleted successfully!");
    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}

// =============================
// Messages Manager
// =============================
async function loadMessages() {
    try {
        const response = await fetch(`${API}/messages/`, {
            headers: getAuthHeaders(null)
        });
        const messages = await response.json();
        document.getElementById("messageCount").innerText = messages.length;
    } catch (error) {
        console.error("Failed to load messages:", error);
    }
}

// =============================
// Media Library Manager
// =============================
async function loadMedia() {
    try {
        const response = await fetch(`${API}/media/`, {
            headers: getAuthHeaders(null)
        });
        const files = await response.json();
        const list = document.getElementById("mediaList");
        list.innerHTML = "";

        files.forEach(file => {
            list.innerHTML += `
                <div class="project-card">
                    <p><b>${file.original_name}</b></p>
                    <p>Folder: ${file.folder}</p>
                    ${file.content_type && file.content_type.startsWith("image") ? `
                        <img src="${API}${file.url}" style="width:220px; border-radius:10px;">
                    ` : ""}
                    <button onclick="deleteMedia('${file._id}')">Delete</button>
                </div>
            `;
        });
    } catch (error) {
        console.error("Failed to load media:", error);
    }
}

document.getElementById("uploadMedia").onclick = async () => {
    const fileInput = document.getElementById("mediaFile");
    const file = fileInput.files[0];
    const folder = document.getElementById("mediaFolder").value;

    if (!file) {
        alert("Please select a file to upload.");
        return;
    }

    try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", folder);

        const response = await fetch(`${API}/media/upload`, {
            method: "POST",
            headers: getAuthHeaders(null),
            body: formData
        });

        if (!response.ok) {
            throw new Error("Failed to upload media file.");
        }

        await loadMedia();
        fileInput.value = "";
    } catch (error) {
        console.error(error);
        alert(error.message);
    }
};

async function deleteMedia(id) {
    if (!confirm("Delete file?")) {
        return;
    }

    try {
        const response = await fetch(`${API}/media/${id}`, {
            method: "DELETE",
            headers: getAuthHeaders(null)
        });

        if (!response.ok) {
            throw new Error("Failed to delete media.");
        }

        await loadMedia();
    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}

// =============================
// Sidebar Navigation
// =============================
const menuItems = document.querySelectorAll(".sidebar li[data-page]");
const pages = document.querySelectorAll(".page-section");

function showPage(pageName) {
    pages.forEach(page => {
        page.classList.remove("active");
        page.style.display = "none";
    });

    menuItems.forEach(item => {
        item.classList.remove("active");
    });

    const target = document.getElementById(`${pageName}-page`);

    if (target) {
        target.style.display = "block";
        target.classList.add("active");
    }

    const activeMenu = document.querySelector(`.sidebar li[data-page="${pageName}"]`);

    if (activeMenu) {
        activeMenu.classList.add("active");
        document.getElementById("pageTitle").textContent = activeMenu.textContent.trim();
    }
}

menuItems.forEach(item => {
    item.addEventListener("click", () => {
        showPage(item.dataset.page);
    });
});

showPage("dashboard");

// =============================
// Portfolio Manager
// =============================
async function loadPortfolio() {
    try {
        const response = await fetch(`${API}/portfolio/`);
        const portfolio = await response.json();

        if (!portfolio) return;

        document.getElementById("heroTitle").value = portfolio.hero_title || "";
        document.getElementById("heroSubtitle").value = portfolio.hero_subtitle || "";
        document.getElementById("profileName").value = portfolio.full_name || "";
        document.getElementById("profileTitle").value = portfolio.title || "";
        document.getElementById("profileBio").value = portfolio.bio || "";
        document.getElementById("profileEmail").value = portfolio.email || "";
        document.getElementById("profilePhone").value = portfolio.phone || "";
        document.getElementById("profileLocation").value = portfolio.location || "";
        document.getElementById("profileWebsite").value = portfolio.website || "";
        document.getElementById("profileGithub").value = portfolio.github || "";
        document.getElementById("profileLinkedin").value = portfolio.linkedin || "";
        document.getElementById("profileTwitter").value = portfolio.twitter || "";
        document.getElementById("profileYoutube").value = portfolio.youtube || "";
        document.getElementById("profileSkills").value = (portfolio.skills || []).join(", ");

        if (portfolio.profile_image) {
            document.getElementById("profilePreview").src = API + portfolio.profile_image;
            document.getElementById("profilePreview").style.display = "block";
        }
    } catch (error) {
        console.error(error);
    }
}

// =============================
// Save Profile Only
// =============================
document.getElementById("savePortfolioProfile").onclick = async () => {
    try {
        const existingResponse = await fetch(`${API}/portfolio/`);
        const existingData = await existingResponse.json();

        let profileImage = existingData.profile_image || "";
        const profileFile = document.getElementById("profileImage").files[0];

        // Upload profile image if selected
        if (profileFile) {
            const fd = new FormData();
            fd.append("file", profileFile);

            const uploadResponse = await fetch(`${API}/portfolio/profile-image`, {
                method: "POST",
                headers: getAuthHeaders(null),
                body: fd
            });

            if (!uploadResponse.ok) {
                throw new Error("Profile image upload failed.");
            }

            const data = await uploadResponse.json();
            profileImage = data.url;

            document.getElementById("profilePreview").src = API + data.url;
            document.getElementById("profilePreview").style.display = "block";
        }

        const portfolio = {
            ...existingData,
            full_name: document.getElementById("profileName").value,
            title: document.getElementById("profileTitle").value,
            bio: document.getElementById("profileBio").value,
            location: document.getElementById("profileLocation").value,
            email: document.getElementById("profileEmail").value,
            phone: document.getElementById("profilePhone").value,
            website: document.getElementById("profileWebsite").value,
            github: document.getElementById("profileGithub").value,
            linkedin: document.getElementById("profileLinkedin").value,
            twitter: document.getElementById("profileTwitter").value,
            youtube: document.getElementById("profileYoutube").value,
            profile_image: profileImage,
            skills: document.getElementById("profileSkills").value
                .split(",")
                .map(skill => skill.trim())
                .filter(skill => skill !== "")
        };

        const response = await fetch(`${API}/portfolio/`, {
            method: "POST",
            headers: getAuthHeaders("application/json"),
            body: JSON.stringify(portfolio)
        });

        if (!response.ok) {
            throw new Error("Unable to save profile.");
        }

        alert("Profile saved successfully.");
        await loadPortfolio();
    } catch (error) {
        console.error(error);
        alert(error.message);
    }
};

// =============================
// Save Portfolio Settings
// =============================
document.getElementById("savePortfolio").onclick = async () => {
    try {
        const existingResponse = await fetch(`${API}/portfolio/`);

        if (!existingResponse.ok) {
            throw new Error("Unable to load existing portfolio.");
        }

        const existingData = await existingResponse.json();

        let heroImage = existingData.hero_background || "";

        // Upload hero background only if a new file was selected
        const heroFile = document.getElementById("heroBackground").files[0];

        if (heroFile) {
            const fd = new FormData();
            fd.append("file", heroFile);

            const uploadResponse = await fetch(`${API}/portfolio/hero`, {
                method: "POST",
                headers: getAuthHeaders(null),
                body: fd
            });

            if (!uploadResponse.ok) {
                throw new Error("Hero background upload failed.");
            }

            const data = await uploadResponse.json();
            heroImage = data.url;
        }

        const portfolio = {
            ...existingData,
            hero_title: document.getElementById("heroTitle").value,
            hero_subtitle: document.getElementById("heroSubtitle").value,
            hero_background: heroImage
        };

        const response = await fetch(`${API}/portfolio/`, {
            method: "POST",
            headers: getAuthHeaders("application/json"),
            body: JSON.stringify(portfolio)
        });

        if (!response.ok) {
            throw new Error("Unable to save portfolio settings.");
        }

        alert("Portfolio settings updated successfully.");
        await loadPortfolio();
    } catch (error) {
        console.error(error);
        alert(error.message);
    }
};

// =============================
// Resume Upload
// =============================
document.getElementById("uploadResume").onclick = async () => {
    const fileInput = document.getElementById("resumeFile");
    const file = fileInput.files[0];

    if (!file) {
        alert("Please select a PDF resume.");
        return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
        const response = await fetch(`${API}/portfolio/resume`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`
            },
            body: formData
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Resume upload failed.");
        }

        alert("Resume uploaded successfully!");
        fileInput.value = "";
    } catch (error) {
        console.error(error);
        alert(error.message);
    }
};

// =============================
// Books Manager
// =============================
async function loadBooks() {
    try {
        const response = await fetch(`${API}/books/`);

        if (!response.ok) {
            throw new Error("Failed to load books.");
        }

        const books = await response.json();

        const bookList = document.getElementById("bookList");
        const bookCount = document.getElementById("bookCount");

        if (bookCount) {
            bookCount.innerText = books.length;
        }

        if (!bookList) {
            console.warn("bookList element not found.");
            return;
        }

        bookList.innerHTML = "";

        if (books.length === 0) {
            bookList.innerHTML = `
                <div class="alert alert-info">
                    No books available yet.
                </div>
            `;
            return;
        }

        books.forEach(book => {
            const cover = book.cover
                ? `${API}${book.cover.startsWith("/") ? book.cover : `/uploads/books/covers/${book.cover}`}`
                : "../assets/images/project-1.jpg";

            bookList.innerHTML += `
                <div class="project-card">
                    <img
                        src="${cover}"
                        alt="${book.title || "Book"}"
                        class="img-fluid rounded mb-3"
                        style="width:100%;height:260px;object-fit:cover;"
                        onerror="this.style.display='none';"
                    >

                    <h3>${book.title || "Untitled Book"}</h3>

                    <p>
                        <strong>Author:</strong>
                        ${book.author || "Unknown"}
                    </p>

                    <p>${book.description || ""}</p>

                    <div class="project-meta">
                        <span class="badge bg-secondary">${book.category || "General"}</span>
                        <span class="badge bg-info text-dark">${book.reading_status || "Wishlist"}</span>
                        ${book.featured ? '<span class="badge bg-primary">Featured</span>' : ""}
                    </div>

                    ${book.pdf ? `
                        <p class="mt-3">
                            <a
                                href="${API}${book.pdf.startsWith("/") ? book.pdf : `/uploads/books/files/${book.pdf}`}"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="btn btn-sm btn-success"
                            >
                                📖 Open Book
                            </a>
                        </p>
                    ` : ""}

                    <div class="actions mt-3">
                        <button onclick="editBook('${book._id}')" class="btn btn-sm btn-primary">Edit</button>
                        <button onclick="deleteBook('${book._id}')" class="btn btn-sm btn-danger">Delete</button>
                    </div>
                </div>
            `;
        });
    } catch (error) {
        console.error("Failed to load books:", error);
    }
}

// =============================
// New Book Modal
// =============================
const newBookButton = document.getElementById("newBook");

if (newBookButton) {
    newBookButton.onclick = () => {
        document.getElementById("bookId").value = "";
        document.getElementById("bookTitle").value = "";
        document.getElementById("bookAuthor").value = "";

        if (document.getElementById("bookDescription")) {
            document.getElementById("bookDescription").value = "";
        }

        if (document.getElementById("bookCategory")) {
            document.getElementById("bookCategory").value = "";
        }

        if (document.getElementById("bookFeatured")) {
            document.getElementById("bookFeatured").checked = false;
        }

        if (document.getElementById("bookReadingStatus")) {
            document.getElementById("bookReadingStatus").value = "Wishlist";
        }

        document.getElementById("bookCover").value = "";
        document.getElementById("bookFile").value = "";

        const bookModalElement = document.getElementById("bookModal");
        const bookModal = bootstrap.Modal.getOrCreateInstance(bookModalElement);

        bookModal.show();
    };
}

// =============================
// Save Book
// =============================
const saveBookButton = document.getElementById("saveBook");

if (saveBookButton) {
    saveBookButton.onclick = async () => {
        try {
            const bookId = document.getElementById("bookId").value.trim();

            let existingBook = null;

            // -----------------------------------------
            // Load existing book when editing
            // -----------------------------------------
            if (bookId) {
                const response = await fetch(`${API}/books/${bookId}`);

                if (!response.ok) {
                    throw new Error("Unable to load existing book.");
                }

                existingBook = await response.json();
            }

            // -----------------------------------------
            // Upload Cover
            // -----------------------------------------
            let cover = existingBook?.cover || "";
            const coverFile = document.getElementById("bookCover").files[0];

            if (coverFile) {
                const formData = new FormData();
                formData.append("file", coverFile);

                const response = await fetch(`${API}/books/upload-cover`, {
                    method: "POST",
                    headers: getAuthHeaders(null),
                    body: formData
                });

                if (!response.ok) {
                    const errorText = await response.text();
                    console.error("Cover upload failed:", errorText);
                    throw new Error("Book cover upload failed.");
                }

                const result = await response.json();
                cover = result.url;
            }

            // -----------------------------------------
            // Upload PDF/ePub
            // -----------------------------------------
            let pdf = existingBook?.pdf || "";
            const bookFile = document.getElementById("bookFile").files[0];

            if (bookFile) {
                const formData = new FormData();
                formData.append("file", bookFile);

                const response = await fetch(`${API}/books/upload-file`, {
                    method: "POST",
                    headers: getAuthHeaders(null),
                    body: formData
                });

                if (!response.ok) {
                    const errorText = await response.text();
                    console.error("Book file upload failed:", errorText);
                    throw new Error("Book file upload failed.");
                }

                const result = await response.json();
                pdf = result.url;
            }

            // -----------------------------------------
            // Build Book
            // -----------------------------------------
            const book = {
                title: document.getElementById("bookTitle").value.trim(),
                author: document.getElementById("bookAuthor").value.trim(),
                description: document.getElementById("bookDescription")?.value.trim() || "",
                category: document.getElementById("bookCategory")?.value.trim() || "General",
                cover,
                pdf,
                download_url: existingBook?.download_url || "",
                purchase_url: existingBook?.purchase_url || "",
                featured: document.getElementById("bookFeatured")?.checked || false,
                reading_status: document.getElementById("bookReadingStatus")?.value || "Wishlist"
            };

            // -----------------------------------------
            // Validation
            // -----------------------------------------
            if (!book.title) {
                throw new Error("Book title is required.");
            }

            if (!book.author) {
                throw new Error("Book author is required.");
            }

            // -----------------------------------------
            // Create / Update
            // -----------------------------------------
            let response;

            if (bookId) {
                response = await fetch(`${API}/books/${bookId}`, {
                    method: "PUT",
                    headers: getAuthHeaders("application/json"),
                    body: JSON.stringify(book)
                });
            } else {
                response = await fetch(`${API}/books/`, {
                    method: "POST",
                    headers: getAuthHeaders("application/json"),
                    body: JSON.stringify(book)
                });
            }

            if (!response.ok) {
                const errorText = await response.text();
                console.error("Book save failed:", errorText);
                throw new Error("Failed to save book.");
            }

            // -----------------------------------------
            // Close + Refresh
            // -----------------------------------------
            const bookModal = bootstrap.Modal.getInstance(document.getElementById("bookModal"));

            if (bookModal) {
                bookModal.hide();
            }

            await loadBooks();

            alert(bookId ? "Book updated successfully!" : "Book created successfully!");
        } catch (error) {
            console.error("Book save error:", error);
            alert(error.message);
        }
    };
}

// =============================
// Edit Book
// =============================
async function editBook(id) {
    try {
        const response = await fetch(`${API}/books/${id}`);

        if (!response.ok) {
            throw new Error("Failed to load book.");
        }

        const book = await response.json();

        document.getElementById("bookId").value = book._id;
        document.getElementById("bookTitle").value = book.title || "";
        document.getElementById("bookAuthor").value = book.author || "";

        if (document.getElementById("bookDescription")) {
            document.getElementById("bookDescription").value = book.description || "";
        }

        if (document.getElementById("bookCategory")) {
            document.getElementById("bookCategory").value = book.category || "";
        }

        if (document.getElementById("bookFeatured")) {
            document.getElementById("bookFeatured").checked = book.featured || false;
        }

        if (document.getElementById("bookReadingStatus")) {
            document.getElementById("bookReadingStatus").value = book.reading_status || "Wishlist";
        }

        document.getElementById("bookCover").value = "";
        document.getElementById("bookFile").value = "";

        const bookModal = bootstrap.Modal.getOrCreateInstance(document.getElementById("bookModal"));

        bookModal.show();
    } catch (error) {
        console.error("Edit book failed:", error);
        alert(error.message);
    }
}

// =============================
// Delete Book
// =============================
async function deleteBook(id) {
    if (!confirm("Are you sure you want to delete this book?")) {
        return;
    }

    try {
        const response = await fetch(`${API}/books/${id}`, {
            method: "DELETE",
            headers: getAuthHeaders(null)
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Delete book failed:", errorText);
            throw new Error("Failed to delete book.");
        }

        await loadBooks();
        alert("Book deleted successfully!");
    } catch (error) {
        console.error("Delete book error:", error);
        alert(error.message);
    }
}