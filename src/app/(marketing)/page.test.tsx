// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { brand } from "@/config/brand";
import HomePage from "./page";

it("marka adını yapılandırmadan gösterir", () => {
  render(<HomePage />);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(brand.name);
});
