// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PanelProvider } from "./PanelProvider";
import Sidebar from "./Sidebar";

afterEach(cleanup);

describe("Sidebar", () => {
  it.each([
    ["LinkedIn", "https://www.linkedin.com/in/haoli-leo/"],
    ["X", "https://x.com/haoliai"],
    ["GitHub", "https://github.com/Leo309"],
    ["TikTok", "https://www.tiktok.com/@haoli.ai"],
    ["Instagram", "https://www.instagram.com/haoli.ai/"],
    ["YouTube", "https://www.youtube.com/@haoliai"],
  ])("links to %s with an accessible name", (label, href) => {
    render(
      <PanelProvider>
        <Sidebar />
      </PanelProvider>,
    );
    expect(screen.getByRole("link", { name: label }).getAttribute("href")).toBe(href);
  });
});
