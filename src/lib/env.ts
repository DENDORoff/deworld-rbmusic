import "server-only";

type ServerEnv = {
  DATABASE_URL: string;
  DATABASE_URL_UNPOOLED?: string;
  SESSION_SECRET: string;
  APP_URL: string;
  ADMIN_EMAIL?: string;
  ADMIN_PASSWORD?: string;
};

function required(name: keyof ServerEnv): string {
  const value = process.env[name];
  if (!value || !value.trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function getServerEnv(): ServerEnv {
  return {
    DATABASE_URL: required("DATABASE_URL"),
    DATABASE_URL_UNPOOLED: process.env.DATABASE_URL_UNPOOLED,
    SESSION_SECRET: required("SESSION_SECRET"),
    APP_URL: process.env.APP_URL || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    ADMIN_EMAIL: process.env.ADMIN_EMAIL,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
  };
}

export function getPublicSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}
