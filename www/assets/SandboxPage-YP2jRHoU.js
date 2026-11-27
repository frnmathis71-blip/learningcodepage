import{d as e,g as t,i as n,m as r,o as i,u as a}from"./index-CwE9c482.js";import{i as o,n as s,o as c,r as l,t as u}from"./registry-C7ez_MJh.js";var d=t(r(),1),f=i(),p={javascript:`// Bac à sable JavaScript : testez ce que vous voulez !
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
`};function m(){let t=n(),[r,i]=(0,d.useState)(()=>a.getSandboxLanguage()??t[0]?.meta.id??`javascript`),m=t.find(e=>e.meta.id===r)??t[0],[h,g]=(0,d.useState)(()=>a.getSandboxCode(r)??p[r]??``),[_,v]=(0,d.useState)(null),[y,b]=(0,d.useState)(!1),x=`main.${m.meta.fileExtension}`;(0,d.useEffect)(()=>{document.title=`${e(`sandbox.title`)} · ${e(`app.name`)}`},[]),(0,d.useEffect)(()=>{u(m.meta.runner).then(e=>e.load())},[m.meta.runner]),s(h,e=>a.setSandboxCode(r,e));let S=e=>{a.setSandboxCode(r,h),a.setSandboxLanguage(e),i(e),g(a.getSandboxCode(e)??p[e]??``),v(null)},C=async()=>{b(!0);try{let e=await u(m.meta.runner),t=await e.compile([{name:e.mainFile,content:h}]),n=await e.run(t,{timeoutMs:5e3});v({compile:t,run:n})}finally{b(!1)}};return(0,f.jsxs)(`div`,{className:`sandbox-layout`,children:[(0,f.jsxs)(`div`,{className:`sandbox-head`,children:[(0,f.jsx)(`h1`,{children:e(`sandbox.title`)}),(0,f.jsx)(`p`,{className:`muted`,children:e(`sandbox.intro`)}),(0,f.jsxs)(`div`,{className:`toolbar`,children:[(0,f.jsxs)(`label`,{children:[e(`sandbox.language`),` `,(0,f.jsx)(`select`,{value:r,onChange:e=>S(e.target.value),children:t.map(e=>(0,f.jsx)(`option`,{value:e.meta.id,children:e.meta.title},e.meta.id))})]}),(0,f.jsxs)(`button`,{type:`button`,className:`button button-primary`,onClick:C,disabled:y,title:`Ctrl + Entrée`,children:[`▶ `,e(`exercise.run`)]})]})]}),(0,f.jsx)(c,{path:`sandbox/${r}`,value:h,language:m.meta.editorLanguage,fileName:x,onChange:g,onRun:C,ariaLabel:`Bac à sable ${m.meta.title}`},r),(0,f.jsxs)(`div`,{className:`output`,"aria-live":`polite`,children:[y&&(0,f.jsx)(`p`,{className:`muted`,children:e(`exercise.working`)}),_&&(0,f.jsx)(o,{diagnostics:_.compile.diagnostics,mainFile:x}),(0,f.jsx)(l,{run:_?.run})]})]})}export{m as default};