import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getRuntimeConfig } from "@/lib/runtime-config";

export async function GET() {
  const runtime = getRuntimeConfig();
  const startedAt = Date.now();

  try {
    await prisma.$queryRaw`SELECT 1`;
    const dbLatencyMs = Date.now() - startedAt;
    const ready = runtime.readiness.ok;

    return NextResponse.json(
      {
        ok: ready,
        ready,
        stage: runtime.stageLabel,
        nodeEnv: runtime.nodeEnv,
        timestamp: new Date().toISOString(),
        database: {
          ok: true,
          latencyMs: dbLatencyMs,
        },
        readiness: runtime.readiness,
      },
      {
        status: ready ? 200 : 503,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        ready: false,
        stage: runtime.stageLabel,
        nodeEnv: runtime.nodeEnv,
        timestamp: new Date().toISOString(),
        database: {
          ok: false,
          latencyMs: Date.now() - startedAt,
          error: error instanceof Error ? error.message : "Database check failed",
        },
        readiness: runtime.readiness,
      },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }
}
