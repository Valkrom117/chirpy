import type { MigrationConfig } from "drizzle-orm/migrator";
import { loadEnvFile } from 'node:process';
loadEnvFile();


type APIConfig = {
  fileserverHits: number;
  platform: string,
  polkaKey: string,
};

type DBConfig = {
  url: string;
  migrationConfig: MigrationConfig
}

type JWTConfig = {
  secret: string,
  defaultDuration: number,
}

type Config = {
  api: APIConfig;
  db: DBConfig;
  jwt: JWTConfig
}

const migrationConfig: MigrationConfig = {
  migrationsFolder: "./src/db/migrations",
};


const apiConfig: APIConfig = { 
  fileserverHits: 0,
  platform: envOrThrow("PLATFORM"),
  polkaKey: envOrThrow("POLKA_KEY"),
 } 

const dbConfig: DBConfig = {
  url: envOrThrow("DB_URL"),
  migrationConfig: migrationConfig,
}

const jwtConfig: JWTConfig = {
    secret: envOrThrow("SECRET"),
    defaultDuration: 3600,
  }

export const config: Config = {
  api: apiConfig,
  db: dbConfig,
  jwt: jwtConfig,
}

function envOrThrow(key: string) {
  const envVariable = process.env[key]
  if (!envVariable) {
    throw new Error(`No enviroment variables for ${key}`)
  }
  return envVariable;
 }