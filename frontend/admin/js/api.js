const API = window.APP_CONFIG?.API_BASE_URL || "http://127.0.0.1:8000";

async function loadPortfolio() {

    try {

        const response = await fetch(`${API}/portfolio/`);
        const portfolio = await response.json();

        if (!portfolio) return;

        document.getElementById("profile-name").textContent =
            portfolio.full_name;

        document.getElementById("profile-title").textContent =
            portfolio.title;

        document.getElementById("profile-phone").textContent =
            portfolio.phone;

        document.getElementById("profile-phone").href =
            `tel:${portfolio.phone}`;

        document.getElementById("profile-email").textContent =
            portfolio.email;

        document.getElementById("profile-email").href =
            `mailto:${portfolio.email}`;

        document.getElementById("resume-download").href =
            `${API}${portfolio.resume}`;

        if (portfolio.profile_image) {

            document.getElementById("profile-image").src =
                `${API}${portfolio.profile_image}`;

        }

    }

    catch(error){

        console.error(error);

    }

}

loadPortfolio();