"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    SwaggerUIBundle?: ((options: Record<string, unknown>) => unknown) & {
      presets?: { apis: unknown };
    };
    SwaggerUIStandalonePreset?: unknown;
    senimSwaggerMounted?: boolean;
  }
}

export function ApiDocsClient() {
  useEffect(() => {
    if (!document.getElementById("senim-swagger-css")) {
      const link = document.createElement("link");
      link.id = "senim-swagger-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/swagger-ui-dist@5/swagger-ui.css";
      document.head.appendChild(link);
    }

    const bundleScript = document.createElement("script");
    bundleScript.src = "https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js";
    bundleScript.async = true;

    const presetScript = document.createElement("script");
    presetScript.src = "https://unpkg.com/swagger-ui-dist@5/swagger-ui-standalone-preset.js";
    presetScript.async = true;

    document.body.appendChild(bundleScript);
    document.body.appendChild(presetScript);

    const timer = window.setInterval(() => {
      if (
        window.senimSwaggerMounted ||
        !window.SwaggerUIBundle ||
        !window.SwaggerUIBundle.presets ||
        !window.SwaggerUIStandalonePreset
      ) {
        return;
      }

      window.SwaggerUIBundle({
        url: "/api/openapi",
        dom_id: "#senim-swagger-root",
        deepLinking: true,
        presets: [window.SwaggerUIBundle.presets.apis, window.SwaggerUIStandalonePreset],
        defaultModelsExpandDepth: -1,
        docExpansion: "list",
      });

      window.senimSwaggerMounted = true;
      window.clearInterval(timer);
    }, 150);

    return () => {
      window.clearInterval(timer);
      bundleScript.remove();
      presetScript.remove();
      window.senimSwaggerMounted = false;
    };
  }, []);

  return (
    <div className="grid gap-4">
      <div className="panel-card rounded-[28px] p-5 md:p-6">
        <span className="theme-pill">Stage 8 - API & Network Readiness</span>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">
          Swagger / OpenAPI для Senim Flow
        </h1>
        <p className="section-caption mt-3 max-w-3xl">
          Здесь собрана серверная документация по auth, заказам, клиентам, support desk и
          техническим маршрутам. Теперь API можно читать, проверять и показывать команде как
          полноценную серверную часть продукта.
        </p>
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          <a
            className="bubble-button theme-button-secondary rounded-full px-4 py-2.5 font-semibold"
            href="/api/openapi"
            target="_blank"
            rel="noreferrer"
          >
            OpenAPI JSON
          </a>
          <a
            className="bubble-button theme-button-secondary rounded-full px-4 py-2.5 font-semibold"
            href="/api/server-info"
            target="_blank"
            rel="noreferrer"
          >
            Server info
          </a>
          <a
            className="bubble-button theme-button-secondary rounded-full px-4 py-2.5 font-semibold"
            href="/api/health"
            target="_blank"
            rel="noreferrer"
          >
            Health check
          </a>
        </div>
      </div>

      <div id="senim-swagger-root" className="panel-card rounded-[28px] p-2 md:p-4" />
    </div>
  );
}
