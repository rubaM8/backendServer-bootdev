import type { MigrationConfig } from "drizzle-orm/migrator";
type Config = {
  api: APIConfig;
  db: DBConfig;
jwtSecret:string;
polkaKey:string;
};

type APIConfig = {
  fileServerHits: number;
  port: number;
  platform: string;
};

type DBConfig = {
  url: string;
  migrationConfig: MigrationConfig;
};

process.loadEnvFile();

export function envOrThrow(key: string) {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Environment variable ${key} is not set`);
  }
  return value;
}

const migrationConfig: MigrationConfig = {
  migrationsFolder: "./src/db/migrations",
};

export const config: Config = {
  api: {
    fileServerHits: 0,
    port: Number(envOrThrow("PORT")),
    platform: envOrThrow("PLATFORM"),
  },
  db: {
    url: envOrThrow("DB_URL"),
    migrationConfig: migrationConfig,
  },
 polkaKey:envOrThrow("POLKA_KEY"),
 jwtSecret: envOrThrow("JWT_SECRET") || "4bwYxEBDY3HEp8xRCW5Dc+hSMZPccoOR0gPwOn2WeXZwjXAXmKsi+qnw1QmCYR2rFxriYmgTkwnEZ1v5t9OtWQ==",
};

