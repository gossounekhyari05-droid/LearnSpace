
const subjectsList = document.querySelector(".subjects-list");
const addButton = document.getElementById("add-subject");

const subjectModal = document.getElementById("subject-modal");
const formTitle = document.getElementById("form-title");
const subjectName = document.getElementById("subject-name");
const subjectCfu = document.getElementById("subject-cfu");
const saveButton = document.getElementById("save-subject");
const cancelButton = document.getElementById("cancel-subject");

let editingId = null;


// CARICARE LE MATERIE
async function loadSubjects() {
    try {
        const response = await fetch("/api/subjects");

        if (!response.ok) {
            throw new Error("Errore nel caricamento delle materie");
        }

        const subjects = await response.json();

        subjectsList.innerHTML = "";

        subjects.forEach(subject => {
            const div = document.createElement("div");
            div.classList.add("subject-item");

            const info = document.createElement("span");
            info.textContent = subject.name;

            if (subject.cfu !== null) {
                info.textContent += " - " + subject.cfu + " CFU";
            }

            const editButton = document.createElement("button");
            editButton.textContent = "Modifica";
            editButton.addEventListener("click", () => editSubject(subject));

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Elimina";
            deleteButton.addEventListener("click", () => deleteSubject(subject.id));

            div.appendChild(info);
            div.appendChild(editButton);
            div.appendChild(deleteButton);

            subjectsList.appendChild(div);
        });

    } catch (error) {
        alert(error.message);
    }
}


// APRIRE IL POPUP PER AGGIUNGERE UNA MATERIA
addButton.addEventListener("click", function() {
    editingId = null;

    formTitle.textContent = "Aggiungi materia";
    subjectName.value = "";
    subjectCfu.value = "";

    subjectModal.style.display = "flex";
    subjectName.focus();
});


// CHIUDERE IL POPUP
cancelButton.addEventListener("click", function() {
    subjectModal.style.display = "none";
    editingId = null;
});


// SALVARE UNA MATERIA
saveButton.addEventListener("click", async function() {
    const name = subjectName.value.trim();
    const cfuValue = subjectCfu.value.trim();

    if (!name) {
        alert("Inserisci il nome della materia.");
        return;
    }

    let cfu = null;

    if (cfuValue !== "") {
        cfu = Number(cfuValue);

        if (!Number.isInteger(cfu) || cfu <= 0) {
            alert("Inserisci un numero di CFU valido.");
            return;
        }
    }

    const isEditing = editingId !== null;

    try {
        const response = await fetch(
            isEditing ? `/api/subjects/${editingId}` : "/api/subjects",
            {
                method: isEditing ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: name,
                    cfu: cfu
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.errore);
            return;
        }

        subjectModal.style.display = "none";
        editingId = null;

        await loadSubjects();

    } catch (error) {
        alert("Errore durante il salvataggio della materia.");
    }
});


// MODIFICARE UNA MATERIA
function editSubject(subject) {
    editingId = subject.id;

    formTitle.textContent = "Modifica materia";
    subjectName.value = subject.name;
    subjectCfu.value = subject.cfu ?? "";

    subjectModal.style.display = "flex";
    subjectName.focus();
}


// ELIMINARE UNA MATERIA
async function deleteSubject(id) {
    try {
        const response = await fetch(`/api/subjects/${id}`, {
            method: "DELETE"
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.errore);
            return;
        }

        await loadSubjects();

    } catch (error) {
        alert("Errore durante l'eliminazione della materia.");
    }
}


// CARICAMENTO INIZIALE
loadSubjects();
