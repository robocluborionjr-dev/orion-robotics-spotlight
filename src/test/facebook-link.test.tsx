import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FACEBOOK_URL, FacebookLink } from "@/components/facebook-link";

describe("Facebook link", () => {
  it("points at the club's own group and opens in a new tab", () => {
    render(<FacebookLink label="Facebook група" />);

    const link = screen.getByRole("link", { name: "Нашата Facebook група" });

    expect(link.getAttribute("href")).toBe(
      "https://www.facebook.com/groups/1511017590893207/",
    );
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    expect(link.textContent).toBe("Facebook група");
  });

  it("keeps the shared URL constant identical to the href", () => {
    expect(FACEBOOK_URL).toBe("https://www.facebook.com/groups/1511017590893207/");
  });
});
