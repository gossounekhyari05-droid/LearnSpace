
const form = document.getElementById("login-form");
const messaggio = document.getElementById("messaggio");

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        const response = await fetch("/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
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
