// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { brand } from "@/config/brand";
import { sectorIds } from "@/sectors/registry";
import HomePage from "./page";

it("marka adı yapılandırmadan gelir, her açık sektörün örneğine link vardır", () => {
  render(<HomePage />);
  expect(screen.getAllByText(brand.name).length).toBeGreaterThan(0);
  const links = screen.getAllByRole("link").map((link) => link.getAttribute("href"));
  expect(links.filter((href) => href?.startsWith("/demo/"))).toEqual(sectorIds.map((id) => `/demo/${id}`));
  // Onay bekleyen sektör ana sayfada da görünmez.
  expect(links).not.toContain("/demo/avukat");
});
