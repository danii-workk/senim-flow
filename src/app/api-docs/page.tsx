import { ApiDocsClient } from "@/components/docs/api-docs-client";

export default function ApiDocsPage() {
  return (
    <main className="min-h-screen px-4 py-6 md:px-6 md:py-8">
      <div className="mx-auto max-w-[1400px]">
        <ApiDocsClient />
      </div>
    </main>
  );
}
