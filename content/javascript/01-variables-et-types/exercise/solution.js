// TaskFlow — version JavaScript, premier fichier (corrigé).

// 1. const : le nom de l'application ne changera jamais.
const appName = "TaskFlow";

// 2. let : les informations de la tâche pourront évoluer.
let taskTitle = "Acheter du café";
let taskPriority = 2;      // un nombre : pas de guillemets
let isDone = false;        // un booléen

// 3. Un gabarit `...${}...` : lisible, et impossible d'oublier la parenthèse.
function describeTask(title, priority) {
  return `${title} (priorité ${priority})`;
}

// 4. taskCount change de valeur : il faut let, et non const.
let taskCount = 0;
taskCount = taskCount + 1;

console.log(`Bienvenue dans ${appName} !`);
console.log(describeTask(taskTitle, taskPriority));
console.log("Nombre de tâches :", taskCount);
