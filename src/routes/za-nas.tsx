import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";

import { shrink } from "@/lib/image";
import { useStored } from "@/lib/use-stored";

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

type Comp = { id: string; title: string; place: string; year: string; photo: string };

const EMPTY_DRAFT: Comp = { id: "", title: "", place: "", year: "", photo: "" };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

function AboutText() {
  const [text, setText] = useStored("about-text", "");
  return (
    <textarea
      value={text}
      onChange={(e) => setText(e.target.value)}
      rows={6}
      placeholder="Напишете нещо за клуба..."
      className="mt-6 w-full resize-y rounded-lg border bg-card px-4 py-3 outline-none focus:border-primary"
    />
  );
}

function AboutPhoto() {
  const [photo, setPhoto] = useStored<string>("about-photo", "");
  const [zoom, setZoom] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="mt-6">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">Снимка на клуба</p>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) setPhoto(await shrink(f, 1200));
        }}
      />
      {photo ? (
        <div className="group relative mt-3 overflow-hidden rounded-lg border">
          <img
            src={photo}
            alt="Снимка на клуба"
            onClick={() => setZoom(true)}
            className="max-h-96 w-full cursor-zoom-in object-cover"
          />
          <div className="absolute right-3 top-3 flex gap-2 opacity-0 transition group-hover:opacity-100">
            <button
              onClick={() => ref.current?.click()}
              className="rounded-full bg-background/80 px-4 py-2 text-xs transition hover:text-primary"
            >
              Смени
            </button>
            <button
              onClick={() => setPhoto("")}
              className="rounded-full bg-background/80 px-4 py-2 text-xs transition hover:text-primary"
            >
              Премахни
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => ref.current?.click()}
          className="mt-3 cursor-pointer rounded-lg border-2 border-dashed p-10 text-center text-muted-foreground transition hover:border-primary"
        >
          Натисни тук, за да качиш снимка на клуба 📷
        </div>
      )}
      {zoom && photo && (
        <div
          onClick={() => setZoom(false)}
          className="animate-fadein fixed inset-0 z-50 flex items-center justify-center bg-background/90 p-6"
        >
          <img src={photo} alt="Снимка на клуба" className="max-h-full rounded-lg" />
        </div>
      )}
    </div>
  );
}

function CompetitionCard({
  item,
  onChange,
  onRemove,
}: {
  item: Comp;
  onChange: (patch: Partial<Comp>) => void;
  onRemove: () => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [zoom, setZoom] = useState(false);

  return (
    <article className="group overflow-hidden rounded-lg border bg-card transition hover:-translate-y-1 hover:border-primary">
      <div className="relative">
        {item.photo ? (
          <>
            <img
              src={item.photo}
              alt={item.title || "Снимка от състезание"}
              onClick={() => setZoom(true)}
              className="h-48 w-full cursor-zoom-in object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute right-3 top-3 flex gap-2 opacity-0 transition group-hover:opacity-100">
              <button
                onClick={() => ref.current?.click()}
                className="rounded-full bg-background/80 px-3 py-1 text-xs transition hover:text-primary"
              >
                Смени
              </button>
              <button
                onClick={() => onChange({ photo: "" })}
                className="rounded-full bg-background/80 px-3 py-1 text-xs transition hover:text-primary"
              >
                Премахни
              </button>
            </div>
          </>
        ) : (
          <div
            onClick={() => ref.current?.click()}
            className="flex h-48 cursor-pointer flex-col items-center justify-center gap-2 border-b border-dashed text-4xl text-muted-foreground transition hover:border-primary"
          >
            🏆
            <span className="text-xs">Качи снимка оттам</span>
          </div>
        )}
        <input
          ref={ref}
          type="file"
          accept="image/*"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) onChange({ photo: await shrink(f, 900) });
          }}
        />
      </div>

      <div className="p-5">
        <input
          value={item.title}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder="Име на състезанието..."
          aria-label="Име на състезанието"
          className="w-full bg-transparent font-display text-lg outline-none placeholder:text-muted-foreground focus:text-primary"
        />
        <div className="mt-3 flex gap-3">
          <input
            value={item.place}
            onChange={(e) => onChange({ place: e.target.value })}
            placeholder="Град / място..."
            aria-label="Град или място"
            className="min-w-0 flex-1 rounded-md border bg-background/60 px-3 py-2 text-sm outline-none focus:border-primary"
          />
          <input
            value={item.year}
            onChange={(e) => onChange({ year: e.target.value })}
            placeholder="2026"
            aria-label="Година"
            className="w-24 rounded-md border bg-background/60 px-3 py-2 text-sm outline-none focus:border-primary"
          />
        </div>
        <button
          onClick={onRemove}
          className="mt-4 text-xs text-muted-foreground transition hover:text-primary"
        >
          Премахни запис
        </button>
      </div>

      {zoom && item.photo && (
        <div
          onClick={() => setZoom(false)}
          className="animate-fadein fixed inset-0 z-50 flex items-center justify-center bg-background/90 p-6"
        >
          <img src={item.photo} alt={item.title} className="max-h-full rounded-lg" />
        </div>
      )}
    </article>
  );
}

function AddForm({ onAdd, onClose }: { onAdd: (c: Comp) => void; onClose: () => void }) {
  const [draft, setDraft] = useState<Comp>(EMPTY_DRAFT);
  const ref = useRef<HTMLInputElement>(null);
  const patch = (p: Partial<Comp>) => setDraft({ ...draft, ...p });

  const submit = () => {
    if (!draft.title.trim()) {
      alert("Напиши името на състезанието.");
      return;
    }
    onAdd({ ...draft, id: uid() });
    onClose();
  };

  return (
    <div className="animate-pop mt-8 rounded-lg border bg-card p-6">
      <p className="font-display text-sm uppercase tracking-widest text-primary">Нов запис</p>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <label className="md:col-span-2">
          <span className="text-xs uppercase tracking-widest text-muted-foreground">Състезание</span>
          <input
            value={draft.title}
            onChange={(e) => patch({ title: e.target.value })}
            placeholder="Напр. Национален турнир по роботика"
            className="mt-1 w-full rounded-md border bg-background/60 px-3 py-2 text-sm outline-none focus:border-primary"
          />
        </label>
        <label>
          <span className="text-xs uppercase tracking-widest text-muted-foreground">Година</span>
          <input
            value={draft.year}
            onChange={(e) => patch({ year: e.target.value })}
            placeholder="2026"
            className="mt-1 w-full rounded-md border bg-background/60 px-3 py-2 text-sm outline-none focus:border-primary"
          />
        </label>
        <label className="md:col-span-2">
          <span className="text-xs uppercase tracking-widest text-muted-foreground">Къде</span>
          <input
            value={draft.place}
            onChange={(e) => patch({ place: e.target.value })}
            placeholder="Напр. София"
            className="mt-1 w-full rounded-md border bg-background/60 px-3 py-2 text-sm outline-none focus:border-primary"
          />
        </label>
        <div>
          <span className="text-xs uppercase tracking-widest text-muted-foreground">Снимка</span>
          <input
            ref={ref}
            type="file"
            accept="image/*"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) patch({ photo: await shrink(f, 900) });
            }}
          />
          <button
            onClick={() => ref.current?.click()}
            className="mt-1 w-full rounded-md border-2 border-dashed px-3 py-2 text-sm text-muted-foreground transition hover:border-primary"
          >
            {draft.photo ? "✅ Снимката е избрана" : "Избери снимка 📷"}
          </button>
        </div>
      </div>
      <div className="mt-5 flex gap-3">
        <button
          onClick={submit}
          className="rounded-full bg-secondary px-6 py-2 font-display text-sm text-primary-foreground transition hover:scale-105"
        >
          Добави
        </button>
        <button
          onClick={onClose}
          className="rounded-full border px-6 py-2 text-sm transition hover:border-primary"
        >
          Отказ
        </button>
      </div>
    </div>
  );
}

function Competitions() {
  const [items, setItems] = useStored<Comp[]>("competitions", []);
  const [adding, setAdding] = useState(false);

  const patch = (id: string, p: Partial<Comp>) =>
    setItems(items.map((it) => (it.id === id ? { ...it, ...p } : it)));

  return (
    <section id="competitions" className="mx-auto max-w-6xl px-6 py-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl text-primary">Къде сме ходили</h2>
          <p className="mt-2 text-muted-foreground">
            {items.length === 0
              ? "Добави първото състезание, на което сме били."
              : `${items.length} ${items.length === 1 ? "участие" : "участия"} · попълни полетата или смени снимките.`}
          </p>
        </div>
        <button
          onClick={() => setAdding(true)}
          className="rounded-full bg-secondary px-6 py-3 font-display text-sm text-primary-foreground transition hover:scale-105"
        >
          + Ново състезание
        </button>
      </div>

      {adding && (
        <AddForm
          onAdd={(c) => setItems([...items, c])}
          onClose={() => setAdding(false)}
        />
      )}

      {items.length === 0 && !adding ? (
        <div
          onClick={() => setAdding(true)}
          className="mt-8 cursor-pointer rounded-lg border-2 border-dashed p-16 text-center text-muted-foreground transition hover:border-primary"
        >
          Натисни тук, за да разкажеш къде сме ходили 🏆
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {items.map((it) => (
            <CompetitionCard
              key={it.id}
              item={it}
              onChange={(p) => patch(it.id, p)}
              onRemove={() => setItems(items.filter((x) => x.id !== it.id))}
            />
          ))}
        </div>
      )}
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
        <AboutText />
        <AboutPhoto />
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
