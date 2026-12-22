import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/**
 * Bağımlılık yönü (docs/SPEC.md, bölüm 4):
 *   app → features → lib
 *   app → sectors → blocks → lib
 * Her katmanın karşısında import EDEMEYECEĞİ katmanlar yazar.
 */
const FORBIDDEN = {
  config: ["lib", "components", "blocks", "sectors", "features", "app"],
  lib: ["components", "blocks", "sectors", "features", "app"],
  components: ["blocks", "sectors", "features", "app"],
  blocks: ["sectors", "features", "app"],
  sectors: ["features", "app"],
  features: ["blocks", "sectors", "app"],
};

const boundaries = Object.entries(FORBIDDEN).map(([layer, forbidden]) => {
  // "@/app/x", "../app/x" ve "./../../app/x" biçimlerinin hepsini yakalar.
  // \u002F = "/": seçici sözdizimi düz eğik çizgiyi kabul etmiyor.
  const regex = `^(@|\\.\\.?)(\\u002F\\.\\.)*\\u002F(${forbidden.join("|")})(\\u002F|$)`;
  const message = `src/${layer} şu katmanlardan import edemez: ${forbidden.join(", ")} (docs/SPEC.md, bölüm 4).`;
  return {
    name: `boundaries/${layer}`,
    files: [`src/${layer}/**/*.{ts,tsx}`],
    rules: {
      "no-restricted-imports": ["error", { patterns: [{ regex, message }] }],
      // no-restricted-imports dinamik import() çağrılarını görmez.
      "no-restricted-syntax": [
        "error",
        { selector: `ImportExpression[source.value=/${regex}/]`, message },
      ],
    },
  };
});

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  ...boundaries,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "coverage/**",
    "playwright-report/**",
    "test-results/**",
  ]),
]);
