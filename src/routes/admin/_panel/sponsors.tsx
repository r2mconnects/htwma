import { createFileRoute } from "@tanstack/react-router";
import { ContentManager } from "@/components/admin/ContentManager";
export const Route = createFileRoute("/admin/_panel/sponsors")({
  head: () => ({ meta: [{ title: "Sponsors — HTWMWA Admin" }] }),
  component: Page,
});
function Page() {
  return <ContentManager table="sponsors" title="Sponsors" />;
}
