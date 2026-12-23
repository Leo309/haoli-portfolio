// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import Markdown from "./Markdown";

afterEach(cleanup);

describe("Markdown", () => {
  it("opens external links in a new tab so the visitor keeps their place", () => {
    render(<Markdown>{"See [LinkedIn](https://www.linkedin.com/in/haoli-leo/)."}</Markdown>);
    const link = screen.getByRole("link", { name: "LinkedIn" });
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
  });

  it("keeps internal links in the same tab", () => {
    render(<Markdown>{"Read [the case](/work/dtc-cold-email)."}</Markdown>);
    expect(screen.getByRole("link", { name: "the case" }).getAttribute("target")).toBeNull();
  });

  it("turns a #figure- image into the built-in figure, outside any paragraph", () => {
    const { container } = render(<Markdown>{"Before.\n\n![The path of one answer](#figure-answer-path)\n\nAfter."}</Markdown>);
    expect(screen.getByText("4. The fix is actually run")).toBeTruthy();
    expect(container.querySelector("p figure")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
  });
});
