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
const colorOf = (i: number) => COLORS[i] ?? "bg-primary";

type Member = { role: string; skills: string; photo: string };
type Team = Record<string, Member>;

const mergeMember = (base: Member | undefined, p: Partial<Member> = {}): Member => ({
  role: p.role ?? base?.role ?? "",
  skills: p.skills ?? base?.skills ?? "",
  photo: p.photo ?? base?.photo ?? "",
});

const EMPTY_TEAM: Team = Object.fromEntries(
  MEMBERS.map((m) => [m, mergeMember(undefined)] as [string, Member]),
);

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

function Avatar({ member, name, color, size }: { member: Member; name: string; color: string; size: string }) {
  const initials = name.split(" ").map((p) => p.charAt(0)).join("");
  if (member.photo) return <img src={member.photo} alt={name} className={`${size} rounded-full object-cover`} />;
  return <div className={`${size} flex items-center justify-center rounded-full ${color} font-display text-primary-foreground`}>{initials}</div>;
}

function MemberCard({ name, i, member, onOpen, onPhoto }: {
  name: string; i: number; member: Member; onOpen: () => void; onPhoto: (data: string) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div
      role="button" tabIndex={0} onClick={onOpen}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(); } }}
      className="group cursor-pointer rounded-lg border bg-card p-6 text-left backdrop-blur transition hover:-translate-y-2 hover:glow focus:outline-none focus-visible:border-primary"
    >
      <div className="relative mx-auto w-fit">
        <Avatar member={member} name={name} color={colorOf(i)} size="h-28 w-28 text-3xl" />
        <button
          onClick={(e) => { e.stopPropagation(); ref.current?.click(); }}
          title="Качи снимка"
          className="absolute -bottom-1 -right-1 rounded-full border bg-background p-2 text-xs transition hover:scale-110"
        >📷</button>
        <input ref={ref} type="file" accept="image/*" hidden onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) onPhoto(await shrink(f, 300));
        }} />
      </div>
      <h3 className="mt-4 text-center font-display text-lg">{name}</h3>
      <p className="mt-2 text-center text-sm text-secondary">{member.role || "Попълни роля..."}</p>
      <p className="mt-2 line-clamp-3 text-center text-sm text-muted-foreground">{member.skills || "Попълни способности..."}</p>
      <p className="mt-4 text-center text-xs text-muted-foreground opacity-0 transition group-hover:opacity-100">Натисни за профил →</p>
    </div>
  );
}

function MemberModal({ name, i, member, onChange, onClose }: {
  name: string; i: number; member: Member;
  onChange: (patch: Partial<Member>) => void; onClose: () => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  return (
    <div
      role="dialog" aria-modal="true" aria-label={`Профил: ${name}`}
      onClick={onClose}
      className="animate-fadein fixed inset-0 z-50 flex items-center justify-center bg-background/85 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-pop relative w-full max-w-2xl overflow-hidden rounded-lg border bg-card p-6 shadow-2xl md:p-8"
      >
        <button onClick={onClose} aria-label="Затвори" className="absolute right-4 top-4 rounded-full border px-3 py-1 text-sm transition hover:border-primary hover:text-primary">✕</button>
        <div className="flex flex-col items-center gap-6 md:flex-row md:items-start">
          <div className="shrink-0 text-center">
            <div className="mx-auto w-fit glow rounded-full"><Avatar member={member} name={name} color={colorOf(i)} size="h-40 w-40 text-5xl" /></div>
            <input ref={ref} type="file" accept="image/*" hidden onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) onChange({ photo: await shrink(f, 600) });
            }} />
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button onClick={() => ref.current?.click()} className="rounded-full bg-secondary px-4 py-2 font-display text-xs text-primary-foreground transition hover:scale-105">Качи снимка</button>
              {member.photo && <button onClick={() => onChange({ photo: "" })} className="rounded-full border px-4 py-2 text-xs transition hover:border-primary">Премахни</button>}
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Профил на член</p>
            <h3 className="mt-1 font-display text-2xl text-primary">{name}</h3>
            <label className="mt-5 block text-xs uppercase tracking-widest text-muted-foreground">Роля в отбора</label>
            <input
              value={member.role} onChange={(e) => onChange({ role: e.target.value })}
              placeholder="Напр. водач на екипа, пилот, инженер..."
              className="mt-1 w-full rounded-md border bg-background/60 px-3 py-2 text-sm text-secondary outline-none focus:border-primary"
            />
            <label className="mt-4 block text-xs uppercase tracking-widest text-muted-foreground">Способности</label>
            <textarea
              value={member.skills} onChange={(e) => onChange({ skills: e.target.value })}
              rows={6} placeholder="Програмиране, конструиране, сглобяване, механика, сензори..."
              className="mt-1 w-full resize-y rounded-md border bg-background/60 px-3 py-2 text-sm outline-none focus:border-primary"
            />
            <p className="mt-3 text-xs text-muted-foreground">Всичко се запазва автоматично.</p>
          </div>
        </div>
      </div>
    </div>
  );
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

function AboutPhoto() {
  const [photo, setPhoto] = useStored<string>("about-photo", "");
  const [zoom, setZoom] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="mt-6">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">Снимка на клуба</p>
      <input ref={ref} type="file" accept="image/*" hidden onChange={async (e) => {
        const f = e.target.files?.[0];
        if (f) setPhoto(await shrink(f, 1200));
      }} />
      {photo ? (
        <div className="group relative mt-3 overflow-hidden rounded-lg border">
          <img src={photo} alt="Снимка на клуба" onClick={() => setZoom(true)} className="max-h-96 w-full cursor-zoom-in object-cover" />
          <div className="absolute right-3 top-3 flex gap-2 opacity-0 transition group-hover:opacity-100">
            <button onClick={() => ref.current?.click()} className="rounded-full bg-background/80 px-4 py-2 text-xs transition hover:text-primary">Смени</button>
            <button onClick={() => setPhoto("")} className="rounded-full bg-background/80 px-4 py-2 text-xs transition hover:text-primary">Премахни</button>
          </div>
        </div>
      ) : (
        <div onClick={() => ref.current?.click()} className="mt-3 cursor-pointer rounded-lg border-2 border-dashed p-10 text-center text-muted-foreground transition hover:border-primary">
          Натисни тук, за да качиш снимка на клуба 📷
        </div>
      )}
      {zoom && photo && (
        <div onClick={() => setZoom(false)} className="animate-fadein fixed inset-0 z-50 flex items-center justify-center bg-background/90 p-6">
          <img src={photo} alt="Снимка на клуба" className="max-h-full rounded-lg" />
        </div>
      )}
    </div>
  );
}

function Index() {
  const [clicks, setClicks] = useState(0);
  const [team, setTeam] = useStored<Team>("team", EMPTY_TEAM);
  const [openMember, setOpenMember] = useState<string | null>(null);

  const patch = (name: string, p: Partial<Member>) =>
    setTeam({ ...team, [name]: mergeMember(team[name], p) });

  const shown = openMember ? mergeMember(team[openMember]) : null;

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
        <p className="mt-2 text-muted-foreground">Натисни картичка, за да видиш профила със снимка, роля и способности.</p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {MEMBERS.map((m, i) => (
            <MemberCard key={m} name={m} i={i} member={mergeMember(team[m])} onOpen={() => setOpenMember(m)} onPhoto={(data) => patch(m, { photo: data })} />
          ))}
        </div>
      </section>
      <Gallery />
      <section id="about" className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="font-display text-3xl text-primary">За нас</h2>
        <AboutText />
        <AboutPhoto />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[["⚙️", "Конструиране", "Сглобяваме роботи от идея до движение."], ["💻", "Програмиране", "Даваме им мозък с код и сензори."], ["🏆", "Състезания", "Представяме Добрич с гордост."]].map(([e, t, d]) => (
            <div key={t} className="rounded-lg border bg-card p-8 transition hover:-translate-y-1 hover:border-primary">
              <div className="text-4xl">{e}</div><h3 className="mt-4 font-display text-xl">{t}</h3><p className="mt-2 text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>
      <footer className="border-t py-8 text-center text-sm text-muted-foreground">© 2026 Робоклуб Орион Джуниър · СУ „Любен Каравелов“, Добрич</footer>
      {shown && openMember && (
        <MemberModal
          name={openMember} i={MEMBERS.indexOf(openMember)} member={shown}
          onChange={(p) => patch(openMember, p)} onClose={() => setOpenMember(null)}
        />
      )}
    </main>
  );
}
