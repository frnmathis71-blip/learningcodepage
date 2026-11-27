// TaskFlow — des tâches bien écrites.

// 1. "Réviser le JavaScript !" → "reviser-le-javascript"
function slugify(title) {
  return title.toLowerCase().replace(" ", "-");
}

// 2. "Lire #travail et #urgent" → ["travail", "urgent"]
function extractTags(text) {
  return text.match(/#\w+/g);
}

// 3. Couper avec « … » si le texte dépasse max caractères
function truncate(text, max) {
  // À compléter…
}

// 4. "1h30" → 90, "2h" → 120, "45min" → 45, sinon null
function parseDuration(text) {
  // À compléter…
}

console.log(slugify("Réviser le JavaScript !"));
console.log(extractTags("Lire #travail et #urgent"));
console.log(parseDuration("1h30"));
