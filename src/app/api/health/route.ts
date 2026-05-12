import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getRuntimeConfig } from "@/lib/runtime-config";

export async function GET() {
  const runtime = getRuntimeConfig();
  const startedAt = Date.now();

  await prisma.$queryRaw`SELECT 1`;
  const dbLatencyMs = Date.now() - startedAt;

  return NextResponse.json({
    ok: runtime.readiness.ok,
    service: runtime.appName,
    version: runtime.version,
    stage: runtime.stageLabel,
    timestamp: new Date().toISOString(),
    nodeEnv: runtime.nodeEnv,
    database: {
      ok: true,
      latencyMs: dbLatencyMs,
    },
    readiness: runtime.readiness,
    security: {
      sessionConfigured: runtime.secrets.sessionConfigured,
      webhookConfigured: runtime.secrets.webhookConfigured,
      metaVerifyConfigured: runtime.secrets.metaVerifyConfigured,
      adminPasswordConfigured: runtime.secrets.adminPasswordConfigured,
      rateLimitEnabled: runtime.rateLimitEnabled,
    },
  });
}
