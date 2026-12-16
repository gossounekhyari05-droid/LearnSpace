
const logoutButton = document.getElementById("logout-button");

logoutButton.addEventListener("click", async function(event) {
    event.preventDefault();

    try {
        const response = await fetch("/api/logout", {
            method: "POST"
        });

        if (response.ok) {
            window.location.href = "welcome.html";
        } else {
            alert("Errore durante il logout.");
        }

    } catch (error) {
        alert("Errore di connessione al server.");
    }
});
