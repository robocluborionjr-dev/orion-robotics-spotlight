import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { FacebookLink } from "@/components/facebook-link";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Робоклуб Орион Джуниър" },
      { name: "description", content: "Робоклуб Орион Джуниър – СУ Любен Каравелов, Добрич" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Orbitron:wght@500;800&family=Exo+2:wght@400;600&display=swap" },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="bg">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function SiteNav() {
  return (
    <nav className="fixed inset-x-0 top-0 z-40 border-b bg-background/70 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/" className="font-display text-primary">
          ОРИОН JR
        </Link>
        <div className="flex gap-6 text-sm text-muted-foreground">
          <a href="/#team" className="transition hover:text-primary">
            Отбор
          </a>
          <a href="/#gallery" className="transition hover:text-primary">
            Галерия
          </a>
          <Link
            to="/za-nas"
            className="transition hover:text-primary"
            activeProps={{ className: "text-primary" }}
          >
            За нас
          </Link>
          <FacebookLink
            label="Facebook"
            className="inline-flex items-center gap-2 transition hover:text-primary"
          />
        </div>
      </div>
    </nav>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t py-8 text-center text-sm text-muted-foreground">
      <FacebookLink
        label="Facebook групата ни"
        className="inline-flex items-center gap-2 font-display text-xs uppercase tracking-widest text-secondary transition hover:text-primary"
      />
      <button
        onClick={() => {
          const data: Record<string, unknown> = {};
          for (const k of ["team", "gallery", "about-text", "about-photo", "competitions"]) {
            const raw = localStorage.getItem(k);
            if (raw) data[k] = JSON.parse(raw);
          }
          const a = document.createElement("a");
          a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
          a.download = "orion-danni.json";
          a.click();
        }}
        className="mt-3 block w-full text-xs underline transition hover:text-primary"
      >
        💾 Изтегли данните на клуба
      </button>
      <p className="mt-3">© 2026 Робоклуб Орион Джуниър · СУ „Любен Каравелов“, Добрич</p>
    </footer>
  );
}

const CLUB_KEYS = ["team", "gallery", "about-text", "about-photo", "competitions"];

/**
 * Dev-only: posts this browser's saved club content to the sandbox once, so it
 * can be baked into the site. Removed together with the collect route.
 */
function DataCollector() {
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const data: Record<string, unknown> = {};
        for (const k of CLUB_KEYS) {
          const raw = localStorage.getItem(k);
          if (raw) data[k] = JSON.parse(raw);
        }
        void fetch("/api/public/collect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
      } catch {
        /* nothing saved here */
      }
    }, 1500);
    return () => clearTimeout(timer);
  }, []);
  return null;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <DataCollector />
      <SiteNav />
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
      <SiteFooter />
    </QueryClientProvider>
  );
}
