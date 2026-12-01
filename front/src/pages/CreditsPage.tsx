/** Crédits et licences des bibliothèques, polices et données utilisées. */
const CREDITS: { name: string; use: string; license: string; url: string }[] = [
  {
    name: 'KanjiVG (© Ulrich Apel)',
    use: "Ordre et sens des traits des kanas : animations et vérification des tracés (données converties en points, même licence)",
    license: 'CC BY-SA 3.0',
    url: 'https://kanjivg.tagaini.net',
  },
  { name: 'Noto Sans JP', use: 'Police des caractères japonais (fichiers découpés issus de @fontsource/noto-sans-jp)', license: 'SIL Open Font License 1.1', url: '/fonts/noto-sans-jp/OFL.txt' },
  { name: 'Monaco Editor', use: "Éditeur de code (le moteur de VS Code)", license: 'MIT', url: 'https://github.com/microsoft/monaco-editor' },
  { name: 'TypeScript', use: 'Compilateur exécuté dans le navigateur', license: 'Apache 2.0', url: 'https://github.com/microsoft/TypeScript' },
  { name: 'sql.js', use: 'Moteur SQL (SQLite compilé en WebAssembly) des exercices SQL, exécuté dans le navigateur', license: 'MIT', url: 'https://github.com/sql-js/sql.js' },
  { name: 'SQLite', use: 'Base de données embarquée par sql.js', license: 'Domaine public', url: 'https://sqlite.org/copyright.html' },
  { name: 'React, React Router', use: 'Interface du site', license: 'MIT', url: 'https://react.dev' },
  { name: 'marked', use: 'Conversion des cours Markdown en HTML (au build)', license: 'MIT', url: 'https://github.com/markedjs/marked' },
  { name: 'highlight.js', use: 'Coloration du code dans les cours (au build)', license: 'BSD 3-Clause', url: 'https://highlightjs.org' },
];

export function CreditsPage() {
  return (
    <div className="page page-narrow prose">
      <h1>Crédits et licences</h1>
      <p>Ce site s'appuie sur ces logiciels et ressources libres. Merci à leurs auteurs.</p>
      <table>
        <thead>
          <tr>
            <th>Ressource</th>
            <th>Utilisation</th>
            <th>Licence</th>
          </tr>
        </thead>
        <tbody>
          {CREDITS.map((c) => (
            <tr key={c.name}>
              <td>
                <a href={c.url}>{c.name}</a>
              </td>
              <td>{c.use}</td>
              <td>{c.license}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Les cours, exercices et moyens mnémotechniques sont écrits pour ce site. Le fichier des tracés
        (content/langues/japonais/data/traits.json) est dérivé de KanjiVG et distribué sous la même licence CC BY-SA 3.0.
      </p>
    </div>
  );
}
