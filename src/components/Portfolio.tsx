"use client";
// Local photo fallback (the profile photo now comes from Cloudinary)
// import Image from "next/image";
import { useState } from "react";
import { motion, MotionConfig, useScroll } from "framer-motion";
// import photo from "@/assets/naina_image.png";
import { links, name } from "@/content";
import type { ItemT } from "@/lib/types";

const reveal = { initial: { opacity: 0, y: 60 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.2 }, transition: { duration: 0.6 } };
const heading = "mb-10 text-4xl font-extrabold md:text-6xl";

export default function Portfolio({ items }: { items: ItemT[] }) {
  const [status, setStatus] = useState("");
  const { scrollYProgress } = useScroll();
  const of = (t: string) => items.filter((i) => i.type === t);
  const profile = of("profile")[0];
  const tech = of("skill").flatMap((s) => s.tags);

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("Sending message...");
    try {
      const res = await fetch("/api/messages", { method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      if (!res.ok) return setStatus((await res.json()).error);
      form.reset();
      setStatus("Message sent successfully");
    } catch {
      setStatus("Could not send the message. Please try again.");
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <motion.div style={{ scaleX: scrollYProgress }} className="fixed inset-x-0 top-0 z-20 h-1 origin-left bg-accent" />
      <nav className="mx-auto flex max-w-6xl flex-wrap justify-end gap-6 px-5 py-6">
        <a href="#projects" className="hover:text-accent">Projects</a>
        <a href="#skills" className="hover:text-accent">Skills</a>
        <a href="#contact" className="hover:text-accent">Contact</a>
      </nav>

      <header className="mx-auto grid min-h-[80vh] max-w-6xl items-center gap-12 px-5 md:grid-cols-[1.4fr_1fr]">
        <div>
          <h1 aria-label={name} className="text-6xl font-extrabold leading-none md:text-8xl">
            {name.split(" ").map((word, w) => (
              <span key={w} aria-hidden className="block overflow-hidden pb-2">
                <motion.span className="block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ delay: w * 0.2, duration: 0.8, ease: "easeOut" }}>{word}</motion.span>
              </span>
            ))}
          </h1>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
            <p className="mt-4 text-2xl font-semibold text-accent">{profile?.title}</p>
            <p className="mt-4 max-w-xl leading-7 text-slate-300">{profile?.description}</p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <a className="btn" href="/api/resume">Download resume</a>
              {links.github && <a href={links.github} target="_blank" rel="noreferrer" className="hover:text-accent">GitHub</a>}
              {links.linkedin && <a href={links.linkedin} target="_blank" rel="noreferrer" className="hover:text-accent">LinkedIn</a>}
            </div>
          </motion.div>
        </div>
        <motion.div className="relative mx-auto size-72 md:size-96" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", delay: 0.3 }}>
          <motion.div className="absolute -inset-5 rounded-full border-4 border-dashed border-accent" animate={{ rotate: 360 }} transition={{ duration: 30, repeat: Infinity, ease: "linear" }} />
          <div className="size-full overflow-hidden rounded-full bg-accent">
            {profile?.image && <img src={profile.image} alt={name} className="size-full object-cover" />}
            {/* fallback: <Image src={photo} alt={name} priority className="size-full object-cover" /> */}
          </div>
        </motion.div>
      </header>

      {tech.length > 0 && (
        <div aria-hidden className="my-16 overflow-hidden bg-accent py-4 text-2xl font-bold text-slate-950">
          <div className="flex w-max animate-marquee">
            {[0, 1].map((n) => <div key={n} className="flex">{tech.map((t, i) => <span key={i} className="px-6">{t}</span>)}</div>)}
          </div>
        </div>
      )}

      <main className="mx-auto max-w-6xl space-y-32 px-5 py-16">
        <section id="projects">
          <h2 className={heading}>Projects</h2>
          <div className="space-y-8">
            {of("project").map((p) => (
              <motion.article key={p._id} {...reveal} whileHover={{ scale: 1.02 }} className="grid gap-6 rounded-3xl border border-white/10 bg-card p-8 hover:border-accent md:grid-cols-2 md:p-12">
                <div>
                  {p.image && <img src={p.image} alt={`${p.title} screenshot`} className="mb-5 aspect-video w-full rounded-xl object-cover" />}
                  <h3 className="text-3xl font-bold md:text-5xl">{p.title}</h3>
                  <p className="mt-3 text-accent">{p.subtitle}</p>
                </div>
                <div>
                  <p className="leading-7 text-slate-300">{p.description}</p>
                  <ul className="my-5 flex flex-wrap gap-2">{p.tags.map((t) => <li key={t} className="rounded-full bg-white/10 px-3 py-1 text-sm">{t}</li>)}</ul>
                  <div className="flex gap-4">
                    {p.demo && <a className="btn" href={p.demo} target="_blank" rel="noreferrer">Live demo</a>}
                    {p.github && <a className="self-center underline" href={p.github} target="_blank" rel="noreferrer">Code</a>}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </section>

        <section id="skills">
          <h2 className={heading}>Skills</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {of("skill").map((s) => (
              <motion.div key={s._id} {...reveal} className="rounded-2xl bg-card p-6">
                <h3 className="text-xl font-bold text-accent">{s.title}</h3>
                <p className="mt-3 leading-7">{s.tags.join(", ")}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {[["experience", "Experience"], ["education", "Education"]].map(([type, title]) => of(type).length > 0 && (
          <section key={type}>
            <h2 className={heading}>{title}</h2>
            <div className="border-l-4 border-accent pl-6">
              {of(type).map((i) => (
                <motion.div key={i._id} {...reveal} className="py-4">
                  <h3 className="text-xl font-bold">{i.title}</h3>
                  <p className="text-slate-300">{[i.subtitle, i.description].filter(Boolean).join(", ")}</p>
                </motion.div>
              ))}
            </div>
          </section>
        ))}

        <motion.section id="contact" {...reveal} className="grid gap-10 md:grid-cols-2">
          <div>
            <h2 className={heading}>Let’s work together</h2>
            <a className="text-accent underline" href={`mailto:${links.email}`}>{links.email}</a>
          </div>
          <form onSubmit={send} className="space-y-4">
            <input className="field" name="name" placeholder="Your name" aria-label="Your name" required />
            <input className="field" name="email" type="email" placeholder="Your email" aria-label="Your email" required />
            <textarea className="field" name="message" rows={5} placeholder="Message" aria-label="Message" required />
            <button className="btn" disabled={status === "Sending message..."}>{status === "Sending message..." ? "Sending..." : "Send message"}</button>
            <p role="status">{status}</p>
          </form>
        </motion.section>
      </main>
    </MotionConfig>
  );
}
