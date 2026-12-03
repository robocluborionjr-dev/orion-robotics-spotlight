import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { FC } from "react";
import { describe, expect, it } from "vitest";

import { Route } from "@/routes/index";

const Index = Route.options.component as FC;

const team = () => JSON.parse(localStorage.getItem("team") ?? "{}") as Record<string, { role?: string }>;

describe("Team member profile", () => {
  it("opens a profile window with the member's name when a card is clicked", async () => {
    render(<Index />);

    fireEvent.click(await screen.findByRole("button", { name: /Георги Петров/ }));

    const dialog = await screen.findByRole("dialog", { name: /Георги Петров/ });
    expect(dialog).toHaveTextContent("Георги Петров");
    expect(dialog).toHaveTextContent("Профил на член");
  });

  it("saves the typed role for that member only", async () => {
    render(<Index />);

    fireEvent.click(await screen.findByRole("button", { name: /Мартин Донев/ }));
    await screen.findByRole("dialog", { name: /Мартин Донев/ });
    fireEvent.change(screen.getByPlaceholderText(/Напр. водач на екипа/), {
      target: { value: "Пилот на робота" },
    });

    await waitFor(() => {
      expect(team()["Мартин Донев"]?.role).toBe("Пилот на робота");
    });
    expect(team()["Георги Петров"]?.role ?? "").toBe("");
  });
});
