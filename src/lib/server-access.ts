import { networkInterfaces } from "node:os";

export function getBaseUrl(request: Request) {
  const url = new URL(request.url);
  const forwardedProto = request.headers.get("x-forwarded-proto");
  const protocol = forwardedProto || url.protocol.replace(":", "");
  return `${protocol}://${url.host}`;
}

export function getLanUrls(port: string) {
  const interfaces = networkInterfaces();
  const urls = new Set<string>();

  Object.values(interfaces)
    .flat()
    .filter((details): details is NonNullable<typeof details> => Boolean(details))
    .forEach((details) => {
      if (details.family === "IPv4" && !details.internal) {
        urls.add(`http://${details.address}:${port}`);
      }
    });

  return [...urls];
}
