import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { db } from "@/lib/data";
import {
  contentApi,
  emptyContent,
  safeWebsite,
  useContent,
  useSlideInterval,
  type ContentTable,
  type ContentInput,
  type ContentRow,
} from "@/lib/content";
import { BatchImageUpload } from "./BatchImageUpload";
import {
  ImageInput,
  emptyImage,
  stageImageUpload,
  rollbackStagedUploads,
  finalizeStagedUploads,
  type ImageValue,
  type StagedUpload,
} from "./ImageInput";
import { StorageImage } from "@/components/StorageImage";
import { Slideshow } from "@/components/site/HeroSlideshow";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { PageHeader } from "./common";
export function ContentManager({ table, title }: { table: ContentTable; title: string }) {
  const query = useContent(table);
  const interval = useSlideInterval();
  const qc = useQueryClient();
  const [editing, setEditing] = useState<(ContentInput & { id?: string }) | null>(null);
  const [image, setImage] = useState<ImageValue>(emptyImage());
  const [busy, setBusy] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(false);
  const [seconds, setSeconds] = useState<number | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: ["content", table] });
  function edit(row?: ContentRow) {
    if (row) {
      const { id, created_at, updated_at, created_by, ...input } = row;
      setEditing({ ...input, id });
      setImage(emptyImage(row.image_path));
    } else {
      setEditing(emptyContent());
      setImage(emptyImage());
    }
    setError("");
  }
  function patch(fields: Partial<ContentInput>) {
    setEditing((s) => (s ? { ...s, ...fields } : null));
  }
  async function action(fn: () => Promise<unknown>) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await fn();
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save");
    } finally {
      setBusy(false);
    }
  }
  async function save() {
    if (!editing || processing || busy) return;
    await action(async () => {
      if (editing.website_url && !safeWebsite(editing.website_url))
        throw new Error("Use a complete http:// or https:// website URL.");
      let staged: StagedUpload[] = [];
      try {
        const upload = await stageImageUpload(image, "public-media", db.files.upload);
        staged = [upload];
        const { id, ...input } = editing;
        if (table === "homepage_slides" && !upload.nextPath)
          throw new Error("Choose a slide image");
        await contentApi.save(
          table,
          {
            ...input,
            title: input.title.trim(),
            alt_text: input.alt_text.trim() || input.title.trim(),
            image_path: upload.nextPath,
          },
          id,
        );
        staged = [];
        await finalizeStagedUploads([upload], db.files.remove);
        setEditing(null);
      } catch (e) {
        await rollbackStagedUploads(staged, db.files.remove);
        throw e;
      }
    });
  }
  const active = query.data?.filter((s) => s.is_active) ?? [];
  return (
    <div>
      <PageHeader
        title={title}
        description="Manage approved public content. Draft and disabled records are not visible to visitors."
        actions={<Button onClick={() => edit()}>Add new</Button>}
      />
      {error && (
        <p role="alert" className="mb-4 rounded border border-destructive p-4 text-destructive">
          {error}
        </p>
      )}
      {query.isError && <p role="alert">Could not load content: {query.error.message}</p>}
      {table === "homepage_slides" && (
        <section className="mb-6 space-y-4 rounded-2xl border bg-card p-5">
          <h2 className="font-bold">Slideshow settings · {active.length}/5 active</h2>
          <Label>
            Interval in seconds
            <Input
              type="number"
              min={1}
              max={60}
              value={seconds ?? interval.data ?? 3}
              onChange={(e) => setSeconds(Number(e.target.value))}
            />
          </Label>
          <Button
            disabled={busy}
            onClick={() =>
              void action(async () => {
                await contentApi.setInterval(seconds ?? interval.data ?? 3);
                await qc.invalidateQueries({ queryKey: ["slide-interval"] });
              })
            }
          >
            Save interval
          </Button>
          <Button variant="outline" className="ml-3" onClick={() => setPreview((v) => !v)}>
            Preview slideshow (including active drafts)
          </Button>
          {preview && (
            <Slideshow
              slides={active}
              seconds={seconds ?? interval.data ?? 3}
              className="h-80 rounded-xl"
            />
          )}
          <p className="text-xs text-muted-foreground">
            Enable a draft, preview it here, then check “Approved for public display” and save to
            publish. Disable another slide before enabling a sixth.
          </p>
        </section>
      )}
      {editing && (
        <form
          className="mb-8 space-y-4 rounded-2xl border bg-card p-6"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          <h2 className="text-xl font-bold">
            {editing.id ? "Edit" : "Add"} {table === "sponsors" ? "sponsor" : "content"}
          </h2>
          <ImageInput
            label={table === "sponsors" ? "Sponsor logo" : "Image"}
            bucket="public-media"
            value={image}
            onChange={setImage}
            onBusyChange={setProcessing}
            disabled={busy}
            aspect="wide"
            maxSize={1600}
          />
          <Label>
            Title / company name *
            <Input
              required
              maxLength={120}
              value={editing.title}
              onChange={(e) => patch({ title: e.target.value })}
            />
          </Label>
          <Label>
            Description
            <Textarea
              maxLength={3000}
              value={editing.description}
              onChange={(e) => patch({ description: e.target.value })}
            />
          </Label>
          <Label>
            Alternative text
            <Input
              maxLength={200}
              value={editing.alt_text}
              onChange={(e) => patch({ alt_text: e.target.value })}
            />
          </Label>
          <Label>
            Category
            <Input
              maxLength={80}
              value={editing.category}
              onChange={(e) => patch({ category: e.target.value })}
            />
          </Label>
          {table === "sponsors" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Label>
                Phone
                <Input
                  type="tel"
                  maxLength={40}
                  value={editing.phone}
                  onChange={(e) => patch({ phone: e.target.value })}
                />
              </Label>
              <Label>
                Website URL
                <Input
                  type="url"
                  value={editing.website_url}
                  onChange={(e) => patch({ website_url: e.target.value })}
                />
              </Label>
              <Label>
                Contact details
                <Textarea
                  maxLength={1000}
                  value={editing.contact_details}
                  onChange={(e) => patch({ contact_details: e.target.value })}
                />
              </Label>
            </div>
          )}
          {(table === "association_services" || table === "welfare_announcements") && (
            <>
              <p className="text-sm text-muted-foreground">
                Public information only. Do not include beneficiary names, contact details, private
                financial records or guaranteed benefits.
              </p>
              <Label>
                Eligibility / approval conditions
                <Textarea
                  maxLength={2000}
                  value={editing.eligibility}
                  onChange={(e) => patch({ eligibility: e.target.value })}
                />
              </Label>
            </>
          )}
          <Label>
            Display order
            <Input
              type="number"
              min={0}
              required
              value={editing.display_order}
              onChange={(e) => patch({ display_order: Number(e.target.value) })}
            />
          </Label>
          <label className="flex gap-2">
            <input
              type="checkbox"
              checked={editing.is_active}
              onChange={(e) => patch({ is_active: e.target.checked })}
            />
            Enabled
          </label>
          <label className="flex gap-2">
            <input
              type="checkbox"
              checked={editing.is_approved}
              onChange={(e) => patch({ is_approved: e.target.checked })}
            />
            Approved for public display
          </label>
          <div className="flex gap-3">
            <Button type="submit" disabled={busy || processing}>
              {busy ? "Saving…" : "Save"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={busy || processing}
              onClick={() => setEditing(null)}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
      <BatchImageUpload table={table} onSaved={refresh} />
      {query.isPending && <p role="status">Loading…</p>}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {query.data?.map((row) => (
          <article key={row.id} className="overflow-hidden rounded-2xl border bg-card shadow-sm">
            {row.image_path && (
              <StorageImage
                bucket="public-media"
                path={row.image_path}
                alt={row.alt_text || row.title}
                className={table === "sponsors" ? "h-40 w-full object-contain" : "h-40 w-full"}
              />
            )}
            <div className="space-y-3 p-5">
              <p className="text-xs text-muted-foreground">
                Order {row.display_order} · {row.is_active ? "Enabled" : "Disabled"} ·{" "}
                {row.is_approved ? "Approved" : "Draft"}
              </p>
              <h2 className="font-bold text-navy">{row.title}</h2>
              <p className="line-clamp-3 text-sm">{row.description}</p>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" disabled={busy} onClick={() => edit(row)}>
                  Edit / replace
                </Button>
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() =>
                    void action(() =>
                      contentApi.save(table, { ...row, is_active: !row.is_active }, row.id),
                    )
                  }
                >
                  {row.is_active ? "Disable" : "Enable"}
                </Button>
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() => {
                    if (confirm(`Delete ${row.title}?`))
                      void action(async () => {
                        await contentApi.remove(table, row.id);
                        if (row.image_path) await db.files.remove("public-media", row.image_path);
                      });
                  }}
                >
                  Delete
                </Button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
