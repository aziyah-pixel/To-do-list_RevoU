// Ambil elemen dari DOM
const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const dueDateInput = document.getElementById("dueDateInput");
const todoList = document.getElementById("todoList");
const emptyState = document.getElementById("emptyState");

const todoInputError = document.getElementById("todoInputError");
const dueDateError = document.getElementById("dueDateError");

const filterBtns = document.querySelectorAll(".filter-btn");
const deleteAllBtn = document.getElementById("deleteAllBtn");

// Modal konfirmasi
const confirmModal = document.getElementById("confirmModal");
const confirmTitle = document.getElementById("confirmTitle");
const confirmMessage = document.getElementById("confirmMessage");
const confirmCancel = document.getElementById("confirmCancel");
const confirmDelete = document.getElementById("confirmDelete");

let todos = JSON.parse(localStorage.getItem("todos")) || [];
let currentFilter = "all";
let deleteTargetId = null;
let deleteAllMode = false;

// Render daftar todo
function renderTodos() {
    todoList.innerHTML = "";
    const filteredTodos = todos.filter(todo => {
        if (currentFilter === "all") return true;
        if (currentFilter === "pending") return todo.status === "pending";
        if (currentFilter === "completed") return todo.status === "completed";
        if (currentFilter === "overdue") {
            const today = new Date().toISOString().split("T")[0];
            return todo.status === "pending" && todo.dueDate < today;
        }
    });

    if (filteredTodos.length === 0) {
        todoList.appendChild(emptyState);
        emptyState.classList.remove("hidden");
        return;
    } else {
        emptyState.classList.add("hidden");
    }

    filteredTodos.forEach(todo => {
        const row = document.createElement("div");
        row.className = "grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-slate-700/30 transition-colors";

        // Task
        const taskCol = document.createElement("div");
        taskCol.className = "col-span-5 text-white";
        taskCol.textContent = todo.text;
        if (todo.status === "completed") {
            taskCol.classList.add("line-through", "text-slate-400");
        }

        // Due Date
        const dateCol = document.createElement("div");
        dateCol.className = "col-span-3 text-slate-300";
        dateCol.textContent = todo.dueDate;

        // Status
        const statusCol = document.createElement("div");
        statusCol.className = "col-span-2";
        const statusBadge = document.createElement("span");
        statusBadge.className = "px-2 py-1 rounded-full text-xs font-medium";
        if (todo.status === "completed") {
            statusBadge.textContent = "Completed";
            statusBadge.classList.add("bg-green-600", "text-white");
        } else {
            const today = new Date().toISOString().split("T")[0];
            if (todo.dueDate < today) {
                statusBadge.textContent = "Overdue";
                statusBadge.classList.add("bg-red-600", "text-white");
            } else {
                statusBadge.textContent = "Pending";
                statusBadge.classList.add("bg-yellow-500", "text-black");
            }
        }
        statusCol.appendChild(statusBadge);

        // Actions
        const actionCol = document.createElement("div");
        actionCol.className = "col-span-2 flex gap-2";

        const completeBtn = document.createElement("button");
        completeBtn.textContent = "✔";
        completeBtn.className = "px-2 py-1 bg-green-600 hover:bg-green-700 text-white rounded";
        completeBtn.onclick = () => toggleComplete(todo.id);

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "🗑";
        deleteBtn.className = "px-2 py-1 bg-red-600 hover:bg-red-700 text-white rounded";
        deleteBtn.onclick = () => showDeleteConfirm(todo.id);

        actionCol.appendChild(completeBtn);
        actionCol.appendChild(deleteBtn);

        row.appendChild(taskCol);
        row.appendChild(dateCol);
        row.appendChild(statusCol);
        row.appendChild(actionCol);

        todoList.appendChild(row);
    });
}

// Tambah todo
todoForm.addEventListener("submit", e => {
    e.preventDefault();
    const text = todoInput.value.trim();
    const dueDate = dueDateInput.value;

    let valid = true;
    todoInputError.classList.add("hidden");
    dueDateError.classList.add("hidden");

    if (!text) {
        todoInputError.textContent = "Task cannot be empty";
        todoInputError.classList.remove("hidden");
        valid = false;
    }

    if (!dueDate) {
        dueDateError.textContent = "Please select a due date";
        dueDateError.classList.remove("hidden");
        valid = false;
    }

    if (!valid) return;

    const newTodo = {
        id: Date.now(),
        text,
        dueDate,
        status: "pending"
    };
    todos.push(newTodo);
    localStorage.setItem("todos", JSON.stringify(todos));
    todoForm.reset();
    renderTodos();
});

// Toggle status complete
function toggleComplete(id) {
    todos = todos.map(todo => todo.id === id ? { ...todo, status: todo.status === "completed" ? "pending" : "completed" } : todo);
    localStorage.setItem("todos", JSON.stringify(todos));
    renderTodos();
}

// Hapus todo
function deleteTodo(id) {
    todos = todos.filter(todo => todo.id !== id);
    localStorage.setItem("todos", JSON.stringify(todos));
    renderTodos();
}

// Filter tombol
filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
        filterBtns.forEach(b => b.classList.remove("bg-purple-600", "text-white"));
        btn.classList.add("bg-purple-600", "text-white");
        currentFilter = btn.id.replace("filter", "").toLowerCase();
        renderTodos();
    });
});

// Hapus semua todo
deleteAllBtn.addEventListener("click", () => {
    deleteAllMode = true;
    showDeleteConfirm();
});

// Modal konfirmasi
function showDeleteConfirm(id = null) {
    deleteTargetId = id;
    confirmTitle.textContent = "Confirm Deletion";
    confirmMessage.textContent = id ? "Are you sure you want to delete this task?" : "Are you sure you want to delete all tasks?";
    confirmModal.classList.remove("hidden");
}

confirmCancel.addEventListener("click", () => {
    confirmModal.classList.add("hidden");
    deleteTargetId = null;
    deleteAllMode = false;
});

confirmDelete.addEventListener("click", () => {
    if (deleteAllMode) {
        todos = [];
    } else if (deleteTargetId) {
        deleteTodo(deleteTargetId);
    }
    localStorage.setItem("todos", JSON.stringify(todos));
    confirmModal.classList.add("hidden");
    deleteTargetId = null;
    deleteAllMode = false;
    renderTodos();
});

// Render pertama kali
renderTodos();
