const form = document.getElementById("loginForm");

form.addEventListener("submit", async (e) => {

    e.preventDefault();

    const username = document.getElementById("username").value;

    const password = document.getElementById("password").value;

    // FastAPI OAuth2 expects form data instead of JSON
    const formData = new URLSearchParams();

    formData.append("grant_type", "password");
    formData.append("username", username);
    formData.append("password", password);
    formData.append("scope", "");
    formData.append("client_id", "");
    formData.append("client_secret", "");

    try {

        const response = await fetch(`${window.APP_CONFIG.API_BASE_URL}/login`, {

            method: "POST",

            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },

            body: formData

        });

        const data = await response.json();

        if (response.ok) {

            localStorage.setItem(
                "token",
                data.access_token
            );

            window.location.href =
                "dashboard.html";

        } else {

            document.getElementById(
                "message"
            ).innerText =
                data.detail || "Invalid username or password";

        }

    } catch (error) {

        console.error(error);

        document.getElementById(
            "message"
        ).innerText =
            "Cannot connect to the backend server.";

    }

});