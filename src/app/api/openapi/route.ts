import { NextResponse } from "next/server";
import { buildOpenApiSpec } from "@/lib/openapi";
import { getBaseUrl, getLanUrls } from "@/lib/server-access";

export async function GET(request: Request) {
  const baseUrl = getBaseUrl(request);
  const url = new URL(request.url);
  const port = url.port || (url.protocol === "https:" ? "443" : "80");
  const lanUrls = getLanUrls(port);

  const spec = buildOpenApiSpec([
    { url: baseUrl, description: "Текущий адрес сервера" },
    ...lanUrls.map((lanUrl) => ({
      url: lanUrl,
      description: "LAN/IP доступ к Senim Flow",
    })),
  ]);

  return NextResponse.json(spec, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
