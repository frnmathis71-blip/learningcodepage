// TaskFlow — premier fichier du projet (corrigé).

const appName: string = "TaskFlow";
// ✅ 1. Un nombre s'écrit sans guillemets : 0 (number) et non "0" (string).
let taskCount: number = 0;

// Construit une description lisible d'une tâche.
function describeTask(title: string, priority: number): string {
  return `${title} (priorité ${priority})`;
}

// Compte les mots d'un texte : on découpe le texte à chaque espace.
function countWords(text: string): number {
  // ✅ 2. La propriété s'appelle length (et non lenght).
  return text.split(" ").length;
}

console.log(`Bienvenue dans ${appName} !`);
// ✅ 3. La priorité est un nombre, comme l'annonce le paramètre priority: number.
console.log(describeTask("Acheter du café", 1));
console.log("Nombre de mots :", countWords("Apprendre TypeScript pas à pas"));
