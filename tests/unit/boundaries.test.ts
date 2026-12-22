import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const eslint = new ESLint();
const RULES = ["no-restricted-imports", "no-restricted-syntax"];

async function violations(filePath: string, code: string) {
  const [result] = await eslint.lintText(code, { filePath });
  return result!.messages.filter((m) => m.fatal || RULES.includes(m.ruleId ?? ""));
}

describe("katman sınırları", { timeout: 60_000 }, () => {
  it.each([
    ["src/blocks/about/View.tsx", 'import "@/sectors/registry";'],
    ["src/blocks/about/View.tsx", 'import "../../sectors/registry";'],
    ["src/blocks/about/View.tsx", 'import "./../../app/layout";'],
    ["src/blocks/about/View.tsx", 'export * from "@/sectors";'],
    ["src/blocks/about/index.ts", 'export const load = () => import("@/app/layout");'],
    ["src/blocks/about/index.ts", 'export const load = () => import("../../sectors/registry");'],
    ["src/sectors/emlak/index.ts", 'import "@/features/leads/actions";'],
    ["src/features/leads/actions.ts", 'import "@/app/layout";'],
    ["src/lib/phone.ts", 'import "@/blocks/registry";'],
    ["src/config/brand.ts", 'import "@/lib/phone";'],
  ])("%s içinde yasak: %s", async (file, code) => {
    expect(await violations(file, code)).toHaveLength(1);
  });

  it.each([
    ["src/app/[slug]/page.tsx", 'import "@/sectors/registry"; import "@/features/profiles/queries";'],
    ["src/sectors/emlak/index.ts", 'import "@/blocks/registry"; import "./theme";'],
    ["src/blocks/about/View.tsx", 'import "@/lib/phone"; import "../types"; import "next/link";'],
    ["src/blocks/about/index.ts", 'export const load = () => import("./Editor");'],
    ["src/features/leads/actions.ts", 'import "@/lib/phone";'],
    ["src/features/profiles/queries.ts", 'import "@/blocks/registry"; import "@/sectors/registry";'],
  ])("%s içinde serbest: %s", async (file, code) => {
    expect(await violations(file, code)).toEqual([]);
  });
});
