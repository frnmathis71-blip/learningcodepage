import{a as e,h as t,l as n,p as r,u as i}from"./index-BWOnRP7J.js";import{i as a,n as o,o as s,r as c,t as l}from"./registry-DkwMSst-.js";var u=t(r(),1),d=e(),f=`// Bac à sable : testez ce que vous voulez !
type Task = { title: string; done: boolean };

const tasks: Task[] = [
  { title: "Installer Node.js", done: true },
  { title: "Apprendre TypeScript", done: false },
];

for (const task of tasks) {
  console.log(\`\${task.done ? "✅" : "⬜"} \${task.title}\`);
}
`;function p(){let[e,t]=(0,u.useState)(()=>n.getSandboxCode()??f),[r,p]=(0,u.useState)(null),[m,h]=(0,u.useState)(!1);(0,u.useEffect)(()=>{document.title=`${i(`sandbox.title`)} · ${i(`app.name`)}`,l(`typescript`).then(e=>e.load())},[]),o(e,n.setSandboxCode);let g=async()=>{h(!0);try{let t=await l(`typescript`),n=await t.compile([{name:t.mainFile,content:e}]),r=await t.run(n,{timeoutMs:5e3});p({compile:n,run:r})}finally{h(!1)}};return(0,d.jsxs)(`div`,{className:`sandbox-layout`,children:[(0,d.jsxs)(`div`,{className:`sandbox-head`,children:[(0,d.jsx)(`h1`,{children:i(`sandbox.title`)}),(0,d.jsx)(`p`,{className:`muted`,children:i(`sandbox.intro`)}),(0,d.jsx)(`div`,{className:`toolbar`,children:(0,d.jsxs)(`button`,{type:`button`,className:`button button-primary`,onClick:g,disabled:m,title:`Ctrl + Entrée`,children:[`▶ `,i(`exercise.run`)]})})]}),(0,d.jsx)(s,{path:`sandbox`,value:e,language:`typescript`,onChange:t,onRun:g,ariaLabel:`Bac à sable TypeScript`}),(0,d.jsxs)(`div`,{className:`output`,"aria-live":`polite`,children:[m&&(0,d.jsx)(`p`,{className:`muted`,children:i(`exercise.working`)}),r&&(0,d.jsx)(a,{diagnostics:r.compile.diagnostics,mainFile:`main.ts`}),(0,d.jsx)(c,{run:r?.run})]})]})}export{p as default};