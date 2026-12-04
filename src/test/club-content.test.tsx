import type React from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { COMPETITIONS, GALLERY, TEAM } from "@/lib/club-content";
import { Route } from "@/routes/index";

const Index = Route.options.component as () => React.ReactElement;

describe("read-only club site", () => {
  it("has the four members with their saved roles", () => {
    expect(TEAM.map((m) => m.name)).toEqual([
      "Георги Петров",
      "Мартин Донев",
      "Валентин Илиев",
      "Християн Николов",
    ]);
    expect(TEAM[2]?.role).toBe("Програмист");
    expect(GALLERY).toHaveLength(8);
    expect(COMPETITIONS[0]?.title).toBe("Роботика За България");
  });

  it("shows profiles without any editable field or upload", () => {
    const { container } = render(<Index />);
    fireEvent.click(screen.getByText("Валентин Илиев"));
    expect(screen.getByRole("dialog", { name: "Профил: Валентин Илиев" })).toBeTruthy();
    expect(container.ownerDocument.querySelectorAll("input, textarea")).toHaveLength(0);
  });
});
