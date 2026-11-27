---
number: 10
title: "Chaînes de caractères et expressions régulières"
chapter: "Programmation orientée objet et robustesse"
description: "Découper, chercher, remplacer du texte, et premiers pas avec les expressions régulières."
concepts: [js.string-methods, js.split-join, js.slice, js.replace, js.regex-basics, js.normalize]
requires: [09-erreurs]
estimatedMinutes: 40
---

## Pourquoi c'est important

Une grande partie du travail d'un développeur web consiste à **manipuler du
texte** : nettoyer une saisie, créer une URL à partir d'un titre, repérer des
mots-clés, vérifier un format d'e-mail ou de durée. JavaScript fournit des
méthodes très pratiques, et un outil puissant : les **expressions
régulières**.

## Les méthodes essentielles

Une chaîne est **immuable** : aucune méthode ne la modifie, elles renvoient
toutes une **nouvelle** chaîne.

```js
const s = "  Réviser JavaScript  ";

s.trim();                    // "Réviser JavaScript"     enlève les espaces aux extrémités
s.trim().toLowerCase();      // "réviser javascript"
s.includes("Java");          // true
s.trim().startsWith("Rév");  // true
s.trim().length;             // 18

"TaskFlow".slice(0, 4);      // "Task"   de l'indice 0 (inclus) à 4 (exclu)
"TaskFlow".slice(-4);        // "Flow"   indice négatif = depuis la fin
"lire,coder,courir".split(",");      // [ "lire", "coder", "courir" ]
["lire", "coder"].join(" + ");       // "lire + coder"
"a-b-c".replaceAll("-", " ");        // "a b c"
"5".padStart(3, "0");                // "005"
"ab".repeat(3);                      // "ababab"
```

> [!PHP]
> | PHP | JavaScript |
> |---|---|
> | `strlen($s)` | `s.length` |
> | `strtolower($s)`, `trim($s)` | `s.toLowerCase()`, `s.trim()` |
> | `str_contains($s, "x")` | `s.includes("x")` |
> | `substr($s, 0, 4)` | `s.slice(0, 4)` |
> | `explode(",", $s)` / `implode(",", $t)` | `s.split(",")` / `t.join(",")` |
> | `str_replace("-", " ", $s)` | `s.replaceAll("-", " ")` |
> | `preg_match('/\d+/', $s)` | `/\d+/.test(s)` |

> [!PIEGE]
> `replace("-", " ")` ne remplace que la **première** occurrence. Pour toutes :
> `replaceAll`, ou une expression régulière avec le drapeau `g`.

## Les expressions régulières

Une **expression régulière** (regex) décrit un **motif** de texte. Elle
s'écrit entre deux barres obliques : `/motif/drapeaux`.

| Motif | Signification | Exemple |
|---|---|---|
| `\d` | un chiffre | `/\d/` trouve « 7 » dans « P7 » |
| `\w` | une lettre (sans accent), un chiffre ou `_` | |
| `\s` | un espace (ou tabulation, retour à la ligne) | |
| `+` | une fois ou plus | `/\d+/` : « 2026 » |
| `*` | zéro fois ou plus | |
| `?` | facultatif | `/https?/` : « http » ou « https » |
| `^` et `$` | début et fin du texte | `/^\d+$/` : uniquement des chiffres |
| `[a-z]` | un caractère de la liste | `/[aeiou]/` : une voyelle |
| `( … )` | un **groupe**, qu'on peut récupérer | |

Drapeaux : `g` (toutes les occurrences), `i` (ignorer majuscules/minuscules).

```js
/^\d{4}-\d{2}-\d{2}$/.test("2026-12-24");     // true : format AAAA-MM-JJ
"Tâche #travail #urgent".match(/#\w+/g);      // [ "#travail", "#urgent" ]
"  trop   d'espaces ".replace(/\s+/g, " ");   // " trop d'espaces "

// Groupes : récupérer des morceaux
const m = "1h30".match(/^(\d+)h(\d+)$/);
console.log(m[1], m[2]);   // "1" "30"   (m[0] est le texte entier)
```

> [!ASTUCE]
> Une regex illisible est une regex dangereuse. Gardez-les **courtes**,
> commentez ce qu'elles reconnaissent, et testez-les sur plusieurs exemples
> (c'est ce que font les tests de l'exercice).

## Enlever les accents

Pour fabriquer une adresse web (un *slug*) à partir d'un titre, il faut
retirer les accents. Une astuce classique : `normalize("NFD")` sépare chaque
lettre de son accent, puis une regex supprime les accents.

```js
"Réviser".normalize("NFD").replace(/[̀-ͯ]/g, "");   // "Reviser"
```

## Mini-résumé

> [!RESUME]
> - Les chaînes sont immuables : `trim`, `slice`, `replaceAll`… renvoient une nouvelle chaîne.
> - `split` ↔ `join` passent de la chaîne au tableau et inversement.
> - Regex : `/motif/g` ; `test` (vrai/faux), `match` (trouver), `replace` (remplacer).
> - `\d` chiffre, `\w` lettre, `\s` espace, `+` « un ou plus », `( )` groupe à récupérer.
