"use client"; import { useState } from "react"; import { Plus, Trash2, Link2 } from "lucide-react";
type P={id:string;name:string;description:string;created_at:string};type D={id:string;name:string};type L={database_id:string;project_id:string};
export function ProjectsManager({projects:initial,databases,links:initialLinks}:{projects:P[];databases:D[];links:L[]}){const [projects,setProjects]=useState(initial);const [links,setLinks]=useState(initialLinks);const [name,setName]=useState("");const [description,setDescription]=useState("");const [error,setError]=useState("");
const [busy,setBusy]=useState(false);
async function request(url:string,method:string,body?:object) {
  const response=await fetch(url,{method,headers:{"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined});
  const data=await response.json();
  if(!response.ok) throw new Error(data.error||"Request failed.");
  return data;
}
async function perform(action:()=>Promise<void>) {
  setBusy(true);setError("");
  try { await action(); } catch(e) { setError(e instanceof Error?e.message:"Request failed."); }
  finally { setBusy(false); }
}
async function create(e:React.FormEvent) {
  e.preventDefault();
  await perform(async()=>{
    const d=await request("/api/projects","POST",{name,description});
    setProjects(current=>[d.project,...current]);setName("");setDescription("");
  });
}
async function toggle(projectId:string,databaseId:string,checked:boolean) {
  await perform(async()=>{
    await request(`/api/projects/${projectId}/databases`,checked?"POST":"DELETE",{databaseId});
    setLinks(current=>checked?[...current,{project_id:projectId,database_id:databaseId}]:current.filter(x=>!(x.project_id===projectId&&x.database_id===databaseId)));
  });
}
async function remove(id:string) {
  if(!confirm("Delete this project group? Databases will not be deleted."))return;
  await perform(async()=>{
    await request(`/api/projects/${id}`,"DELETE");
    setProjects(current=>current.filter(p=>p.id!==id));
    setLinks(current=>current.filter(l=>l.project_id!==id));
  });
}
return <div className="grid gap-5 lg:grid-cols-[340px_1fr]"><form onSubmit={create} className="panel h-fit space-y-4 p-5"><h2 className="font-semibold">Create project</h2><input aria-label="Project name" className="field" placeholder="Project name" value={name} onChange={e=>setName(e.target.value)} required minLength={2}/><textarea aria-label="Project description" className="field" placeholder="Description (optional)" value={description} onChange={e=>setDescription(e.target.value)} rows={3}/>{error&&<p role="alert" className="text-xs text-red-400">{error}</p>}<button disabled={busy} className="btn btn-primary w-full disabled:opacity-50"><Plus size={15}/>Create project</button></form><div className="space-y-4">{projects.length?projects.map(p=><section key={p.id} className="panel p-5"><div className="flex items-start justify-between"><div><h2 className="font-semibold">{p.name}</h2><p className="mt-1 text-xs muted">{p.description||"No description"}</p></div><button disabled={busy} aria-label="Delete project" className="text-red-300" onClick={()=>remove(p.id)} title="Delete project"><Trash2 size={16}/></button></div><div className="mt-4 border-t border-[#30382A] pt-4"><p className="mb-3 flex items-center gap-2 text-xs muted"><Link2 size={14}/> Associated databases</p>{databases.length?databases.map(d=><label key={d.id} className="mr-4 inline-flex items-center gap-2 py-2 text-xs"><input disabled={busy} type="checkbox" checked={links.some(x=>x.project_id===p.id&&x.database_id===d.id)} onChange={e=>toggle(p.id,d.id,e.target.checked)}/>{d.name}</label>):<p className="text-xs muted">Create a database first.</p>}</div></section>):<div className="panel p-10 text-center text-sm muted">No projects created yet.</div>}</div></div>}
