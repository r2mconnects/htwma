import { createFileRoute } from "@tanstack/react-router";
import { ContentManager } from "@/components/admin/ContentManager";
export const Route = createFileRoute("/admin/_panel/welfare-announcements")({
  head: () => ({ meta: [{ title: "Welfare Announcements — HTWMWA Admin" }] }),
  component: Page,
});
function Page() {
  return <ContentManager table="welfare_announcements" title="Welfare Announcements" />;
}
