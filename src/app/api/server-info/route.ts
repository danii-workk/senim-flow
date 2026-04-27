import { NextResponse } from "next/server";
import { getBaseUrl, getLanUrls } from "@/lib/server-access";

export async function GET(request: Request) {
  const baseUrl = getBaseUrl(request);
  const url = new URL(request.url);
  const port = url.port || (url.protocol === "https:" ? "443" : "80");
  const lanUrls = getLanUrls(port);

  return NextResponse.json({
    host: url.host,
    baseUrl,
    openApiUrl: `${baseUrl}/api/openapi`,
    docsUrl: `${baseUrl}/api-docs`,
    healthUrl: `${baseUrl}/api/health`,
    lanUrls,
    networkMode:
      url.hostname === "localhost" || url.hostname === "127.0.0.1" ? "local-only" : "network",
    timestamp: new Date().toISOString(),
  });
}
