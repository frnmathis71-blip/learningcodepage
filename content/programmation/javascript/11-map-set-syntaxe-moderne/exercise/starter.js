// TaskFlow — des données qui arrivent incomplètes.

// 1. Tous les mots-clés, sans doublon
function uniqueTags(tasks) {
  const all = [];
  for (const t of tasks) {
    all.push(...t.tags);
  }
  return all;
}

// 2. Map : priorité → titres
function groupByPriority(tasks) {
  // À compléter…
}

// 3. Nom du responsable, ou "Personne"
function ownerName(task) {
  return task.owner.name;
}

// 4. Moyenne d'un nombre quelconque d'arguments
function average() {
  // À compléter…
}

// 5. Options avec valeurs par défaut
function createSettings(options) {
  return { theme: options.theme, lang: options.lang, pageSize: options.pageSize };
}

const imported = [
  { title: "Lire", priority: 2, tags: ["perso", "lecture"], owner: { name: "Ada" } },
  { title: "Coder", priority: 1, tags: ["travail", "perso"] },
  { title: "Courir", priority: 2, owner: null },
];
console.log(uniqueTags(imported));
console.log(ownerName(imported[1]));
