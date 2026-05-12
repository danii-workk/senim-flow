type RuntimeReadiness = {
  ok: boolean;
  warnings: string[];
};

type RuntimeConfig = {
  appName: string;
  version: string;
  stageLabel: string;
  nodeEnv: string;
  isProduction: boolean;
  publicBaseUrl: string;
  secrets: {
    sessionConfigured: boolean;
    webhookConfigured: boolean;
    metaVerifyConfigured: boolean;
    adminPasswordConfigured: boolean;
  };
  databaseConfigured: boolean;
  rateLimitEnabled: boolean;
  readiness: RuntimeReadiness;
};

const DEFAULT_SESSION_SECRET = "senim-flow-dev-secret-change-me";
const DEFAULT_ADMIN_PASSWORD = "SenimFlow2026!";

function isPlaceholder(value?: string | null) {
  if (!value) return true;
  const normalized = value.trim().toLowerCase();

  return (
    normalized.length < 12 ||
    normalized.includes("change-me") ||
    normalized.includes("your_password") ||
    normalized.includes("dev-secret")
  );
}

export function getRuntimeConfig(): RuntimeConfig {
  const nodeEnv = process.env.NODE_ENV ?? "development";
  const isProduction = nodeEnv === "production";
  const publicBaseUrl =
    process.env.SENIM_PUBLIC_BASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    "";

  const sessionConfigured = !isPlaceholder(process.env.SENIM_SESSION_SECRET) &&
    process.env.SENIM_SESSION_SECRET !== DEFAULT_SESSION_SECRET;
  const webhookConfigured = !isPlaceholder(process.env.SENIM_WEBHOOK_SECRET);
  const metaVerifyConfigured = !isPlaceholder(process.env.SENIM_META_VERIFY_TOKEN);
  const adminPasswordConfigured =
    !isPlaceholder(process.env.SENIM_ADMIN_PASSWORD) &&
    process.env.SENIM_ADMIN_PASSWORD !== DEFAULT_ADMIN_PASSWORD;
  const databaseConfigured = Boolean(
    process.env.DATABASE_URL?.trim() &&
      !process.env.DATABASE_URL?.includes("YOUR_PASSWORD"),
  );
  const rateLimitEnabled = process.env.SENIM_RATE_LIMIT_ENABLED !== "false";

  const warnings: string[] = [];

  if (!databaseConfigured) {
    warnings.push("DATABASE_URL looks incomplete.");
  }

  if (!sessionConfigured) {
    warnings.push("Session secret is weak or still uses a dev placeholder.");
  }

  if (!adminPasswordConfigured) {
    warnings.push("Admin password is still using a demo or placeholder value.");
  }

  if (!webhookConfigured) {
    warnings.push("Webhook secret is weak or not configured.");
  }

  if (isProduction && !metaVerifyConfigured) {
    warnings.push("Meta webhook verify token is not configured.");
  }

  if (isProduction && !publicBaseUrl) {
    warnings.push("Public base URL is empty in production mode.");
  }

  return {
    appName: "Senim Flow",
    version: "0.9.0",
    stageLabel: "Stage 15 / Real integrations",
    nodeEnv,
    isProduction,
    publicBaseUrl,
    secrets: {
      sessionConfigured,
      webhookConfigured,
      metaVerifyConfigured,
      adminPasswordConfigured,
    },
    databaseConfigured,
    rateLimitEnabled,
    readiness: {
      ok: warnings.length === 0,
      warnings,
    },
  };
}
