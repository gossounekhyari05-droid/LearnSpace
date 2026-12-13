
document.addEventListener("DOMContentLoaded", () => {
    const sleepInput = document.getElementById("sleep-hours");
    const moodButtons = document.querySelectorAll("[data-mood]");
    const activityInputs = document.querySelectorAll(
        'input[name="physical-activity"]'
    );

    const waterInput = document.querySelector(
        'input[value="acqua"]'
    );
    const breaksInput = document.querySelector(
        'input[value="pause"]'
    );
    const meTimeInput = document.querySelector(
        'input[value="tempo-libero"]'
    );

    const summaryText = document.getElementById(
        "wellbeing-summary-text"
    );

    let wellbeingData = {};

    // AGGIORNARE IL RIEPILOGO
    function updateSummary() {
        const completedHabits = [
            waterInput.checked,
            breaksInput.checked,
            meTimeInput.checked
        ].filter(Boolean).length;

        const sleep = sleepInput.value
            ? `${sleepInput.value} ore di sonno`
            : "sonno non inserito";

        const mood = wellbeingData.mood
            ? `umore ${wellbeingData.mood}/5`
            : "umore non inserito";

        const activity = wellbeingData.physical_activity === null ||
            wellbeingData.physical_activity === undefined
            ? "attività fisica non indicata"
            : wellbeingData.physical_activity
                ? "attività fisica svolta"
                : "nessuna attività fisica";

        summaryText.textContent =
            `${sleep}; ${mood}; ${activity}. ` +
            `Abitudini completate: ${completedHabits}/3.`;
    }

    // SALVARE I DATI
    async function saveData(field, value) {
        wellbeingData[field] = value;
        updateSummary();

        try {
            const response = await fetch("/api/wellbeing", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    [field]: value
                })
            });

            if (!response.ok) {
                throw new Error("Errore nel salvataggio");
            }
        } catch (error) {
            console.error("Errore:", error);
            summaryText.textContent =
                "Impossibile salvare i dati. Riprova.";
        }
    }

    // CARICARE I DATI DI OGGI
    async function loadData() {
        try {
            const response = await fetch("/api/wellbeing");

            if (!response.ok) {
                throw new Error("Errore nel caricamento");
            }

            wellbeingData = await response.json();

            sleepInput.value =
                wellbeingData.sleep_hours ?? "";

            moodButtons.forEach(button => {
                const selected =
                    Number(button.dataset.mood) === wellbeingData.mood;

                button.classList.toggle("selected", selected);
                button.setAttribute("aria-pressed", selected);
            });

            activityInputs.forEach(input => {
                input.checked =
                    (input.value === "si" &&
                        wellbeingData.physical_activity === true) ||
                    (input.value === "no" &&
                        wellbeingData.physical_activity === false);
            });

            waterInput.checked = wellbeingData.water_completed;
            breaksInput.checked = wellbeingData.breaks_completed;
            meTimeInput.checked = wellbeingData.me_time_completed;

            updateSummary();

        } catch (error) {
            console.error("Errore:", error);
            summaryText.textContent =
                "Impossibile caricare i dati del benessere.";
        }
    }

    // SONNO
    sleepInput.addEventListener("change", () => {
    const value = sleepInput.value === ""
        ? null
        : Number(sleepInput.value);

    saveData("sleep_hours", value);
});

    // UMORE
    moodButtons.forEach(button => {
        button.addEventListener("click", () => {
            const mood = Number(button.dataset.mood);

            moodButtons.forEach(item => {
                const selected = item === button;
                item.classList.toggle("selected", selected);
                item.setAttribute("aria-pressed", selected);
            });

            saveData("mood", mood);
        });
    });

    // ATTIVITÀ FISICA
    activityInputs.forEach(input => {
        input.addEventListener("change", () => {
            saveData(
                "physical_activity",
                input.value === "si"
            );
        });
    });

    // ABITUDINI
    waterInput.addEventListener("change", () => {
        saveData("water_completed", waterInput.checked);
    });

    breaksInput.addEventListener("change", () => {
        saveData("breaks_completed", breaksInput.checked);
    });

    meTimeInput.addEventListener("change", () => {
        saveData("me_time_completed", meTimeInput.checked);
    });

    loadData();
});
