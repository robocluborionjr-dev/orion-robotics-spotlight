import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Робоклуб Орион Джуниър | Добрич" },
      { name: "description", content: "Роботика, код и екипна работа – Робоклуб Орион Джуниър към СУ „Любен Каравелов“, Добрич." },
      { property: "og:title", content: "Робоклуб Орион Джуниър" },
      { property: "og:description", content: "Млади инженери от СУ „Любен Каравелов“, гр. Добрич." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const MEMBERS = ["Георги Петров", "Мартин Донев", "Валентин Илиев", "Християн Николов"];
const COLORS = ["bg-primary", "bg-secondary", "bg-accent", "bg-primary"];

function useStored<T>(key: string, init: T) {
  const [v, setV] = useState<T>(init);
  useEffect(() => {
    const raw = localStorage.getItem(key);
    if (raw) try { setV(JSON.parse(raw)); } catch {}
  }, [key]);
  const set = (n: T) => { setV(n); try { localStorage.setItem(key, JSON.stringify(n)); } catch { alert("Няма място за още снимки."); } };
  return [v, set] as const;
}

function Robot() {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  return (
    <div className="animate-floaty select-none" onMouseMove={(e) => {
      const r = e.currentTarget.getBoundingClientRect();
      setPos({ x: (e.clientX - r.left - r.width / 2) / 20, y: (e.clientY - r.top - r.height / 2) / 20 });
    }} onMouseLeave={() => setPos({ x: 0, y: 0 })}>
      <div className="mx-auto h-6 w-1 bg-primary" /><div className="mx-auto -mt-1 h-4 w-4 rounded-full bg-accent glow" />
      <div className="mx-auto flex h-40 w-52 items-center justify-center gap-8 rounded-3xl border-4 border-primary bg-muted glow">
        {[0, 1].map((i) => (
          <div key={i} className="flex h-14 w-14 items-center justify-center rounded-full bg-background">
            <div className="animate-blink h-6 w-6 rounded-full bg-primary transition-transform" style={{ translate: `${pos.x}px ${pos.y}px` }} />
          </div>
        ))}
      </div>
      <div className="mx-auto mt-2 h-24 w-36 rounded-2xl border-4 border-primary bg-muted" />
    </div>
  );
}

function MemberCard({ name, i }: { name: string; i: number }) {
  const [skills, setSkills] = useStored(`skills-${i}`, "");
  const [role, setRole] = useStored(`role-${i}`, "");
  const [photo, setPhoto] = useStored(`photo-${i}`, "");
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="group rounded-lg border bg-card p-6 backdrop-blur transition hover:-translate-y-2 hover:glow">
      <button onClick={() => ref.current?.click()} className={`mx-auto flex h-28 w-28 items-center justify-center overflow-hidden rounded-full ${COLORS[i]} font-display text-3xl text-primary-foreground`} title="Качи снимка">
        {photo ? <img src={photo} alt={name} className="h-full w-full object-cover" /> : name.split(" ").map((p) => p[0]).join("")}
      </button>
      <input ref={ref} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setPhoto(await shrink(f, 300)); }} />
      <h3 className="mt-4 text-center font-display text-lg">{name}</h3>
      <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Роля в отбора..." className="mt-3 w-full rounded-md border bg-background/50 px-3 py-2 text-center text-sm text-secondary outline-none focus:border-primary" />
      <textarea value={skills} onChange={(e) => setSkills(e.target.value)} rows={4} placeholder="Способности: програмиране, конструиране, сглобяване..." className="mt-3 w-full resize-none rounded-md border bg-background/50 px-3 py-2 text-sm outline-none focus:border-primary" />
    </div>
  );
}

function shrink(file: File, max: number): Promise<string> {
  return new Promise((res) => {
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = img.width * s; c.height = img.height * s;
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      res(c.toDataURL("image/jpeg", 0.8));
    };
    img.src = URL.createObjectURL(file);
  });
}

function Gallery() {
  const [photos, setPhotos] = useStored<string[]>("gallery", []);
  const [open, setOpen] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement>(null);
  return (
    <section id="gallery" className="mx-auto max-w-6xl px-6 py-20">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-3xl text-primary">Галерия</h2>
        <button onClick={() => ref.current?.click()} className="rounded-full bg-secondary px-6 py-3 font-display text-sm text-primary-foreground transition hover:scale-105">+ Качи снимки</button>
        <input ref={ref} type="file" accept="image/*" multiple hidden onChange={async (e) => {
          const files = Array.from(e.target.files ?? []);
          const added = await Promise.all(files.map((f) => shrink(f, 1000)));
          setPhotos([...photos, ...added]);
        }} />
      </div>
      {photos.length === 0 ? (
        <div onClick={() => ref.current?.click()} className="mt-8 cursor-pointer rounded-lg border-2 border-dashed p-16 text-center text-muted-foreground hover:border-primary">Натисни тук, за да качиш снимки на отбора 📸</div>
      ) : (
        <div className="mt-8 columns-2 gap-4 md:columns-3">
          {photos.map((p, i) => (
            <div key={i} className="group relative mb-4 overflow-hidden rounded-lg">
              <img src={p} onClick={() => setOpen(p)} className="w-full cursor-zoom-in transition duration-500 group-hover:scale-110" alt="Снимка на отбора" />
              <button onClick={() => setPhotos(photos.filter((_, j) => j !== i))} className="absolute right-2 top-2 rounded-full bg-background/80 px-3 py-1 text-xs opacity-0 group-hover:opacity-100">✕</button>
            </div>
          ))}
        </div>
      )}
      {open && <div onClick={() => setOpen(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 p-6"><img src={open} className="max-h-full rounded-lg" alt="" /></div>}
    </section>
  );
}

function AboutText() {
  const [text, setText] = useStored("about-text", "");
  return <textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} placeholder="Напишете нещо за клуба..." className="mt-6 w-full resize-y rounded-lg border bg-card px-4 py-3 outline-none focus:border-primary" />;
}

function Index() {
  const [clicks, setClicks] = useState(0);
  return (
    <main className="overflow-hidden">
      <nav className="fixed inset-x-0 top-0 z-40 border-b bg-background/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <span className="font-display text-primary">ОРИОН JR</span>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <a href="#team" className="hover:text-primary">Отбор</a><a href="#gallery" className="hover:text-primary">Галерия</a><a href="#about" className="hover:text-primary">За нас</a>
          </div>
        </div>
      </nav>
      <header className="grid-bg relative flex min-h-screen items-center">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 pt-24 md:grid-cols-2">
          <div>
            <p className="text-secondary">СУ „Любен Каравелов“ · гр. Добрич</p>
            <h1 className="mt-4 font-display text-5xl font-extrabold leading-tight md:text-7xl">Робоклуб <span className="text-primary">Орион</span> Джуниър</h1>
            <p className="mt-6 max-w-md text-lg text-muted-foreground">Строим, програмираме и състезаваме роботи. Бъдещите инженери на Добрич са тук.</p>
            <div className="mt-8 flex gap-4">
              <a href="#team" className="rounded-full bg-primary px-6 py-3 font-display text-sm text-primary-foreground glow transition hover:scale-105">Запознай се с нас</a>
              <button onClick={() => setClicks(clicks + 1)} className="rounded-full border px-6 py-3 text-sm transition hover:border-primary">🤖 Здравей, робот! ({clicks})</button>
            </div>
          </div>
          <Robot />
        </div>
      </header>
      <section id="team" className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="font-display text-3xl text-primary">Нашият отбор</h2>
        <p className="mt-2 text-muted-foreground">Натисни кръга, за да сложиш снимка, и попълни способностите.</p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {MEMBERS.map((m, i) => <MemberCard key={m} name={m} i={i} />)}
        </div>
      </section>
      <Gallery />
      <section id="about" className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="font-display text-3xl text-primary">За нас</h2>
        <AboutText />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[["⚙️", "Конструиране", "Сглобяваме роботи от идея до движение."], ["💻", "Програмиране", "Даваме им мозък с код и сензори."], ["🏆", "Състезания", "Представяме Добрич с гордост."]].map(([e, t, d]) => (
            <div key={t} className="rounded-lg border bg-card p-8 transition hover:-translate-y-1 hover:border-primary">
              <div className="text-4xl">{e}</div><h3 className="mt-4 font-display text-xl">{t}</h3><p className="mt-2 text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>
      <footer className="border-t py-8 text-center text-sm text-muted-foreground">© 2026 Робоклуб Орион Джуниър · СУ „Любен Каравелов“, Добрич</footer>
    </main>
  );
}
