import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { ABOUT_PHOTO, ABOUT_TEXT, COMPETITIONS } from "@/lib/club-content";

export const Route = createFileRoute("/za-nas")({
  head: () => ({
    meta: [
      { title: "За нас и състезания | Робоклуб Орион Джуниър" },
      {
        name: "description",
        content:
          "Кои сме, какво строим и къде сме ходили на състезания – Робоклуб Орион Джуниър, СУ „Любен Каравелов“, Добрич.",
      },
      { property: "og:title", content: "За нас · Робоклуб Орион Джуниър" },
      {
        property: "og:description",
        content: "Историята на клуба и местата, на които сме се състезавали.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ZaNas,
});

function Zoomable({ src, alt, className }: { src: string; alt: string; className: string }) {
  const [zoom, setZoom] = useState(false);
  return (
    <>
      <img src={src} alt={alt} onClick={() => setZoom(true)} className={`${className} cursor-zoom-in`} />
      {zoom && (
        <div
          onClick={() => setZoom(false)}
          className="animate-fadein fixed inset-0 z-50 flex items-center justify-center bg-background/90 p-6"
        >
          <img src={src} alt={alt} className="max-h-full rounded-lg" />
        </div>
      )}
    </>
  );
}

function Competitions() {
  return (
    <section id="competitions" className="mx-auto max-w-6xl px-6 py-16">
      <h2 className="font-display text-3xl text-primary">Къде сме ходили</h2>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {COMPETITIONS.map((c) => (
          <article key={c.title} className="overflow-hidden rounded-lg border bg-card">
            <Zoomable src={c.photo} alt={c.title} className="h-72 w-full object-cover" />
            <div className="p-6">
              <p className="text-sm text-secondary">{c.year}</p>
              <h3 className="mt-1 font-display text-xl">{c.title}</h3>
              <p className="mt-2 text-muted-foreground">📍 {c.place}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function ZaNas() {
  return (
    <main className="overflow-hidden">
      <header className="grid-bg border-b">
        <div className="mx-auto max-w-6xl px-6 pb-14 pt-32">
          <p className="text-secondary">Робоклуб Орион Джуниър · СУ „Любен Каравелов“, Добрич</p>
          <h1 className="mt-3 font-display text-4xl md:text-6xl">За нас</h1>
          <p className="mt-4 max-w-xl text-muted-foreground">
            Кои сме, какво строим и къде сме ходили с нашите роботи.
          </p>
        </div>
      </header>

      <section id="about" className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="font-display text-3xl text-primary">За нас</h2>
        <p className="mt-6 max-w-3xl whitespace-pre-line text-lg leading-relaxed text-muted-foreground">{ABOUT_TEXT}</p>
        <Zoomable src={ABOUT_PHOTO} alt="Снимка на клуба" className="mt-8 max-h-[32rem] w-full rounded-lg border object-cover" />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            ["⚙️", "Конструиране", "Сглобяваме роботи от идея до движение."],
            ["💻", "Програмиране", "Даваме им мозък с код и сензори."],
            ["🏆", "Състезания", "Представяме Добрич с гордост."],
          ].map(([e, t, d]) => (
            <div
              key={t}
              className="rounded-lg border bg-card p-8 transition hover:-translate-y-1 hover:border-primary"
            >
              <div className="text-4xl">{e}</div>
              <h3 className="mt-4 font-display text-xl">{t}</h3>
              <p className="mt-2 text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <Competitions />
    </main>
  );
}
