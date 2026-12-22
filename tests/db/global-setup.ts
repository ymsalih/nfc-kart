import { execFileSync } from "node:child_process";
import type { TestProject } from "vitest/node";

export type LocalSupabase = {
  apiUrl: string;
  dbUrl: string;
  publishableKey: string;
  secretKey: string;
};

declare module "vitest" {
  export interface ProvidedContext {
    supabase: LocalSupabase;
  }
}

export default function setup(project: TestProject) {
  let output: string;
  try {
    output = execFileSync(
      process.execPath,
      ["node_modules/supabase/dist/supabase.js", "status", "-o", "json"],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    );
  } catch {
    throw new Error("Yerel Supabase çalışmıyor. Docker Desktop'ı açıp `pnpm db:start` çalıştırın.");
  }

  const status = JSON.parse(output.slice(output.indexOf("{"))) as Record<string, string>;
  const supabase: LocalSupabase = {
    apiUrl: status.API_URL ?? "",
    dbUrl: status.DB_URL ?? "",
    publishableKey: status.PUBLISHABLE_KEY ?? "",
    secretKey: status.SECRET_KEY ?? "",
  };

  // Bu testler veri yazar ve siler: uzak veritabanında asla çalışmamalı.
  for (const url of [supabase.apiUrl, supabase.dbUrl]) {
    if (!["127.0.0.1", "localhost"].includes(new URL(url).hostname)) {
      throw new Error("Yetki testleri yalnızca yerel veritabanında çalışır.");
    }
  }
  project.provide("supabase", supabase);
}
