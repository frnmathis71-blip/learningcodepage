// TaskFlow — premier fichier du projet.
// TypeScript a repéré 3 problèmes dans ce code : à vous de les corriger !

const appName: string = "TaskFlow";
let taskCount: number = "0";

// Construit une description lisible d'une tâche.
function describeTask(title: string, priority: number): string {
  return `${title} (priorité ${priority})`;
}

// Compte les mots d'un texte : on découpe le texte à chaque espace.
function countWords(text: string): number {
  return text.split(" ").lenght;
}

console.log(`Bienvenue dans ${appName} !`);
console.log(describeTask("Acheter du café", "haute"));
console.log("Nombre de mots :", countWords("Apprendre TypeScript pas à pas"));
