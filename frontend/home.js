
const prossimiImpegni = document.getElementById("prossimi-impegni");
const attivitaOggi = document.getElementById("attivita-oggi");
const progressValue = document.getElementById("progress-value");
const progressPercentage = document.getElementById("progress-percentage");

// ELEMENTI DEL CALENDARIO HOME
const calendarTitle = document.getElementById("home-calendar-title");
const calendarGrid = document.getElementById("home-calendar-grid");
const prevMonthButton = document.getElementById("home-prev-month");
const nextMonthButton = document.getElementById("home-next-month");

// ELEMENTO TO-DO HOME
const homeTodoList = document.getElementById("home-todo-list");

let eventiCalendario = [];

const oggi = new Date();
let meseVisualizzato = new Date(
    oggi.getFullYear(),
    oggi.getMonth(),
    1
);


// DATA DI OGGI
function ottieniDataOggi() {
    const anno = oggi.getFullYear();
    const mese = String(oggi.getMonth() + 1).padStart(2, "0");
    const giorno = String(oggi.getDate()).padStart(2, "0");

    return `${anno}-${mese}-${giorno}`;
}


// CARICARE I PROSSIMI ESAMI E LE VERIFICHE
async function caricaProssimiImpegni() {
    try {
        const response = await fetch("/api/calendar");

        if (!response.ok) {
            throw new Error("Errore nel caricamento degli impegni.");
        }

        eventiCalendario = await response.json();

        const dataOggi = ottieniDataOggi();

        const futuri = eventiCalendario.filter(evento =>
            evento.event_date >= dataOggi
        );

        prossimiImpegni.textContent = futuri.length;

        mostraCalendarioHome();

    } catch (error) {
        console.error(error);
    }
}


// CARICARE LE ATTIVITA' DI OGGI
async function caricaAttivitaOggi() {
    try {
        const response = await fetch(
            `/api/tasks?date=${ottieniDataOggi()}`
        );

        if (!response.ok) {
            throw new Error("Errore nel caricamento delle attività.");
        }

        const attivita = await response.json();

        const completate = attivita.filter(
            attivita => attivita.completed
        ).length;

        const totale = attivita.length;

        attivitaOggi.textContent = `${completate}/${totale}`;

        // CALCOLARE LA PERCENTUALE
        const percentuale = totale === 0
            ? 0
            : Math.round((completate / totale) * 100);

        progressPercentage.textContent = `${percentuale}%`;

        // AGGIORNARE IL CERCHIO
        const circonferenza = 2 * Math.PI * 42;

        progressValue.style.strokeDasharray = circonferenza;
        progressValue.style.strokeDashoffset =
            circonferenza * (1 - percentuale / 100);

        // MOSTRARE LE ATTIVITA' NELLA HOME
        mostraAttivitaHome(attivita);

    } catch (error) {
        console.error(error);
        homeTodoList.textContent =
            "Impossibile caricare le attività.";
    }
}


// MOSTRARE LE ATTIVITA' NELLA HOME
function mostraAttivitaHome(attivita) {
    homeTodoList.innerHTML = "";

    if (attivita.length === 0) {
        const messaggio = document.createElement("p");
        messaggio.textContent = "Non hai attività per oggi.";
        homeTodoList.appendChild(messaggio);
        return;
    }

    attivita.forEach(attivita => {
        const label = document.createElement("label");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = attivita.completed;
        checkbox.disabled = true;

        const testo = document.createElement("span");
        testo.textContent = attivita.title;

        if (attivita.completed) {
            testo.style.textDecoration = "line-through";
        }

        label.appendChild(checkbox);
        label.appendChild(testo);

        homeTodoList.appendChild(label);
    });
}


// MOSTRARE IL CALENDARIO DELLA HOME
function mostraCalendarioHome() {
    const anno = meseVisualizzato.getFullYear();
    const mese = meseVisualizzato.getMonth();

    const nomeMese = meseVisualizzato.toLocaleDateString("it-IT", {
        month: "long",
        year: "numeric"
    });

    calendarTitle.textContent =
        nomeMese.charAt(0).toUpperCase() + nomeMese.slice(1);

    // RIMUOVERE I VECCHI GIORNI
    calendarGrid.querySelectorAll(".home-calendar-day").forEach(giorno => {
        giorno.remove();
    });

    const primoGiorno = new Date(anno, mese, 1);
    const ultimoGiorno = new Date(anno, mese + 1, 0);

    const spazioIniziale = (primoGiorno.getDay() + 6) % 7;

    // SPAZI VUOTI
    for (let i = 0; i < spazioIniziale; i++) {
        const spazio = document.createElement("div");
        spazio.classList.add("home-calendar-day", "empty");
        calendarGrid.appendChild(spazio);
    }

    // GIORNI DEL MESE
    for (let giorno = 1; giorno <= ultimoGiorno.getDate(); giorno++) {
        const elemento = document.createElement("div");
        elemento.classList.add("home-calendar-day");
        elemento.textContent = giorno;

        const data = [
            anno,
            String(mese + 1).padStart(2, "0"),
            String(giorno).padStart(2, "0")
        ].join("-");

        if (data === ottieniDataOggi()) {
            elemento.classList.add("selected-day");
        }

        const haEvento = eventiCalendario.some(evento =>
            evento.event_date === data
        );

        if (haEvento) {
            elemento.classList.add("has-event");
            elemento.title = "Esame o verifica";
        }

        calendarGrid.appendChild(elemento);
    }
}


// CAMBIARE MESE
prevMonthButton.addEventListener("click", function() {
    meseVisualizzato.setMonth(meseVisualizzato.getMonth() - 1);
    mostraCalendarioHome();
});

nextMonthButton.addEventListener("click", function() {
    meseVisualizzato.setMonth(meseVisualizzato.getMonth() + 1);
    mostraCalendarioHome();
});


// CARICAMENTO INIZIALE
caricaProssimiImpegni();
caricaAttivitaOggi();
mostraCalendarioHome();
