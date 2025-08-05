document.addEventListener("DOMContentLoaded", loadTasks);

function loadTasks() {
  const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  tasks.forEach(task => addTaskToDOM(task.text, task.completed));
}

function saveTasks() {
  const tasks = Array.from(document.querySelectorAll("#taskList li")).map(li => ({
    text: li.querySelector("span").textContent,
    completed: li.classList.contains("completed")
  }));
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function addTask() {
  const input = document.getElementById("taskInput");
  const text = input.value.trim();
  if (text) {
    addTaskToDOM(text);
    input.value = "";
    saveTasks();
  }
}

function addTaskToDOM(text, completed = false) {
  const li = document.createElement("li");
  li.draggable = true;
  li.innerHTML = `<span>${text}</span>
    <div>
      <button onclick="toggleComplete(this)">✔</button>
      <button onclick="editTask(this)">✏</button>
      <button onclick="deleteTask(this)">🗑</button>
    </div>`;

  if (completed) li.classList.add("completed");

  li.addEventListener("dragstart", () => li.classList.add("dragging"));
  li.addEventListener("dragend", () => {
    li.classList.remove("dragging");
    saveTasks();
  });

  document.getElementById("taskList").appendChild(li);
}

function toggleComplete(btn) {
  const li = btn.closest("li");
  li.classList.toggle("completed");
  saveTasks();
}

function editTask(btn) {
  const span = btn.closest("li").querySelector("span");
  const newText = prompt("Edit task:", span.textContent);
  if (newText !== null) {
    span.textContent = newText;
    saveTasks();
  }
}

function deleteTask(btn) {
  const li = btn.closest("li");
  li.remove();
  saveTasks();
}

function filterTasks(type) {
  document.querySelectorAll("#taskList li").forEach(li => {
    li.style.display =
      type === "all" ? "flex" :
      type === "completed" ? (li.classList.contains("completed") ? "flex" : "none") :
      (!li.classList.contains("completed") ? "flex" : "none");
  });
}

// Drag-and-drop reorder
const taskList = document.getElementById("taskList");
taskList.addEventListener("dragover", e => {
  e.preventDefault();
  const dragging = document.querySelector(".dragging");
  const afterElement = getDragAfterElement(taskList, e.clientY);
  if (afterElement == null) {
    taskList.appendChild(dragging);
  } else {
    taskList.insertBefore(dragging, afterElement);
  }
});

function getDragAfterElement(container, y) {
  return [...container.querySelectorAll("li:not(.dragging)")]
    .reduce((closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;
      return offset < 0 && offset > closest.offset ? { offset, element: child } : closest;
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}
