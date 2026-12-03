import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { GALLERY, TEAM, type Member } from "@/lib/club-content";
import { FacebookLink } from "@/components/facebook-link";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Робоклуб Орион Джуниър | Добрич" },
      {
        name: "description",
        content:
          "Роботика, код и екипна работа – Робоклуб Орион Джуниър към СУ „Любен Каравелов“, Добрич.",
      },
      { property: "og:title", content: "Робоклуб Орион Джуниър" },
      {
        property: "og:description",
        content: "Млади инженери от СУ „Любен Каравелов“, гр. Добрич.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const COLORS = ["bg-primary", "bg-secondary", "bg-accent", "bg-primary"];
const colorOf = (i: number) => COLORS[i] ?? "bg-primary";

function Robot() {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  return (
    <div
      className="animate-floaty select-none"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setPos({
          x: (e.clientX - r.left - r.width / 2) / 20,
          y: (e.clientY - r.top - r.height / 2) / 20,
        });
      }}
      onMouseLeave={() => setPos({ x: 0, y: 0 })}
    >
      <div className="mx-auto h-6 w-1 bg-primary" />
      <div className="mx-auto -mt-1 h-4 w-4 rounded-full bg-accent glow" />
      <div className="mx-auto flex h-40 w-52 items-center justify-center gap-8 rounded-3xl border-4 border-primary bg-muted glow">
        {[0, 1].map((i) => (
          <div
            key={i}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-background"
          >
            <div
              className="animate-blink h-6 w-6 rounded-full bg-primary transition-transform"
              style={{ translate: `${pos.x}px ${pos.y}px` }}
            />
          </div>
        ))}
      </div>
      <div className="mx-auto mt-2 h-24 w-36 rounded-2xl border-4 border-primary bg-muted" />
    </div>
  );
}

function Avatar({ member, color, size }: { member: Member; color: string; size: string }) {
  if (member.photo)
    return <img src={member.photo} alt={member.name} className={`${size} rounded-full object-cover`} />;
  const initials = member.name.split(" ").map((p) => p.charAt(0)).join("");
  return (
    <div className={`${size} flex items-center justify-center rounded-full ${color} font-display text-primary-foreground`}>
      {initials}
    </div>
  );
}

function MemberCard({ member, i, onOpen }: { member: Member; i: number; onOpen: () => void }) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      className="group cursor-pointer rounded-lg border bg-card p-6 text-left backdrop-blur transition hover:-translate-y-2 hover:glow focus:outline-none focus-visible:border-primary"
    >
      <div className="mx-auto w-fit">
        <Avatar member={member} color={colorOf(i)} size="h-28 w-28 text-3xl" />
      </div>
      <h3 className="mt-4 text-center font-display text-lg">{member.name}</h3>
      <p className="mt-2 text-center text-sm text-secondary">{member.role}</p>
      <p className="mt-2 line-clamp-3 text-center text-sm text-muted-foreground">{member.skills}</p>
      <p className="mt-4 text-center text-xs text-muted-foreground opacity-0 transition group-hover:opacity-100">
        Натисни за профил →
      </p>
    </div>
  );
}

function MemberModal({ member, i, onClose }: { member: Member; i: number; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Профил: ${member.name}`}
      onClick={onClose}
      className="animate-fadein fixed inset-0 z-50 flex items-center justify-center bg-background/85 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-pop relative w-full max-w-2xl overflow-hidden rounded-lg border bg-card p-6 shadow-2xl md:p-8"
      >
        <button
          onClick={onClose}
          aria-label="Затвори"
          className="absolute right-4 top-4 rounded-full border px-3 py-1 text-sm transition hover:border-primary hover:text-primary"
        >
          ✕
        </button>
        <div className="flex flex-col items-center gap-6 md:flex-row md:items-start">
          <div className="mx-auto w-fit shrink-0 rounded-full glow">
            <Avatar member={member} color={colorOf(i)} size="h-40 w-40 text-5xl" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Профил на член</p>
            <h3 className="mt-1 font-display text-2xl text-primary">{member.name}</h3>
            <p className="mt-5 text-xs uppercase tracking-widest text-muted-foreground">Роля в отбора</p>
            <p className="mt-1 text-secondary">{member.role}</p>
            <p className="mt-4 text-xs uppercase tracking-widest text-muted-foreground">Способности</p>
            <p className="mt-1 whitespace-pre-line">{member.skills}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Gallery() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <section id="gallery" className="mx-auto max-w-6xl px-6 py-20">
      <h2 className="font-display text-3xl text-primary">Галерия</h2>
      <div className="mt-8 columns-2 gap-4 md:columns-3">
        {GALLERY.map((p) => (
          <div key={p} className="group mb-4 overflow-hidden rounded-lg">
            <img
              src={p}
              loading="lazy"
              onClick={() => setOpen(p)}
              className="w-full cursor-zoom-in transition duration-500 group-hover:scale-110"
              alt="Снимка на отбора"
            />
          </div>
        ))}
      </div>
      {open && (
        <div
          onClick={() => setOpen(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 p-6"
        >
          <img src={open} className="max-h-full rounded-lg" alt="" />
        </div>
      )}
    </section>
  );
}

function Index() {
  const [clicks, setClicks] = useState(0);
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const shown = openIdx === null ? undefined : TEAM[openIdx];

  return (
    <main className="overflow-hidden">
      <header className="grid-bg relative flex min-h-screen items-center">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 pt-24 md:grid-cols-2">
          <div>
            <p className="text-secondary">СУ „Любен Каравелов“ · гр. Добрич</p>
            <h1 className="mt-4 font-display text-5xl font-extrabold leading-tight md:text-7xl">
              Робоклуб <span className="text-primary">Орион</span> Джуниър
            </h1>
            <p className="mt-6 max-w-md text-lg text-muted-foreground">
              Строим, програмираме и състезаваме роботи. Бъдещите инженери на Добрич са тук.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href="#team"
                className="rounded-full bg-primary px-6 py-3 font-display text-sm text-primary-foreground glow transition hover:scale-105"
              >
                Запознай се с нас
              </a>
              <a
                href="/za-nas"
                className="rounded-full border px-6 py-3 text-sm transition hover:border-primary"
              >
                Къде сме ходили →
              </a>
              <FacebookLink
                label="Facebook група"
                className="rounded-full border px-6 py-3 text-sm transition hover:border-primary"
              />
              <button
                onClick={() => setClicks(clicks + 1)}
                className="rounded-full border px-6 py-3 text-sm transition hover:border-primary"
              >
                🤖 Здравей, робот! ({clicks})
              </button>
            </div>
          </div>
          <Robot />
        </div>
      </header>

      <section id="team" className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="font-display text-3xl text-primary">Нашият отбор</h2>
        <p className="mt-2 text-muted-foreground">Натисни картичка, за да видиш профила.</p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TEAM.map((m, i) => (
            <MemberCard key={m.name} member={m} i={i} onOpen={() => setOpenIdx(i)} />
          ))}
        </div>
      </section>

      <Gallery />

      {shown && openIdx !== null && (
        <MemberModal member={shown} i={openIdx} onClose={() => setOpenIdx(null)} />
      )}
    </main>
  );
}
