import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { contentApi, type AssistanceRow } from "@/lib/content";
import { useMembers } from "@/lib/data/hooks";
import { PageHeader } from "@/components/admin/common";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/admin/_panel/assistance")({
  head: () => ({ meta: [{ title: "Private Assistance Records — HTWMWA" }] }),
  component: Page,
});
type Form = Pick<
  AssistanceRow,
  "title" | "member_id" | "private_notes" | "amount" | "activity_date" | "status"
> & { id?: string };
const fresh = (): Form => ({
  title: "",
  member_id: null,
  private_notes: "",
  amount: 0,
  activity_date: new Date().toISOString().slice(0, 10),
  status: "pending",
});
function Page() {
  const query = useQuery({ queryKey: ["private-assistance"], queryFn: contentApi.assistance });
  const members = useMembers();
  const qc = useQueryClient();
  const [form, setForm] = useState<Form | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  function patch(fields: Partial<Form>) {
    setForm((s) => (s ? { ...s, ...fields } : null));
  }
  async function act(fn: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await fn();
      await qc.invalidateQueries({ queryKey: ["private-assistance"] });
      setForm(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save record");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <PageHeader
        title="Private Assistance Records"
        description="Confidential admin-only records. Beneficiary details and financial information are never displayed on the public website."
        actions={<Button onClick={() => setForm(fresh())}>Record assistance</Button>}
      />
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      {query.isError && <p role="alert">{query.error.message}</p>}
      {form && (
        <form
          className="mb-8 space-y-4 rounded-2xl border bg-card p-6"
          onSubmit={(e) => {
            e.preventDefault();
            const { id, ...input } = form;
            void act(() => contentApi.saveAssistance(input, id));
          }}
        >
          <Label>
            Activity title
            <Input
              required
              maxLength={120}
              value={form.title}
              onChange={(e) => patch({ title: e.target.value })}
            />
          </Label>
          <Label>
            Member (optional)
            <select
              className="block w-full rounded border p-2"
              value={form.member_id ?? ""}
              onChange={(e) => patch({ member_id: e.target.value || null })}
            >
              <option value="">Community / unlinked</option>
              {members.data?.map((m) => (
                <option value={m.id} key={m.id}>
                  {m.member_number} — {m.full_name}
                </option>
              ))}
            </select>
          </Label>
          <Label>
            Private notes
            <Textarea
              maxLength={5000}
              value={form.private_notes}
              onChange={(e) => patch({ private_notes: e.target.value })}
            />
          </Label>
          <Label>
            Amount (INR)
            <Input
              type="number"
              min={0}
              step="0.01"
              required
              value={form.amount}
              onChange={(e) => patch({ amount: Number(e.target.value) })}
            />
          </Label>
          <Label>
            Activity date
            <Input
              type="date"
              required
              value={form.activity_date}
              onChange={(e) => patch({ activity_date: e.target.value })}
            />
          </Label>
          <Label>
            Status
            <select
              className="block w-full rounded border p-2"
              value={form.status}
              onChange={(e) => patch({ status: e.target.value as AssistanceRow["status"] })}
            >
              {["pending", "approved", "completed", "declined"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Label>
          <div className="flex gap-3">
            <Button disabled={busy} type="submit">
              Save confidential record
            </Button>
            <Button disabled={busy} type="button" variant="outline" onClick={() => setForm(null)}>
              Cancel
            </Button>
          </div>
        </form>
      )}
      <div className="space-y-4">
        {query.data?.map((r) => (
          <article className="rounded-xl border bg-card p-5" key={r.id}>
            <h2 className="font-bold">{r.title}</h2>
            <p className="text-sm">
              {r.activity_date} · {r.status} · ₹{r.amount}
            </p>
            <p className="my-3 whitespace-pre-line text-sm">{r.private_notes}</p>
            <div className="flex gap-3">
              <Button variant="outline" disabled={busy} onClick={() => setForm(r)}>
                Edit
              </Button>
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => {
                  if (confirm("Delete this private record?"))
                    void act(() => contentApi.removeAssistance(r.id));
                }}
              >
                Delete
              </Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
