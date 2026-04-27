import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  await prisma.$queryRaw`SELECT 1`;

  return NextResponse.json({
    ok: true,
    service: "senim-flow",
    version: "0.8.0",
    timestamp: new Date().toISOString(),
    database: "ok",
  });
}
