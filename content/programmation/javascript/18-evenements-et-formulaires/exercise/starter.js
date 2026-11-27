// TaskFlow — ajouter et cocher des tâches.

function setupApp() {
  let tasks = [];
  const form = document.querySelector("#add-form");
  const titleInput = document.querySelector("#title");
  const prioritySelect = document.querySelector("#priority");
  const error = document.querySelector("#error");
  const list = document.querySelector("#task-list");

  // Fournie : affiche la liste.
  function render() {
    list.replaceChildren();
    for (const task of tasks) {
      const li = document.createElement("li");
      li.textContent = `[P${task.priority}] ${task.title}`;
      li.dataset.id = task.id;
      li.classList.toggle("done", task.done);
      list.append(li);
    }
  }

  // 1. Ajout (à corriger : rechargement, priorité, titre vide…)
  form.querySelector("button").addEventListener("click", () => {
    tasks.push({ id: tasks.length + 1, title: titleInput.value, priority: prioritySelect.value, done: false });
    render();
  });

  // 2. Clic sur un <li> : inverser done (à compléter)

  return { getTasks: () => tasks };
}

const app = setupApp();
