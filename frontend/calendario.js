
const calendarGrid = document.getElementById("calendar-grid");
const currentMonth = document.getElementById("current-month");
const prevMonthButton = document.getElementById("prev-month");
const nextMonthButton = document.getElementById("next-month");

const dayViewButton = document.getElementById("day-view");
const weekViewButton = document.getElementById("week-view");
const monthViewButton = document.getElementById("month-view");

const eventForm = document.getElementById("event-form");
const eventType = document.getElementById("event-type");
const subjectSelect = document.getElementById("subject");
const eventDate = document.getElementById("event-date");
const eventTime = document.getElementById("event-time");

let displayedDate = new Date();
let events = [];
let editingEventId = null;
let currentView = "month";

const monthNames = [
    "Gennaio", "Febbraio", "Marzo", "Aprile",
    "Maggio", "Giugno", "Luglio", "Agosto",
    "Settembre", "Ottobre", "Novembre", "Dicembre"
];

const weekdays = [
    "Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"
];


// CREARE IL PULSANTE ELIMINA NEL MODULO
const deleteButton = document.createElement("button");
deleteButton.type = "button";
deleteButton.textContent = "Elimina impegno";
deleteButton.style.display = "none";
eventForm.appendChild(deleteButton);

deleteButton.addEventListener("click", async function() {
    if (editingEventId !== null) {
        await deleteEvent(editingEventId);
    }
});


// CARICARE LE MATERIE
async function loadSubjects() {
    try {
        const response = await fetch("/api/subjects");

        if (!response.ok) {
            throw new Error("Errore nel caricamento delle materie");
        }

        const subjects = await response.json();

        subjectSelect.innerHTML =
            '<option value="">Seleziona la materia</option>';

        subjects.forEach(subject => {
            const option = document.createElement("option");
            option.value = subject.id;
            option.textContent = subject.name;
            subjectSelect.appendChild(option);
        });

    } catch (error) {
        alert(error.message);
    }
}


// CARICARE GLI IMPEGNI
async function loadEvents() {
    try {
        const response = await fetch("/api/calendar");

        if (!response.ok) {
            throw new Error("Errore nel caricamento del calendario");
        }

        events = await response.json();
        renderCalendar();

    } catch (error) {
        alert(error.message);
    }
}


// FORMATTARE UNA DATA
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// OTTENERE IL LUNEDÌ DELLA SETTIMANA
function getMonday(date) {
    const monday = new Date(date);
    const day = (monday.getDay() + 6) % 7;

    monday.setDate(monday.getDate() - day);
    return monday;
}


// GENERARE IL CALENDARIO
function renderCalendar() {
    calendarGrid.innerHTML = "";

    let dates = [];

    if (currentView === "month") {
        const year = displayedDate.getFullYear();
        const month = displayedDate.getMonth();

        currentMonth.textContent = `${monthNames[month]} ${year}`;

        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startingDay = (firstDay.getDay() + 6) % 7;

        for (let i = 0; i < 7; i++) {
            addWeekday(weekdays[i]);
        }

        for (let i = 0; i < startingDay; i++) {
            const emptyDay = document.createElement("div");
            emptyDay.classList.add("calendar-day", "empty-day");
            calendarGrid.appendChild(emptyDay);
        }

        for (let day = 1; day <= lastDay.getDate(); day++) {
            dates.push(new Date(year, month, day));
        }

    } else if (currentView === "week") {
        const monday = getMonday(displayedDate);
        const sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6);

        currentMonth.textContent =
            `${monday.getDate()} ${monthNames[monday.getMonth()]} - ` +
            `${sunday.getDate()} ${monthNames[sunday.getMonth()]} ${sunday.getFullYear()}`;

        calendarGrid.style.gridTemplateColumns = "repeat(7, minmax(0, 1fr))";

        for (let i = 0; i < 7; i++) {
            addWeekday(weekdays[i]);
            const date = new Date(monday);
            date.setDate(monday.getDate() + i);
            dates.push(date);
        }

    } else {
        currentMonth.textContent =
            `${displayedDate.getDate()} ${monthNames[displayedDate.getMonth()]} ${displayedDate.getFullYear()}`;

        calendarGrid.style.gridTemplateColumns = "1fr";

        dates.push(new Date(displayedDate));
    }

    if (currentView === "month") {
        calendarGrid.style.gridTemplateColumns = "repeat(7, minmax(0, 1fr))";
    }

    dates.forEach(date => {
        renderDay(date);
    });
}


// AGGIUNGERE IL NOME DEL GIORNO
function addWeekday(name) {
    const weekday = document.createElement("div");
    weekday.classList.add("weekday");
    weekday.textContent = name;
    calendarGrid.appendChild(weekday);
}


// VISUALIZZARE UN GIORNO
function renderDay(date) {
    const dayElement = document.createElement("div");
    dayElement.classList.add("calendar-day");

    const dayNumber = document.createElement("strong");
    dayNumber.textContent = date.getDate();
    dayElement.appendChild(dayNumber);

    const dateString = formatDate(date);

    const dayEvents = events.filter(event =>
        event.event_date === dateString
    );

    dayEvents.forEach(event => {
        const eventElement = document.createElement("div");
        eventElement.classList.add("calendar-event");

        // Mostrare solo il nome della materia e l'eventuale orario
        eventElement.textContent =
            event.title +
            (event.event_time ? ` (${event.event_time})` : "");

        eventElement.title = "Clicca per modificare o eliminare";
        eventElement.style.cursor = "pointer";

        eventElement.addEventListener("click", () => {
            editEvent(event);
        });

        dayElement.appendChild(eventElement);
    });

    calendarGrid.appendChild(dayElement);
}


// CAMBIARE VISUALIZZAZIONE
function changeView(view) {
    currentView = view;

    dayViewButton.classList.toggle("active-view", view === "day");
    weekViewButton.classList.toggle("active-view", view === "week");
    monthViewButton.classList.toggle("active-view", view === "month");

    renderCalendar();
}

dayViewButton.addEventListener("click", () => changeView("day"));
weekViewButton.addEventListener("click", () => changeView("week"));
monthViewButton.addEventListener("click", () => changeView("month"));


// SPOSTARSI NEL CALENDARIO
function changeDate(direction) {
    if (currentView === "month") {
        displayedDate.setMonth(displayedDate.getMonth() + direction);
    } else if (currentView === "week") {
        displayedDate.setDate(displayedDate.getDate() + direction * 7);
    } else {
        displayedDate.setDate(displayedDate.getDate() + direction);
    }

    renderCalendar();
}

prevMonthButton.addEventListener("click", () => changeDate(-1));
nextMonthButton.addEventListener("click", () => changeDate(1));


// AGGIUNGERE O MODIFICARE UN IMPEGNO
eventForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!eventType.value || !subjectSelect.value || !eventDate.value) {
        alert("Compila tutti i campi obbligatori.");
        return;
    }

    const eventData = {
        event_type: eventType.value,
        subject_id: Number(subjectSelect.value),
        event_date: eventDate.value,
        event_time: eventTime.value
    };

    const isEditing = editingEventId !== null;

    try {
        const response = await fetch(
            isEditing
                ? `/api/calendar/${editingEventId}`
                : "/api/calendar",
            {
                method: isEditing ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(eventData)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.errore || "Errore durante il salvataggio.");
            return;
        }

        resetForm();
        await loadEvents();

    } catch (error) {
        alert("Errore di connessione al server.");
    }
});


// MODIFICARE UN IMPEGNO
function editEvent(event) {
    editingEventId = event.id;

    eventType.value = event.event_type;
    subjectSelect.value = event.subject_id;
    eventDate.value = event.event_date;
    eventTime.value = event.event_time || "";

    eventForm.querySelector('button[type="submit"]').textContent =
        "Salva modifiche";

    document.querySelector(".event-form h2").textContent =
        "✏️ Modifica impegno";

    deleteButton.style.display = "block";

    document.querySelector(".event-form").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// ELIMINARE UN IMPEGNO
async function deleteEvent(id) {
    
    try {
        const response = await fetch(`/api/calendar/${id}`, {
            method: "DELETE"
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.errore || "Errore durante l'eliminazione.");
            return;
        }

        resetForm();
        await loadEvents();

    } catch (error) {
        alert("Errore di connessione al server.");
    }
}


// RIPRISTINARE IL MODULO
function resetForm() {
    eventForm.reset();
    editingEventId = null;

    eventForm.querySelector('button[type="submit"]').textContent = "Aggiungi";

    document.querySelector(".event-form h2").textContent =
        "➕ Aggiungi un impegno";

    deleteButton.style.display = "none";
}


// CARICAMENTO INIZIALE
async function initializeCalendar() {
    await loadSubjects();
    await loadEvents();
}

initializeCalendar();
