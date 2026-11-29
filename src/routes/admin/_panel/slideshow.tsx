import { createFileRoute } from "@tanstack/react-router";
import { ContentManager } from "@/components/admin/ContentManager";
export const Route = createFileRoute("/admin/_panel/slideshow")({
  head: () => ({ meta: [{ title: "Homepage Slideshow — HTWMWA Admin" }] }),
  component: Page,
});
function Page() {
  return <ContentManager table="homepage_slides" title="Homepage Slideshow" />;
}
