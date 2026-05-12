import { NextResponse } from "next/server";
import { getRuntimeConfig } from "@/lib/runtime-config";
import { getBaseUrl, getLanUrls } from "@/lib/server-access";

export async function GET(request: Request) {
  const runtime = getRuntimeConfig();
  const baseUrl = getBaseUrl(request);
  const url = new URL(request.url);
  const port = url.port || (url.protocol === "https:" ? "443" : "80");
  const lanUrls = getLanUrls(port);

  return NextResponse.json({
    appName: runtime.appName,
    version: runtime.version,
    stage: runtime.stageLabel,
    nodeEnv: runtime.nodeEnv,
    host: url.host,
    baseUrl,
    configuredBaseUrl: runtime.publicBaseUrl || null,
    openApiUrl: `${baseUrl}/api/openapi`,
    docsUrl: `${baseUrl}/api-docs`,
    healthUrl: `${baseUrl}/api/health`,
    readinessUrl: `${baseUrl}/api/readiness`,
    lanUrls,
    networkMode:
      url.hostname === "localhost" || url.hostname === "127.0.0.1" ? "local-only" : "network",
    readiness: runtime.readiness,
    security: {
      sessionConfigured: runtime.secrets.sessionConfigured,
      webhookConfigured: runtime.secrets.webhookConfigured,
      metaVerifyConfigured: runtime.secrets.metaVerifyConfigured,
      adminPasswordConfigured: runtime.secrets.adminPasswordConfigured,
      rateLimitEnabled: runtime.rateLimitEnabled,
    },
    timestamp: new Date().toISOString(),
  });
}
