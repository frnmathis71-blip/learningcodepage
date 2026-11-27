// TaskFlow — des saisies qui ne cassent plus rien.

// 1. Erreur personnalisée
class ValidationError {
  // À compléter : hériter d'Error, définir name
}

// 2. Titre nettoyé, ou ValidationError
function validateTitle(title) {
  if (title === "") {
    return "";
  }
  return title.trim();
}

// 3. Tableau lu depuis le JSON, ou [] si le JSON est invalide
function parseTasks(json) {
  return JSON.parse(json);
}

// 4. { ok: true, tasks } ou { ok: false, tasks, error }
function tryAddTask(tasks, title) {
  // À compléter…
}

console.log(parseTasks('["Lire", "Coder"]'));
console.log(parseTasks("{ fichier abîmé"));
