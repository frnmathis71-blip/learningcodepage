// TaskFlow — des données qui arrivent incomplètes (corrigé).

// 1. flatMap aplatit les tableaux de mots-clés ; ?? [] gère les tâches sans tags.
//    new Set retire les doublons, [...] le retransforme en tableau.
function uniqueTags(tasks) {
  return [...new Set(tasks.flatMap((t) => t.tags ?? []))];
}

// 2. Une Map garde l'ordre d'insertion et accepte des nombres comme clés.
function groupByPriority(tasks) {
  const groups = new Map();
  for (const t of tasks) {
    groups.set(t.priority, [...(groups.get(t.priority) ?? []), t.title]);
  }
  return groups;
}

// 3. ?. s'arrête sans erreur si owner vaut null ou undefined.
function ownerName(task) {
  return task.owner?.name ?? "Personne";
}

// 4. ...numbers rassemble tous les arguments dans un tableau.
function average(...numbers) {
  if (numbers.length === 0) return 0;
  return numbers.reduce((sum, n) => sum + n, 0) / numbers.length;
}

// 5. Valeurs par défaut dans la déstructuration, et = {} pour un appel sans argument.
function createSettings({ theme = "clair", lang = "fr", pageSize = 20 } = {}) {
  return { theme, lang, pageSize };
}

const imported = [
  { title: "Lire", priority: 2, tags: ["perso", "lecture"], owner: { name: "Ada" } },
  { title: "Coder", priority: 1, tags: ["travail", "perso"] },
  { title: "Courir", priority: 2, owner: null },
];
console.log(uniqueTags(imported));
console.log(ownerName(imported[1]));
