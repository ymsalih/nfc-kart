import { existsSync } from "node:fs";
import type { TestProject } from "vitest/node";
import { assertTestDatabase } from "./connection";

export type TestSupabase = {
  apiUrl: string;
  dbUrl: string;
  publishableKey: string;
  secretKey: string;
};

declare module "vitest" {
  export interface ProvidedContext {
    supabase: TestSupabase;
  }
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} boş. .env.local dosyasını doldurun (.env.example dosyasına bakın).`);
  return value;
}

export default async function setup(project: TestProject) {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const supabase: TestSupabase = {
    apiUrl: required("NEXT_PUBLIC_SUPABASE_URL"),
    dbUrl: required("SUPABASE_DB_URL"),
    publishableKey: required("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
    secretKey: required("SUPABASE_SECRET_KEY"),
  };
  await assertTestDatabase(supabase.dbUrl);
  project.provide("supabase", supabase);
}
