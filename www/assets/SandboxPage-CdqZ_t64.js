import{f as e,i as t,l as n,m as r,n as i,u as a}from"./index-id8_gOTY.js";import{i as o,n as s,o as c,r as l,t as u}from"./registry-dGzm3qsh.js";var d=r(e(),1),f=t(),p={javascript:`// Bac à sable JavaScript : testez ce que vous voulez !
const tasks = [
  { title: "Installer Node.js", done: true },
  { title: "Apprendre JavaScript", done: false },
];

for (const task of tasks) {
  console.log(\`\${task.done ? "✅" : "⬜"} \${task.title}\`);
}
`,typescript:`// Bac à sable TypeScript : testez ce que vous voulez !
type Task = { title: string; done: boolean };

const tasks: Task[] = [
  { title: "Installer Node.js", done: true },
  { title: "Apprendre TypeScript", done: false },
];

for (const task of tasks) {
  console.log(\`\${task.done ? "✅" : "⬜"} \${task.title}\`);
}
`,sql:`-- Bac à sable SQL : une base vide, rien que pour vous !
CREATE TABLE tache (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titre VARCHAR(100) NOT NULL,
  terminee BOOLEAN DEFAULT FALSE
);

INSERT INTO tache (titre, terminee) VALUES
  ('Installer MySQL', TRUE),
  ('Apprendre SQL', FALSE);

SELECT id, titre, terminee FROM tache ORDER BY titre;
`};function m(){let e=i().flatMap(e=>e.meta.kind===`code`?[{title:e.meta.title,...e.meta.code}]:[]),[t,r]=(0,d.useState)(()=>n.getSandboxLanguage()??e[0]?.runner??`javascript`),m=e.find(e=>e.runner===t)??e[0],[h,g]=(0,d.useState)(()=>n.getSandboxCode(t)??p[t]??``),[_,v]=(0,d.useState)(null),[y,b]=(0,d.useState)(!1),x=`main.${m.fileExtension}`;(0,d.useEffect)(()=>{document.title=`${a(`sandbox.title`)} · ${a(`app.name`)}`},[]),(0,d.useEffect)(()=>{u(m.runner).then(e=>e.load())},[m.runner]),s(h,e=>n.setSandboxCode(t,e));let S=e=>{n.setSandboxCode(t,h),n.setSandboxLanguage(e),r(e),g(n.getSandboxCode(e)??p[e]??``),v(null)},C=async()=>{b(!0);try{let e=await u(m.runner),t=await e.compile([{name:e.mainFile,content:h}]),n=await e.run(t,{timeoutMs:5e3});v({compile:t,run:n})}finally{b(!1)}};return(0,f.jsxs)(`div`,{className:`sandbox-layout`,children:[(0,f.jsxs)(`div`,{className:`sandbox-head`,children:[(0,f.jsx)(`h1`,{children:a(`sandbox.title`)}),(0,f.jsx)(`p`,{className:`muted`,children:a(`sandbox.intro`)}),(0,f.jsxs)(`div`,{className:`toolbar`,children:[(0,f.jsxs)(`label`,{children:[a(`sandbox.language`),` `,(0,f.jsx)(`select`,{value:t,onChange:e=>S(e.target.value),children:e.map(e=>(0,f.jsx)(`option`,{value:e.runner,children:e.title},e.runner))})]}),(0,f.jsxs)(`button`,{type:`button`,className:`button button-primary`,onClick:C,disabled:y,title:`Ctrl + Entrée`,children:[`▶ `,a(`exercise.run`)]})]})]}),(0,f.jsx)(c,{path:`sandbox/${t}`,value:h,language:m.editorLanguage,fileName:x,onChange:g,onRun:C,ariaLabel:`Bac à sable ${m.title}`},t),(0,f.jsxs)(`div`,{className:`output`,"aria-live":`polite`,children:[y&&(0,f.jsx)(`p`,{className:`muted`,children:a(`exercise.working`)}),_&&(0,f.jsx)(o,{diagnostics:_.compile.diagnostics,mainFile:x}),(0,f.jsx)(l,{run:_?.run})]})]})}export{m as default};