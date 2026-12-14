
const form = document.getElementById("register-form");
const messaggio = document.getElementById("messaggio");

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const username = document.getElementById("username").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const user_type = document.getElementById("user_type").value;

    try {
        const response = await fetch("/api/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: username,
                email: email,
                password: password,
                user_type: user_type
            })
        });

        const data = await response.json();

        if (response.ok) {
            window.location.href = "index.html";
        } else {
            messaggio.textContent = data.errore;
        }

    } catch (error) {
        messaggio.textContent = "Errore di connessione al server.";
    }
});
