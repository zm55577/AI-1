class Todo {
    constructor(listElementId) {
        this.listElement = document.getElementById(listElementId);
        this.tasks = [];
        this.load();
        this.draw();
    }

    // ===== Zapis / odczyt =====
    save() {
        localStorage.setItem("tasks", JSON.stringify(this.tasks));
    }

    load() {
        const data = localStorage.getItem("tasks");
        if (data) this.tasks = JSON.parse(data);
    }
    draw() {
        // Wyczyść listę
        this.listElement.innerHTML = "";

        this.tasks.forEach((task, index) => {
            const li = document.createElement("li");
            li.className = "task-item";
            li.dataset.index = index;
            li.style.display = "flex";

            const textSpan = document.createElement("span");
            textSpan.className = "task-text";
            textSpan.textContent = task.text;

            const deadlineSpan = document.createElement("span");
            deadlineSpan.className = "task-deadline";
            deadlineSpan.textContent = task.deadline ? task.deadline.replace("T", " ") : "Brak terminu";

            // przycisk edycji
            const editBtn = document.createElement("button");
            editBtn.className = "edit-btn";
            editBtn.textContent = "✏️ Edytuj";

            // przycisk usuwania
            const deleteBtn = document.createElement("button");
            deleteBtn.className = "delete-btn";
            deleteBtn.textContent = "🗑️ Usuń";
            deleteBtn.dataset.action = "delete";

            li.appendChild(textSpan);
            li.appendChild(deadlineSpan);
            li.appendChild(editBtn);
            li.appendChild(deleteBtn);

            this.listElement.appendChild(li);
        });

        this.save();
    }

    // Dodawanie zadania
    addTask(text, deadline) {
        text = String(text || "").trim();
        if (text.length < 3) {
            alert("Zadanie musi mieć co najmniej 3 znaki.");
            return;
        }
        if (text.length > 255) {
            alert("Zadanie nie może przekraczać 255 znaków.");
            return;
        }
        if (deadline) {
            const date = new Date(deadline);
            if (isNaN(date.getTime()) || date <= new Date()) {
                alert("Data musi być w przyszłości.");
                return;
            }
        }
        this.tasks.push({ text, deadline: deadline || "" });
        this.draw();
    }

    // Usuwanie zadania
    removeTask(index) {
        index = Number(index);
        if (Number.isNaN(index) || index < 0 || index >= this.tasks.length) return;
        this.tasks.splice(index, 1);
        this.draw();
    }

    // Edycja treści zadania
    editTask(index, newText) {
        index = Number(index);
        if (Number.isNaN(index) || index < 0 || index >= this.tasks.length) return;
        newText = String(newText || "").trim();
        if (newText.length < 3 || newText.length > 255) {
            alert("Tekst musi mieć od 3 do 255 znaków.");
            return;
        }
        this.tasks[index].text = newText;
        this.draw();
    }

    // Edycja daty zadania
    editDeadline(index, newDate) {
        index = Number(index);
        if (Number.isNaN(index) || index < 0 || index >= this.tasks.length) return;
        if (newDate) {
            const nd = new Date(newDate);
            if (isNaN(nd.getTime()) || nd <= new Date()) {
                alert("Data musi być w przyszłości.");
                return;
            }
            this.tasks[index].deadline = newDate;
        } else {
            this.tasks[index].deadline = "";
        }
        this.draw();
    }

    // Wyszukiwanie z wyróżnianiem
    search(query) {
        query = String(query || "").trim().toLowerCase();
        const items = this.listElement.querySelectorAll(".task-item");

        items.forEach((li) => {
            const index = Number(li.dataset.index);
            const span = li.querySelector(".task-text");
            const text = this.tasks[index].text;
            span.innerHTML = ""; // czyścimy

            if (query.length < 2) {
                span.textContent = text;
                li.style.display = "flex";
                return;
            }

            if (text.toLowerCase().includes(query)) {
                li.style.display = "flex";
                const regex = new RegExp(`(${escapeRegExp(query)})`, "gi");
                span.innerHTML = text.replace(regex, "<mark>$1</mark>");
            } else {
                span.textContent = text;
                li.style.display = "none";
            }
        });
    }
}
function escapeRegExp(string) {
    return String(string).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// INICJALIZACJA
document.addEventListener("DOMContentLoaded", () => {
    const todo = new Todo("task-list");

    const addBtn = document.getElementById("add-btn");
    const newTaskInput = document.getElementById("new-task");
    const deadlineInput = document.getElementById("deadline");
    const searchInput = document.getElementById("search");

    // --- Dodawanie zadania ---
    addBtn.addEventListener("click", () => {
        todo.addTask(newTaskInput.value, deadlineInput.value);
        newTaskInput.value = "";
        deadlineInput.value = "";
        newTaskInput.focus();
    });

    newTaskInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            addBtn.click();
        }
    });

    todo.listElement.addEventListener("click", (e) => {
        const li = e.target.closest(".task-item");
        if (!li) return;
        const index = li.dataset.index;

        // Usuwanie
        if (e.target.dataset.action === "delete") {
            const confirmed = confirm("Czy na pewno chcesz usunąć to zadanie?");
            if (confirmed) {
                todo.removeTask(index);
            }
            return;
        }

        if (li.querySelector("input")) return;

        if (!e.target.classList.contains("delete-btn")) {
            const spanText = li.querySelector(".task-text");
            const spanDeadline = li.querySelector(".task-deadline");

            const currentText = spanText.textContent;
            const currentDeadlineText = spanDeadline.textContent;
            const currentDeadlineValue = currentDeadlineText.includes("Brak") ? "" : currentDeadlineText.replace(" ", "T");

            const inputText = document.createElement("input");
            inputText.type = "text";
            inputText.value = currentText;
            inputText.className = "edit-input-text";

            const inputDeadline = document.createElement("input");
            inputDeadline.type = "datetime-local";
            inputDeadline.value = currentDeadlineValue;
            inputDeadline.className = "edit-input-deadline";

            spanText.innerHTML = "";
            spanText.appendChild(inputText);

            spanDeadline.innerHTML = "";
            spanDeadline.appendChild(inputDeadline);

            inputText.focus();

            const handleOutsideClick = (event) => {
                if (!li.contains(event.target)) {
                    todo.editTask(index, inputText.value);
                    todo.editDeadline(index, inputDeadline.value);
                    document.removeEventListener("click", handleOutsideClick);
                }
            };

            const handleKey = (ev) => {
                if (ev.key === "Enter") {
                    todo.editTask(index, inputText.value);
                    todo.editDeadline(index, inputDeadline.value);
                    cleanup();
                } else if (ev.key === "Escape") {
                    cleanup(true);
                }
            };

            const cleanup = (cancel = false) => {
                document.removeEventListener("click", handleOutsideClick);
                inputText.removeEventListener("keydown", handleKey);
                inputDeadline.removeEventListener("keydown", handleKey);

                if (cancel) {
                    spanText.textContent = currentText;
                    spanDeadline.textContent = currentDeadlineText;
                } else {
                }
            };

            document.addEventListener("click", handleOutsideClick);
            inputText.addEventListener("keydown", handleKey);
            inputDeadline.addEventListener("keydown", handleKey);
        }
    });

    //Wyszukiwanie
    searchInput.addEventListener("input", () => {
        todo.search(searchInput.value);
    });
});
