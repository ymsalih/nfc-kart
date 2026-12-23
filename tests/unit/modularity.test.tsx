import { existsSync } from "node:fs";
import { Star } from "lucide-react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { z } from "zod";
import { about } from "@/blocks/about";
import { listingLinks } from "@/blocks/listing_links";
import { blockRegistry, createBlockRegistry } from "@/blocks/registry";
import { defineBlock } from "@/blocks/types";
import { SectorPage } from "@/sectors/SectorPage";
import type { SectorDefinition } from "@/sectors/types";

// Çekirdek koda dokunmadan yeni bir blok ve yeni bir sektör (SPEC, bölüm 9).
const fakeBlock = defineBlock({
  type: "fake_menu",
  version: 1,
  label: "Sahte menü",
  description: "",
  icon: Star,
  schema: z.object({ dish: z.string() }),
  defaults: { dish: "" },
  isEmpty: (data) => !data.dish,
  View: ({ data }) => <p>Günün yemeği: {data.dish}</p>,
});
it("her bloğun kendi klasöründe bir düzenleme formu vardır", () => {
  for (const type of blockRegistry.keys()) expect(existsSync(`src/blocks/${type}/Editor.tsx`), type).toBe(true);
});

const registry = createBlockRegistry([about, listingLinks, fakeBlock]);

const color = "#000000";
const fakeSector: SectorDefinition<"about" | "listing_links" | "fake_menu"> = {
  id: "lokanta",
  label: "Lokanta",
  Template: ({ profile, blocks, footer }) => (
    <main>
      <h1>{profile.fullName}</h1>
      {blocks.map((block) => <div key={block.type}>{block.content}</div>)}
      {footer}
    </main>
  ),
  Background: () => null,
  palettes: [
    {
      id: "sade",
      label: "Sade",
      variables: {
        bg: "#abcdef", surface: color, ink: color, muted: color, accent: color, "accent-ink": color,
        line: color, field: color, "field-ink": color, "field-line": color, radius: "0px",
      },
    },
  ],
  allowedBlocks: ["about", "listing_links", "fake_menu"],
  defaultBlocks: [{ type: "fake_menu" }],
  primaryAction: "call",
  whatsappMessage: "",
  policy: { externalLinks: false, brandFooter: false },
  blockOverrides: { about: ({ data }) => <blockquote>{data.text}</blockquote> },
  share: { fonts: [], Image: () => <div /> },
  demo: {
    profile: { fullName: "Örnek Lokanta", title: null, company: null, phone: null, whatsapp: null, whatsappMessage: null, email: null },
    organization: null,
    blocks: [],
  },
};

const render = (blocks: { type: string; data: unknown }[], palette = "sade") =>
  renderToStaticMarkup(
    <SectorPage
      sector={fakeSector}
      registry={registry}
      palette={palette}
      profile={fakeSector.demo.profile}
      organization={null}
      blocks={blocks.map((block) => ({ ...block, schemaVersion: 1 }))}
      now={new Date(0)}
    />,
  );

afterEach(() => vi.restoreAllMocks());

it("sahte sektör ve sahte blok çalışır, bloklar verilen sırada dizilir", () => {
  const html = render([
    { type: "fake_menu", data: { dish: "Kuru fasulye" } },
    { type: "about", data: { text: "1974'ten beri" } },
  ]);
  expect(html).toContain("Örnek Lokanta");
  expect(html).toContain("--bg:#abcdef");
  expect(html).toMatch(/Kuru fasulye.*<blockquote>1974/);
});

it("bozuk, boş, bilinmeyen ve izinsiz blok atlanır, sayfa çökmez", () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const html = render([
    { type: "fake_menu", data: { dish: 42 } },
    { type: "about", data: { text: "" } },
    { type: "silinmis_blok", data: {} },
    { type: "lead_form", data: {} },
  ]);
  expect(html).toContain("Örnek Lokanta");
  expect(html).not.toMatch(/Günün yemeği|blockquote|<form/);
});

it("sektör kuralları uygulanır: dış link ve marka satırı yok, bilinmeyen palet varsayılana döner", () => {
  const html = render([{ type: "listing_links", data: { links: [{ title: "A", url: "https://example.com" }] } }], "yok");
  expect(html).not.toContain("<a ");
  expect(html).toContain("--bg:#abcdef");
});
