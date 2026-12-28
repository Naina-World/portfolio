"use client";
import { useCallback, useEffect, useState } from "react";
import type { ItemT } from "@/lib/types";

const tabs = ["dashboard", "profile", "project", "skill", "experience", "education", "messages", "resume"];
type Field = "title" | "subtitle" | "description" | "tags" | "github" | "demo" | "order";
const fields: Record<string, Partial<Record<Field, string>>> = {
  profile: { title: "Role", description: "Summary" },
  project: { title: "Project name", subtitle: "Tagline", description: "Description", tags: "Technologies (comma separated)", github: "GitHub link", demo: "Live demo link", order: "Order" },
  skill: { title: "Category", tags: "Skills (comma separated)", order: "Order" },
  experience: { title: "Job title", subtitle: "Company", description: "Duration and work", order: "Order" },
  education: { title: "Degree or class", subtitle: "College or school", description: "Year and marks", order: "Order" },
};
type Msg = { _id: string; name: string; email: string; message: string };

export default function Admin({ loggedIn }: { loggedIn: boolean }) {
  const [tab, setTab] = useState("dashboard");
  const [items, setItems] = useState<ItemT[]>([]);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [edit, setEdit] = useState<Partial<ItemT>>({});
  const [note, setNote] = useState("");

  const load = useCallback(async () => {
    const [a, b] = await Promise.all([fetch("/api/items"), fetch("/api/messages")]);
    if (a.ok) setItems(await a.json());
    if (b.ok) setMessages(await b.json());
  }, []);
  useEffect(() => { if (loggedIn) load(); }, [loggedIn, load]);

  async function call(url: string, method: string, body?: BodyInit) {
    const res = await fetch(url, { method, body });
    setNote(res.ok ? "Done" : (await res.json().catch(() => ({}))).error ?? "Something went wrong. Try again.");
    if (res.ok) await load();
    return res.ok;
  }
  const data = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); return new FormData(e.currentTarget); };

  if (!loggedIn) return (
    <form className="mx-auto mt-24 max-w-sm space-y-4 p-5" onSubmit={async (e) => { if (await call("/api/auth", "POST", JSON.stringify(Object.fromEntries(data(e))))) location.reload(); }}>
      <h1 className="text-2xl font-bold">Admin login</h1>
      <input className="field" name="email" type="email" placeholder="Email" required />
      <input className="field" name="password" type="password" placeholder="Password" required />
      <button className="btn">Log in</button>
      <p role="status">{note}</p>
    </form>
  );

  return (
    <div className="min-h-screen md:grid md:grid-cols-[15rem_1fr]">
      <aside className="flex flex-wrap gap-2 bg-card p-5 capitalize md:flex-col md:flex-nowrap">
        <p className="w-full text-xl font-bold text-accent">Admin panel</p>
        {tabs.map((t) => <button key={t} className={`rounded-lg px-4 py-2 text-left capitalize ${t === tab ? "bg-accent font-semibold text-slate-950" : "hover:bg-white/10"}`} onClick={() => { setTab(t); setEdit({}); setNote(""); }}>{t}</button>)}
        <a className="px-4 py-2 md:mt-auto" href="/">View site</a>
        <button className="px-4 py-2 text-left text-red-400" onClick={async () => { if (await call("/api/auth", "DELETE")) location.reload(); }}>Log out</button>
      </aside>
      <main className="w-full max-w-4xl space-y-6 p-5 md:p-10">
      <h1 className="text-3xl font-bold capitalize">{tab}</h1>
      <p role="status">{note}</p>

      {tab === "dashboard" ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {tabs.filter((t) => !["dashboard", "profile", "resume"].includes(t)).map((t) => (
            <button key={t} className="rounded-2xl border border-white/10 bg-card p-6 text-left capitalize hover:border-accent" onClick={() => setTab(t)}>
              <span className="block text-5xl font-extrabold text-accent">{t === "messages" ? messages.length : items.filter((i) => i.type === t).length}</span>
              {t}
            </button>
          ))}
        </div>
      ) : tab === "messages" ? messages.map((m) => (
        <div key={m._id} className="rounded-md bg-card p-4">
          <b>{m.name}</b> ({m.email})
          <p className="whitespace-pre-wrap break-words">{m.message}</p>
          <button className="text-red-400" onClick={() => confirm("Delete this message?") && call(`/api/messages/${m._id}`, "DELETE")}>Delete</button>
        </div>
      )) : tab === "resume" ? (
        <form className="space-y-4" onSubmit={(e) => call("/api/resume", "POST", data(e))}>
          <input type="file" name="file" accept="application/pdf" required />
          <button className="btn">Upload resume</button>
        </form>
      ) : (
        <>
          <form key={tab + (edit._id ?? items.length)} className="space-y-3" onSubmit={async (e) => {
            const form = data(e);
            const f = Object.fromEntries(form) as Record<string, string>;
            const file = form.get("file");
            let image = edit.image ?? "";
            if (file instanceof File && file.size) {
              const upload = new FormData();
              upload.append("file", file);
              setNote("Uploading image...");
              const res = await fetch("/api/upload", { method: "POST", body: upload });
              const out = await res.json().catch(() => ({}));
              if (!res.ok) return setNote(out.error ?? "Image upload failed");
              image = out.url;
            }
            const body = { ...f, image, type: tab, order: Number(f.order ?? edit.order ?? 0), tags: (f.tags ?? "").split(",").map((t) => t.trim()).filter(Boolean) };
            if (await call(`/api/items/${edit._id ?? ""}`, edit._id ? "PUT" : "POST", JSON.stringify(body))) setEdit({});
          }}>
            {(tab === "project" || tab === "profile") && (
              <label className="block">{tab === "profile" ? "Profile photo" : "Project screenshot"} (JPG, PNG or WebP, under 2 MB)
                <input className="field" type="file" name="file" accept="image/jpeg,image/png,image/webp" />
                {edit.image && <img src={edit.image} alt="Current image" className="mt-2 h-28 rounded-lg" />}
              </label>
            )}
            {(Object.entries(fields[tab] ?? {}) as [Field, string][]).map(([k, label]) => (
              <label key={k} className="block">{label}
                <input className="field" name={k} required={k === "title"} defaultValue={String(edit[k] ?? "")} />
              </label>
            ))}
            <button className="btn">{edit._id ? "Save changes" : "Add"}</button>
            {edit._id && <button type="button" className="ml-4" onClick={() => setEdit({})}>Cancel</button>}
          </form>
          {items.filter((i) => i.type === tab).map((i) => (
            <div key={i._id} className="flex gap-4 rounded-md bg-card p-4">
              <span className="mr-auto">{i.title}</span>
              <button onClick={() => setEdit(i)}>Edit</button>
              <button className="text-red-400" onClick={() => confirm(`Delete ${i.title}?`) && call(`/api/items/${i._id}`, "DELETE")}>Delete</button>
            </div>
          ))}
        </>
      )}
      </main>
    </div>
  );
}
