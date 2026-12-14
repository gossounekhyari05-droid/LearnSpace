const todoDay = document.getElementById("todo-day");
const todoItems = document.querySelector(".todo-items");
const todoForm = document.querySelector(".add-todo");
const newTaskInput = document.getElementById("new-task");
const completionText = document.querySelector(".todo-completion");

// FINESTRA DI CONFERMA ELIMINAZIONE
const deleteModal = document.getElementById("delete-modal");
const cancelDelete = document.getElementById("cancel-delete");
const confirmDelete = document.getElementById("confirm-delete");

let taskToDelete = null;


// IMPOSTARE LA DATA DI OGGI
const today = new Date();
const year = today.getFullYear();
const month = String(today.getMonth() + 1).padStart(2, "0");
const day = String(today.getDate()).padStart(2, "0");

todoDay.value = `${year}-${month}-${day}`;


// CARICARE LE ATTIVITA'
async function loadTasks() {
    try {
        const response = await fetch(
            `/api/tasks?date=${todoDay.value}`
        );

        if (!response.ok) {
            throw new Error("Errore nel caricamento delle attività.");
        }

        const tasks = await response.json();

        renderTasks(tasks);

    } catch (error) {
        alert(error.message);
    }
}


// VISUALIZZARE LE ATTIVITA'
function renderTasks(tasks) {
    todoItems.innerHTML = "";

    let completedTasks = 0;

    if (tasks.length === 0) {
        const message = document.createElement("p");
        message.textContent = "Non hai ancora attività per questa giornata.";
        todoItems.appendChild(message);
    }

    tasks.forEach(task => {
        const taskElement = document.createElement("div");
        taskElement.classList.add("todo-item");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        const title = document.createElement("span");
        title.textContent = task.title;

        if (task.completed) {
            completedTasks++;
            title.style.textDecoration = "line-through";
        }

        // COMPLETARE UN'ATTIVITA'
        checkbox.addEventListener("change", async function() {
            try {
                const response = await fetch(`/api/tasks/${task.id}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        completed: checkbox.checked
                    })
                });

                if (!response.ok) {
                    throw new Error("Errore durante l'aggiornamento.");
                }

                loadTasks();

            } catch (error) {
                alert(error.message);
                checkbox.checked = !checkbox.checked;
            }
        });

        // ELIMINARE UN'ATTIVITA'
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Elimina";

        deleteButton.addEventListener("click", function() {
            taskToDelete = task.id;
            deleteModal.style.display = "flex";
        });

        // MODIFICARE IL NOME DI UN'ATTIVITA'
        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Modifica";

        editButton.addEventListener("click", function() {
            const editInput = document.createElement("input");
            editInput.type = "text";
            editInput.value = task.title;
            editInput.style.width = "20%";
            editInput.style.boxSizing = "border-box";
            const saveButton = document.createElement("button");
            saveButton.type = "button";
            saveButton.textContent = "Salva";

            const cancelButton = document.createElement("button");
            cancelButton.type = "button";
            cancelButton.textContent = "Annulla";

            taskElement.replaceChild(editInput, title);

            editButton.style.display = "none";
            deleteButton.disabled = true;
            checkbox.disabled = true;

            taskElement.appendChild(saveButton);
            taskElement.appendChild(cancelButton);

            editInput.focus();

            // SALVARE LA MODIFICA
            saveButton.addEventListener("click", async function() {
                const newTitle = editInput.value.trim();

                if (!newTitle) {
                    alert("Il nome dell'attività non può essere vuoto.");
                    return;
                }

                try {
                    const response = await fetch(`/api/tasks/${task.id}`, {
                        method: "PUT",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            title: newTitle
                        })
                    });

                    if (!response.ok) {
                        throw new Error("Errore durante la modifica.");
                    }

                    loadTasks();

                } catch (error) {
                    alert(error.message);
                }
            });

            // ANNULLARE LA MODIFICA
            cancelButton.addEventListener("click", function() {
                taskElement.replaceChild(title, editInput);

                saveButton.remove();
                cancelButton.remove();

                editButton.style.display = "";
                deleteButton.disabled = false;
                checkbox.disabled = false;
            });
        });

        taskElement.appendChild(checkbox);
        taskElement.appendChild(title);
        taskElement.appendChild(editButton);
        taskElement.appendChild(deleteButton);

        todoItems.appendChild(taskElement);
    });

    completionText.textContent =
        `${completedTasks} attività completate su ${tasks.length}`;
}


// AGGIUNGERE UNA NUOVA ATTIVITA'
todoForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const title = newTaskInput.value.trim();

    if (!title) {
        alert("Inserisci il nome dell'attività.");
        return;
    }

    try {
        const response = await fetch("/api/tasks", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: title,
                due_date: todoDay.value
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.errore || "Errore durante il salvataggio.");
            return;
        }

        newTaskInput.value = "";
        loadTasks();

    } catch (error) {
        alert("Errore di connessione al server.");
    }
});


// CAMBIARE DATA
todoDay.addEventListener("change", function() {
    loadTasks();
});


// ANNULLARE L'ELIMINAZIONE
cancelDelete.addEventListener("click", function() {
    deleteModal.style.display = "none";
    taskToDelete = null;
});


// CONFERMARE L'ELIMINAZIONE
confirmDelete.addEventListener("click", async function() {
    if (taskToDelete === null) return;

    try {
        const response = await fetch(`/api/tasks/${taskToDelete}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Errore durante l'eliminazione.");
        }

        deleteModal.style.display = "none";
        taskToDelete = null;

        loadTasks();

    } catch (error) {
        alert(error.message);
    }
});


// CARICAMENTO INIZIALE
loadTasks();