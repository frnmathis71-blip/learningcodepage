// Tests : ils remplissent le formulaire et cliquent, comme un utilisateur.

const $ = (selector) => document.querySelector(selector);

/** Remplit le formulaire et l'envoie ; renvoie l'événement (pour vérifier preventDefault). */
function submitTask(title, priority = "2") {
  $("#title").value = title;
  $("#priority").value = priority;
  const event = new Event("submit", { cancelable: true, bubbles: true });
  $("#add-form").dispatchEvent(event);
  return event;
}

test("l'envoi du formulaire ajoute une tâche, sans recharger la page", () => {
  const event = submitTask("Lire", "2");
  expect(event.defaultPrevented).toBe(true);
  expect(app.getTasks()).toEqual([{ id: 1, title: "Lire", priority: 2, done: false }]);
});

test("la priorité est enregistrée comme un nombre", () => {
  submitTask("Coder", "1");
  expect(app.getTasks()[1].priority).toBe(1);
});

test("la liste est réaffichée et le champ vidé", () => {
  expect([...document.querySelectorAll("#task-list li")].map((li) => li.textContent)).toEqual(["[P2] Lire", "[P1] Coder"]);
  expect($("#title").value).toBe("");
});

test("un titre vide affiche une erreur et n'ajoute rien", () => {
  submitTask("   ");
  expect($("#error").textContent).toBe("Le titre est obligatoire");
  expect(app.getTasks()).toHaveLength(2);
});

test("l'erreur disparaît après un ajout valide", () => {
  submitTask("Courir", "3");
  expect($("#error").textContent).toBe("");
  expect(app.getTasks()).toHaveLength(3);
});

test("cliquer sur un <li> coche puis décoche la tâche", () => {
  document.querySelector('#task-list li[data-id="2"]').click();
  expect(app.getTasks()[1].done).toBe(true);
  expect(document.querySelector('#task-list li[data-id="2"]').classList.contains("done")).toBe(true);
  document.querySelector('#task-list li[data-id="2"]').click();
  expect(app.getTasks()[1].done).toBe(false);
});
