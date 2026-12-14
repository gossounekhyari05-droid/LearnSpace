// CARICARE I DATI DEL PROFILO
async function loadAccount() {
    try {
        const response = await fetch("/api/account");

        if (!response.ok) {
            throw new Error("Impossibile recuperare i dati del profilo");
        }

        const user = await response.json();

        document.getElementById("username").value = user.username;
        document.getElementById("email").value = user.email;

    } catch (error) {
        alert(error.message);
    }
}


// MODIFICARE LA PASSWORD
async function updatePassword(event) {
    event.preventDefault();

    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirm-password").value;

    try {
        const response = await fetch("/api/account/password", {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                new_password: password,
                confirm_password: confirmPassword
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.errore);
        }

        alert(data.messaggio);

        document.getElementById("password").value = "";
        document.getElementById("confirm-password").value = "";

    } catch (error) {
        alert(error.message);
    }
}


// AVVIARE LE FUNZIONI
document.addEventListener("DOMContentLoaded", () => {
    loadAccount();

    const passwordForm = document.querySelector(".settings-page .panel:nth-child(2) form");

    passwordForm.addEventListener("submit", updatePassword);
});