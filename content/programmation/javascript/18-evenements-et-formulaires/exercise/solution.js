// TaskFlow — ajouter et cocher des tâches (corrigé).

function setupApp() {
  let tasks = [];
  const form = document.querySelector("#add-form");
  const titleInput = document.querySelector("#title");
  const prioritySelect = document.querySelector("#priority");
  const error = document.querySelector("#error");
  const list = document.querySelector("#task-list");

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

  // 1. « submit » : clic sur le bouton ET touche Entrée. preventDefault : pas de rechargement.
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = titleInput.value.trim();
    if (title === "") {
      error.textContent = "Le titre est obligatoire";
      return;
    }
    error.textContent = "";
    tasks = [...tasks, { id: tasks.length + 1, title, priority: Number(prioritySelect.value), done: false }];
    titleInput.value = "";
    titleInput.focus();
    render();
  });

  // 2. Délégation : une seule écoute sur la liste, pour tous les <li>.
  list.addEventListener("click", (event) => {
    const li = event.target.closest("li");
    if (!li) return;
    const id = Number(li.dataset.id);
    tasks = tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
    render();
  });

  return { getTasks: () => tasks };
}

const app = setupApp();
