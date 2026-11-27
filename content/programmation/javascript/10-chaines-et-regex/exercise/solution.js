// TaskFlow — des tâches bien écrites (corrigé).

// 1. Accents retirés, minuscules, tout le reste devient un tiret unique.
function slugify(title) {
  return title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // retire les accents séparés par NFD
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-") // tout ce qui n'est pas lettre/chiffre → un tiret
    .replace(/^-|-$/g, ""); // pas de tiret au début ni à la fin
}

// 2. match renvoie null s'il n'y a aucun résultat : ?? [] évite le plantage.
function extractTags(text) {
  return (text.match(/#\w+/g) ?? []).map((tag) => tag.slice(1));
}

// 3. slice(0, max - 1) + "…" : le résultat fait exactement max caractères.
function truncate(text, max) {
  return text.length > max ? text.slice(0, max - 1) + "…" : text;
}

// 4. Deux formats acceptés ; ^ et $ refusent tout caractère en trop.
function parseDuration(text) {
  const hours = text.match(/^(\d+)h(\d*)$/);
  if (hours) {
    return Number(hours[1]) * 60 + Number(hours[2]);
  }
  const minutes = text.match(/^(\d+)min$/);
  if (minutes) {
    return Number(minutes[1]);
  }
  return null;
}

console.log(slugify("Réviser le JavaScript !"));
console.log(extractTags("Lire #travail et #urgent"));
console.log(parseDuration("1h30"));
