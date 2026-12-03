import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { FC } from "react";
import { beforeEach, describe, expect, it } from "vitest";

import { Route } from "@/routes/za-nas";

const ZaNas = Route.options.component as FC;

type Stored = { title?: string; place?: string; year?: string };
const stored = (): Stored[] =>
  JSON.parse(localStorage.getItem("competitions") ?? "[]") as Stored[];

const openForm = async () => {
  fireEvent.click(await screen.findByRole("button", { name: /Ново състезание/ }));
};

describe("Къде сме ходили", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("shows a hint to add the first competition when there are none", async () => {
    render(<ZaNas />);

    expect(await screen.findByText(/да разкажеш къде сме ходили/)).toBeInTheDocument();
    expect(stored()).toEqual([]);
  });

  it("saves a competition with its name, place and year", async () => {
    render(<ZaNas />);
    await openForm();

    fireEvent.change(screen.getByPlaceholderText(/Напр. Национален турнир по роботика/), {
      target: { value: "Национален турнир по роботика" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Напр. София/), {
      target: { value: "София" },
    });
    fireEvent.change(screen.getByPlaceholderText("2026"), { target: { value: "2025" } });
    fireEvent.click(screen.getByRole("button", { name: "Добави" }));

    await waitFor(() => {
      expect(stored()[0]?.title).toBe("Национален турнир по роботика");
    });
    expect(stored()[0]?.place).toBe("София");
    expect(stored()[0]?.year).toBe("2025");
    expect(screen.getByDisplayValue("София")).toBeInTheDocument();
  });

  it("keeps the typed place when the entry is edited after saving", async () => {
    render(<ZaNas />);
    await openForm();
    fireEvent.change(screen.getByPlaceholderText(/Напр. Национален турнир по роботика/), {
      target: { value: "Купа Добрич" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Добави" }));
    await waitFor(() => {
      expect(stored()[0]?.title).toBe("Купа Добрич");
    });

    fireEvent.change(screen.getByLabelText("Град или място"), { target: { value: "Добрич" } });

    await waitFor(() => {
      expect(stored()[0]?.place).toBe("Добрич");
    });
    expect(stored()).toHaveLength(1);
  });

  it("removes a saved competition", async () => {
    render(<ZaNas />);
    await openForm();
    fireEvent.change(screen.getByPlaceholderText(/Напр. Национален турнир по роботика/), {
      target: { value: "Купа Добрич" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Добави" }));
    await waitFor(() => {
      expect(stored()).toHaveLength(1);
    });

    fireEvent.click(screen.getByRole("button", { name: "Премахни запис" }));

    await waitFor(() => {
      expect(stored()).toEqual([]);
    });
    expect(await screen.findByText(/да разкажеш къде сме ходили/)).toBeInTheDocument();
  });
});
