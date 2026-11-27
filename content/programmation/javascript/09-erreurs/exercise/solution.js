// TaskFlow — des saisies qui ne cassent plus rien (corrigé).

// 1. Hérite d'Error : on garde message et la pile d'appels, on précise le nom.
class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
  }
}

// 2. On SIGNALE le problème là où on le détecte.
function validateTitle(title) {
  const clean = title.trim();
  if (clean === "") {
    throw new ValidationError("Le titre est obligatoire");
  }
  if (clean.length > 50) {
    throw new ValidationError("Le titre ne doit pas dépasser 50 caractères");
  }
  return clean;
}

// 3. JSON.parse lève une SyntaxError sur un texte invalide : on la traite ici.
function parseTasks(json) {
  try {
    return JSON.parse(json);
  } catch (error) {
    console.warn("Sauvegarde illisible, on repart d'une liste vide :", error.message);
    return [];
  }
}

// 4. On TRAITE l'erreur attendue ; on relance les autres (ce seraient des bugs).
function tryAddTask(tasks, title) {
  try {
    const clean = validateTitle(title);
    return { ok: true, tasks: [...tasks, clean] };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { ok: false, tasks, error: error.message };
    }
    throw error;
  }
}

console.log(parseTasks('["Lire", "Coder"]'));
console.log(parseTasks("{ fichier abîmé"));
