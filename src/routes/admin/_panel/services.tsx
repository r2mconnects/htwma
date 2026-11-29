import { createFileRoute } from "@tanstack/react-router";
import { ContentManager } from "@/components/admin/ContentManager";
export const Route = createFileRoute("/admin/_panel/services")({
  head: () => ({ meta: [{ title: "Services & Welfare Management — HTWMWA Admin" }] }),
  component: Page,
});
function Page() {
  return <ContentManager table="association_services" title="Services & Welfare Management" />;
}
