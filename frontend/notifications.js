
const bellButton = document.getElementById("notification-bell");
const notificationPanel = document.getElementById("notification-panel");
const notificationList = document.getElementById("notification-list");
const notificationCount = document.getElementById("notification-count");
const markAllButton = document.getElementById("mark-all-read");

let eventSource = null;
let notifications = [];

function aggiornaContatore() {
    const unreadCount = notifications.filter(
        notification => !notification.is_read
    ).length;

    notificationCount.textContent = unreadCount;
    notificationCount.hidden = unreadCount === 0;
}

function formattaData(data) {
    // Se il timestamp non indica un fuso orario, lo interpretiamo come UTC.
    const dataUTC = /(?:Z|[+-]\d{2}:\d{2})$/i.test(data)
        ? data
        : `${data}Z`;

    const notificationDate = new Date(dataUTC);
    const now = new Date();

    const difference = Math.floor(
        (now - notificationDate) / 1000
    );

    if (difference < 60) return "Adesso";
    if (difference < 3600) return `${Math.floor(difference / 60)} min fa`;
    if (difference < 86400) return `${Math.floor(difference / 3600)} ore fa`;

    return notificationDate.toLocaleDateString("it-IT", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    });
}

function escapeHTML(text) {
    const element = document.createElement("div");
    element.textContent = text;
    return element.innerHTML;
}

function iconaNotifica(type) {
    if (type.startsWith("calendar")) return "📅";
    if (type.startsWith("task")) return "✓";
    return "🔔";
}

function renderNotifications() {
    if (notifications.length === 0) {
        notificationList.innerHTML = `
            <p class="notifications-empty">
                Non hai ancora notifiche.
            </p>
        `;
        aggiornaContatore();
        return;
    }

    notificationList.innerHTML = notifications.map(notification => `
        <button
            class="notification-item ${notification.is_read ? "read" : "unread"}"
            data-id="${notification.id}"
            type="button"
        >
            <span class="notification-icon">
                ${iconaNotifica(notification.type)}
            </span>

            <span class="notification-content">
                <span class="notification-message">
                    ${escapeHTML(notification.message)}
                </span>
                <span class="notification-time">
                    ${formattaData(notification.created_at)}
                </span>
            </span>

            ${notification.is_read ? "" : '<span class="notification-dot"></span>'}
        </button>
    `).join("");

    aggiornaContatore();
}

async function caricaNotifiche() {
    try {
        const response = await fetch("/api/notifications");

        if (!response.ok) {
            throw new Error("Impossibile caricare le notifiche");
        }

        const data = await response.json();

        notifications = data.notifications;
        renderNotifications();

        const lastId = notifications.length > 0
            ? Math.max(...notifications.map(notification => notification.id))
            : 0;

        avviaSSE(lastId);

    } catch (error) {
        console.error("Errore notifiche:", error);
    }
}

function aggiungiNotifica(notification) {
    const exists = notifications.some(
        item => item.id === notification.id
    );

    if (exists) return;

    notifications.unshift(notification);
    notifications = notifications.slice(0, 30);

    renderNotifications();
}

function avviaSSE(lastId) {
    if (eventSource) {
        eventSource.close();
    }

    eventSource = new EventSource(
        `/api/notifications/stream?after=${lastId}`
    );

    eventSource.addEventListener("notification", event => {
        const notification = JSON.parse(event.data);
        aggiungiNotifica(notification);
    });

    eventSource.onerror = () => {
        console.warn("Connessione notifiche temporaneamente interrotta.");
    };
}

async function segnaComeLetta(notificationId) {
    try {
        const response = await fetch(
            `/api/notifications/${notificationId}/read`,
            { method: "POST" }
        );

        if (!response.ok) {
            throw new Error("Impossibile aggiornare la notifica");
        }

        const notification = notifications.find(
            item => item.id === notificationId
        );

        if (notification) {
            notification.is_read = true;
            renderNotifications();
        }

    } catch (error) {
        console.error("Errore aggiornamento notifica:", error);
    }
}

async function segnaTutteComeLette() {
    try {
        const response = await fetch("/api/notifications/read-all", {
            method: "POST"
        });

        if (!response.ok) {
            throw new Error("Impossibile aggiornare le notifiche");
        }

        notifications.forEach(notification => {
            notification.is_read = true;
        });

        renderNotifications();

    } catch (error) {
        console.error("Errore aggiornamento notifiche:", error);
    }
}

bellButton.addEventListener("click", () => {
    const isOpen = notificationPanel.classList.toggle("show");

    bellButton.setAttribute("aria-expanded", isOpen);
});

notificationList.addEventListener("click", event => {
    const item = event.target.closest(".notification-item");

    if (!item) return;

    const notificationId = Number(item.dataset.id);
    const notification = notifications.find(
        notification => notification.id === notificationId
    );

    if (notification && !notification.is_read) {
        segnaComeLetta(notificationId);
    }
});

markAllButton.addEventListener("click", segnaTutteComeLette);

document.addEventListener("click", event => {
    const clickedInsidePanel = notificationPanel.contains(event.target);
    const clickedBell = bellButton.contains(event.target);

    if (!clickedInsidePanel && !clickedBell) {
        notificationPanel.classList.remove("show");
        bellButton.setAttribute("aria-expanded", "false");
    }
});

// Chiude la connessione SSE quando si abbandona la pagina
window.addEventListener("pagehide", () => {
    if (eventSource) {
        eventSource.close();
        eventSource = null;
    }
});

caricaNotifiche();
