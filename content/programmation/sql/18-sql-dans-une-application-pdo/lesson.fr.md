---
number: 18
title: "SQL dans une application : PDO et injections SQL"
chapter: "Sécuriser la base"
description: "Interroger MySQL depuis PHP avec PDO, requêtes préparées, injections SQL (comment elles marchent, comment s'en protéger), et organisation du code d'accès aux données."
concepts: [sql.pdo, sql.requete-preparee, sql.injection, sql.dao]
requires: [17-utilisateurs-et-droits]
estimatedMinutes: 50
---

## Le SQL côté développeur

En option SLAM, vous écrirez surtout du SQL **dans une application** : le site
reçoit une demande, construit une requête, l'envoie au SGBD et affiche le
résultat. En PHP, l'outil standard est **PDO** (*PHP Data Objects*), qui
fonctionne avec MySQL, PostgreSQL, SQLite…

## Se connecter

```php
<?php
$pdo = new PDO(
    'mysql:host=localhost;dbname=technova;charset=utf8mb4',  // DSN
    'app_technova',                                           // compte dédié (leçon 17)
    $motDePasse,                                              // lu dans un fichier de config, hors du dépôt Git
    [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,  // une erreur SQL lève une exception
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,        // lignes en tableaux associatifs
    ]
);
```

- `charset=utf8mb4` : pour tous les caractères (accents, emojis…).
- `ERRMODE_EXCEPTION` : sans lui, une requête fausse échoue **en silence**.

## Une requête sans paramètre : query

```php
$categories = $pdo->query('SELECT id, libelle FROM categorie ORDER BY libelle')->fetchAll();
foreach ($categories as $c) {
    echo $c['libelle'];
}
```

## L'injection SQL : la faille n° 1

Imaginons une page de connexion qui **construit la requête en collant** les
saisies de l'utilisateur :

```php
// ❌ NE JAMAIS FAIRE ÇA
$sql = "SELECT * FROM client WHERE email = '" . $_POST['email'] . "'
        AND mot_de_passe = '" . $_POST['mdp'] . "'";
$client = $pdo->query($sql)->fetch();
```

Un attaquant saisit comme e-mail : `' OR 1=1 -- `. La requête devient :

```sql
SELECT * FROM client WHERE email = '' OR 1=1 -- ' AND mot_de_passe = '…'
```

Le `--` transforme la fin en commentaire, et `OR 1=1` est toujours vrai :
l'attaquant est connecté **sans mot de passe**, sur le premier compte (souvent
l'administrateur). Avec d'autres saisies, il peut lire toute la base
(`UNION SELECT …`), modifier des données, voire supprimer des tables si le
compte en a le droit.

> [!PIEGE]
> Le problème n'est pas l'apostrophe : c'est de **mélanger du code (la
> requête) et des données (la saisie)** dans une même chaîne. Échapper « à la
> main » (`addslashes`, remplacer les `'`) est fragile et oublie toujours un
> cas.

## La solution : les requêtes préparées

Une **requête préparée** envoie au SGBD la requête **avec des emplacements**
(`?` ou `:nom`), puis **séparément** les valeurs. Le SGBD ne les interprète
jamais comme du SQL : `' OR 1=1 --` est cherché comme un e-mail… qui n'existe
pas.

```php
// ✅ Paramètres nommés
$stmt = $pdo->prepare('SELECT id, nom, mot_de_passe FROM client WHERE email = :email');
$stmt->execute(['email' => $_POST['email']]);
$client = $stmt->fetch();                          // une ligne, ou false

if ($client && password_verify($_POST['mdp'], $client['mot_de_passe'])) {
    // connecté
}
```

```php
// ✅ Paramètres positionnels
$stmt = $pdo->prepare('INSERT INTO commande (date_commande, id_client) VALUES (?, ?)');
$stmt->execute([date('Y-m-d'), $idClient]);
$idCommande = (int) $pdo->lastInsertId();
```

| Méthode | Rôle |
|---|---|
| `prepare($sql)` | prépare la requête avec ses emplacements |
| `execute($valeurs)` | l'exécute avec les valeurs |
| `fetch()` | la ligne suivante (ou `false`) |
| `fetchAll()` | toutes les lignes, dans un tableau |
| `fetchColumn()` | la première colonne de la ligne suivante (un `COUNT(*)`…) |
| `rowCount()` | le nombre de lignes modifiées par un `UPDATE` / `DELETE` |
| `lastInsertId()` | l'`id` généré par le dernier `INSERT` |

> [!NOTE]
> **Toute** valeur qui vient de l'extérieur (formulaire, URL, cookie, fichier
> importé, API… et même la base elle-même) passe par un paramètre de requête
> préparée. Sans exception.

### Les cas particuliers

- **LIKE** : le joker fait partie de la **valeur** :
  `prepare('… WHERE nom LIKE :motif')` puis `execute(['motif' => '%' . $recherche . '%'])`.
- **IN (…)** : on génère autant de `?` que de valeurs :
  `$marqueurs = implode(',', array_fill(0, count($ids), '?'));`
- **Noms de tables, de colonnes, ASC / DESC** ne peuvent **pas** être des
  paramètres. On les choisit dans une **liste blanche** :

```php
$colonnes = ['nom', 'prix', 'stock'];
$tri = in_array($_GET['tri'] ?? '', $colonnes, true) ? $_GET['tri'] : 'nom';
$ordre = ($_GET['ordre'] ?? '') === 'desc' ? 'DESC' : 'ASC';
$produits = $pdo->query("SELECT nom, prix FROM produit ORDER BY $tri $ordre")->fetchAll();
```

## La défense en profondeur

Les requêtes préparées bloquent l'injection ; d'autres couches limitent les
dégâts si une faille subsiste ailleurs :

- **compte SQL dédié** avec le **moindre privilège** (leçon 17) ;
- **ne jamais afficher** les messages d'erreur SQL à l'utilisateur (ils
  renseignent l'attaquant) : les journaliser, afficher un message générique ;
- **valider** les saisies (type, longueur, format) avant même la requête ;
- **échapper à l'affichage** (`htmlspecialchars`) contre le XSS : une donnée
  sûre pour SQL ne l'est pas forcément pour HTML ;
- mots de passe **hachés** (`password_hash`), jamais comparés en SQL.

## Organiser le code : une classe d'accès aux données

Dans une application MVC, les requêtes SQL ne sont pas dispersées dans les
pages : elles sont regroupées dans des classes d'**accès aux données** (DAO,
ou *repository*), une par table ou par entité.

```php
final class ProduitRepository
{
    public function __construct(private PDO $pdo) {}

    /** @return array<int, array{id:int, nom:string, prix:string}> */
    public function parCategorie(int $idCategorie): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT id, nom, prix FROM produit WHERE id_categorie = :cat AND stock > 0 ORDER BY nom'
        );
        $stmt->execute(['cat' => $idCategorie]);
        return $stmt->fetchAll();
    }

    public function diminuerStock(int $idProduit, int $quantite): bool
    {
        $stmt = $this->pdo->prepare('UPDATE produit SET stock = stock - ? WHERE id = ? AND stock >= ?');
        $stmt->execute([$quantite, $idProduit, $quantite]);
        return $stmt->rowCount() === 1;     // false si stock insuffisant
    }
}
```

> [!JS]
> Côté Node.js, le principe est identique : `mysql2` ou `pg` acceptent des
> requêtes paramétrées (`db.execute('… WHERE id = ?', [id])`), et les ORM
> (Prisma, Doctrine en PHP, Eloquent dans Laravel) génèrent des requêtes
> préparées pour vous.

> [!BTS]
> Questions types : repérer la faille dans un extrait de code PHP qui
> concatène une saisie, expliquer comment l'exploiter (`' OR 1=1 --`), et
> réécrire le code avec `prepare` / `execute`. Mentionnez aussi le compte
> applicatif à droits limités : c'est la réponse « défense en profondeur »
> attendue.

> [!RESUME]
> - PDO : `new PDO(dsn, user, mdp, [ERRMODE_EXCEPTION…])`.
> - **Jamais** de saisie concaténée dans une requête : `prepare` + `execute`
>   avec des paramètres `?` ou `:nom`.
> - Noms de colonnes / tri : liste blanche.
> - Défense en profondeur : moindre privilège, erreurs masquées, validation,
>   `htmlspecialchars`, `password_hash`.
