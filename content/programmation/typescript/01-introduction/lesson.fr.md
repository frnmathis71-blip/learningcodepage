---
number: 1
title: "Qu'est-ce que TypeScript ?"
chapter: "Premiers pas"
description: "Pourquoi TypeScript existe, tsc, tsconfig.json et le mode strict."
concepts: [ts.what-is-typescript, ts.tsc, ts.tsconfig, ts.strict]
requires: []
estimatedMinutes: 20
---

## Pourquoi TypeScript existe

Le **JavaScript** est le seul langage que les navigateurs savent exécuter. C'est
grâce à lui qu'une page web réagit quand vous cliquez, qu'un formulaire se
vérifie avant l'envoi, ou qu'une application comme Gmail fonctionne sans
recharger la page. On l'utilise aussi côté serveur, avec **Node.js**.

JavaScript a une particularité : il est **dynamiquement typé**. Une variable
peut contenir un nombre, puis du texte, puis une liste, et personne ne vérifie
rien avant l'exécution. Les erreurs n'apparaissent que **quand le code tourne**,
parfois chez l'utilisateur, parfois des semaines plus tard.

```js
// JavaScript : aucune vérification avant l'exécution
function total(prix, quantite) {
  return prix * quantite;
}

total(10, "3");     // 30 : JavaScript convertit "3" en nombre, ça « marche » par chance
total(10, "trois"); // NaN (Not a Number) : bug silencieux, aucune erreur affichée
```

**TypeScript** a été créé par Microsoft en 2012 pour résoudre ce problème. C'est
du JavaScript **auquel on ajoute des types** : on indique ce que contient chaque
variable, ce qu'attend chaque fonction, et un outil vérifie tout **avant**
l'exécution.

```ts
// TypeScript : on annonce les types attendus
function total(prix: number, quantite: number): number {
  return prix * quantite;
}

total(10, 3);       // ✅ OK
total(10, "trois"); // ❌ Erreur AVANT même d'exécuter :
                    // L'argument de type 'string' n'est pas attribuable
                    // au paramètre de type 'number'.
```

> [!PHP]
> Vous connaissez sans doute PHP. Depuis PHP 7, on peut écrire
> `function total(int $prix, int $quantite): int`. Mais PHP vérifie ces types
> **pendant l'exécution** : l'erreur survient quand la ligne est atteinte.
> TypeScript, lui, vérifie **avant** l'exécution, sur tout le code d'un coup,
> même les lignes qui ne s'exécutent presque jamais.

Aujourd'hui, TypeScript est utilisé par la grande majorité des projets web
professionnels (React, Angular, Vue, Node.js…). Le savoir, c'est savoir lire et
écrire le code de la plupart des entreprises.

## Comment ça marche : `tsc`, le compilateur

Un navigateur **ne comprend pas** TypeScript. Il faut donc une étape de
traduction, appelée **compilation** (ou « transpilation ») :

```text
  votre-code.ts  ──►  tsc  ──►  votre-code.js  ──►  navigateur / Node.js
  (avec types)      (vérifie      (types effacés)
                     + traduit)
```

`tsc` (*TypeScript Compiler*) fait deux choses :

1. **Il vérifie les types** et affiche les erreurs trouvées.
2. **Il produit du JavaScript** en **effaçant** simplement les annotations de types.

```ts
// Fichier bonjour.ts
const prenom: string = "Ada";
console.log(`Bonjour ${prenom} !`);
```

```js
// Fichier bonjour.js produit par tsc : le « : string » a disparu
const prenom = "Ada";
console.log(`Bonjour ${prenom} !`);
```

Quelques notions JavaScript utilisées ci-dessus :

- `const` déclare une variable qu'on ne réassignera pas ; `let` une variable qui
  pourra changer. (L'ancien mot-clé `var` est à éviter.)
- `console.log(...)` affiche une valeur dans la console : c'est le `echo` /
  `var_dump` du JavaScript. Ici, il s'affiche dans le panneau « Console ».
- Les guillemets inversés `` `...` `` créent un texte où `${...}` insère une
  valeur, comme `"Bonjour $prenom"` en PHP.

> [!NOTE]
> Les types n'existent **qu'au moment de la compilation**. Une fois le
> JavaScript produit, il n'en reste aucune trace : TypeScript ne ralentit donc
> jamais votre programme.

Sur un vrai projet, on installe TypeScript avec Node.js puis on lance `tsc` :

```bash
npm install --save-dev typescript   # installe le compilateur dans le projet
npx tsc --init                      # crée un fichier tsconfig.json
npx tsc                             # compile tout le projet
```

Sur ce site, **pas besoin d'installer quoi que ce soit** : le compilateur
TypeScript tourne directement dans votre navigateur. C'est lui qui souligne vos
erreurs en rouge dans l'éditeur, pendant que vous tapez.

## `tsconfig.json` : les réglages du projet

Le fichier `tsconfig.json`, à la racine d'un projet, indique à `tsc` **quoi**
compiler et **comment**. Un exemple minimal et commenté :

```json
{
  "compilerOptions": {
    "target": "ES2022",      // version de JavaScript à produire
    "strict": true,          // active toutes les vérifications strictes
    "outDir": "dist",        // dossier où écrire les fichiers .js
    "rootDir": "src"         // dossier où se trouvent les fichiers .ts
  },
  "include": ["src"]         // fichiers à compiler
}
```

Vous n'avez pas à retenir toutes les options (il y en a plus de cent). Retenez
surtout la plus importante : `strict`.

## Le mode `strict`

Par défaut, TypeScript est **tolérant** pour faciliter la migration d'anciens
projets JavaScript. Avec `"strict": true`, il devient exigeant et attrape
beaucoup plus de bugs. Exemple typique : une valeur qui peut être **absente**.

```ts
// Rechercher un utilisateur peut échouer : le résultat est string OU undefined
const users: string[] = ["Ada", "Linus"];
const found = users.find((name) => name.startsWith("Z")); // aucun nom en Z !

console.log(found.toUpperCase());
// ❌ En mode strict : « 'found' est peut-être 'undefined' ».
// Sans le mode strict : aucune erreur… et le programme plante à l'exécution.
```

> [!ASTUCE]
> Activez **toujours** `"strict": true` sur un nouveau projet. Tous les exemples
> et exercices de ce site sont compilés en mode strict, comme en entreprise.

## Pièges courants

> [!PIEGE]
> **« Ça compile, donc ça marche. »** Non : TypeScript vérifie la *forme* des
> données (un nombre est bien un nombre), pas la *logique* (additionner au lieu
> de multiplier). Les tests restent indispensables : c'est pour ça que les
> exercices ont des tests automatiques.

> [!PIEGE]
> **Faire taire les erreurs au lieu de les corriger.** Le type `any` (« n'importe
> quoi ») ou le commentaire `// @ts-ignore` désactivent la vérification. Ils
> existent, nous les étudierons, mais une erreur TypeScript est presque toujours
> un vrai bug à corriger. Dans les exercices, ils sont souvent interdits.

## Mini-résumé

> [!RESUME]
> - TypeScript = JavaScript + des **types**, vérifiés **avant** l'exécution.
> - `tsc` vérifie les types, puis produit du JavaScript en **effaçant** les types.
> - `tsconfig.json` contient les réglages du compilateur pour tout le projet.
> - `"strict": true` active les vérifications importantes : on l'utilise toujours.
> - Une erreur TypeScript se **corrige**, on ne la fait pas taire.
