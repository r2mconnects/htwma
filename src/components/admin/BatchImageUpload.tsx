import { useEffect, useState } from "react";
import { db } from "@/lib/data";
import { contentApi, emptyContent, type ContentTable } from "@/lib/content";
import { resizeImage, validateImageFile } from "@/lib/image";
import { GALLERY_CATEGORIES, type GalleryCategory } from "@/lib/data/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
interface PendingImage {
  id: string;
  file: File;
  title: string;
  description: string;
  alt: string;
  category: string;
  error: string;
}
function Preview({ file }: { file: File }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return (
    <img
      src={url || undefined}
      alt={`Selected: ${file.name}`}
      className="h-28 w-full rounded-lg object-contain bg-secondary"
    />
  );
}
export function BatchImageUpload({
  table,
  onSaved,
}: {
  table: ContentTable | "gallery";
  onSaved: () => Promise<unknown>;
}) {
  const [queue, setQueue] = useState<PendingImage[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [publish, setPublish] = useState(false);
  const [message, setMessage] = useState("");
  function patch(id: string, fields: Partial<PendingImage>) {
    setQueue((q) => q.map((item) => (item.id === id ? { ...item, ...fields } : item)));
  }
  async function submit() {
    if (busy) return;
    setBusy(true);
    setProgress(0);
    setMessage("");
    let succeeded = 0;
    for (const [index, item] of queue.entries()) {
      let uploaded: string | null = null;
      try {
        const invalid = validateImageFile(item.file);
        if (invalid) throw new Error(invalid);
        if (!item.title.trim()) throw new Error("Please enter a title");
        const blob = await resizeImage(item.file, 1600);
        uploaded = await db.files.upload("public-media", blob, "content.jpg");
        if (table === "gallery") {
          await db.gallery.create({
            title: item.title.trim(),
            caption: item.description.trim(),
            category: item.category as GalleryCategory,
            alt_text: item.alt.trim() || item.title.trim(),
            credit: "",
            image_path: uploaded,
            is_published: publish,
            display_order: (Date.now() % 1000000000) + index,
            event_date: null,
          });
        } else {
          await contentApi.save(table, {
            ...emptyContent(),
            title: item.title.trim(),
            description: item.description.trim(),
            alt_text: item.alt.trim() || item.title.trim(),
            category: item.category,
            image_path: uploaded,
            display_order: (Date.now() % 1000000000) + index,
            is_active: publish,
            is_approved: publish,
          });
        }
        uploaded = null;
        succeeded++;
        setQueue((q) => q.filter((entry) => entry.id !== item.id));
      } catch (error) {
        if (uploaded) await db.files.remove("public-media", uploaded).catch(() => undefined);
        patch(item.id, { error: error instanceof Error ? error.message : "Upload failed" });
      }
      setProgress(Math.round(((index + 1) / queue.length) * 100));
    }
    try {
      await onSaved();
    } catch {
      setMessage("Uploads saved, but refreshing the list failed. Refresh the page.");
    }
    setMessage(
      (m) =>
        m ||
        `${succeeded} of ${queue.length} images saved. Failed images remain below for correction or retry.`,
    );
    setBusy(false);
  }
  return (
    <section className="mb-8 rounded-2xl border bg-card p-5">
      <h2 className="text-lg font-bold text-navy">
        Upload multiple {table === "sponsors" ? "sponsor logos" : "images"}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Select photos, review each title and description, and remove unwanted images before
        uploading. Saved as drafts unless approved below.
      </p>
      <Input
        aria-label="Select multiple images"
        className="mt-4"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        disabled={busy}
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          setQueue((q) => [
            ...q,
            ...files.map((file) => ({
              id: crypto.randomUUID(),
              file,
              title: file.name.replace(/\.[^.]+$/, "").slice(0, 120),
              description: "",
              alt: "",
              category: table === "gallery" ? "Events" : "",
              error: validateImageFile(file) ?? "",
            })),
          ]);
          e.target.value = "";
        }}
      />
      {queue.length > 0 && (
        <>
          <div className="mt-4 grid max-h-[65vh] gap-4 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
            {queue.map((item) => (
              <div key={item.id} className="space-y-3 rounded-xl border p-3">
                <Preview file={item.file} />
                <Label>
                  Title
                  <Input
                    aria-label={`Title for ${item.file.name}`}
                    maxLength={120}
                    value={item.title}
                    disabled={busy}
                    onChange={(e) => patch(item.id, { title: e.target.value })}
                  />
                </Label>
                <Label>
                  Description
                  <Textarea
                    maxLength={table === "gallery" ? 500 : 3000}
                    value={item.description}
                    disabled={busy}
                    onChange={(e) => patch(item.id, { description: e.target.value })}
                  />
                </Label>
                <Label>
                  Alternative text
                  <Input
                    maxLength={200}
                    value={item.alt}
                    disabled={busy}
                    onChange={(e) => patch(item.id, { alt: e.target.value })}
                  />
                </Label>
                <Label>
                  Category
                  {table === "gallery" ? (
                    <select
                      className="block w-full rounded border p-2"
                      disabled={busy}
                      value={item.category}
                      onChange={(e) => patch(item.id, { category: e.target.value })}
                    >
                      {GALLERY_CATEGORIES.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  ) : (
                    <Input
                      maxLength={80}
                      value={item.category}
                      disabled={busy}
                      onChange={(e) => patch(item.id, { category: e.target.value })}
                    />
                  )}
                </Label>
                {item.error && (
                  <p role="alert" className="text-sm text-destructive">
                    {item.error}
                  </p>
                )}
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() => setQueue((q) => q.filter((v) => v.id !== item.id))}
                >
                  Remove selected image
                </Button>
              </div>
            ))}
          </div>
          <label className="my-4 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={publish}
              disabled={busy}
              onChange={(e) => setPublish(e.target.checked)}
            />{" "}
            I approve this content for public display (for slides, maximum 5 active)
          </label>
          <Button disabled={busy} onClick={() => void submit()}>
            {busy ? "Uploading…" : `Upload ${queue.length} images`}
          </Button>
        </>
      )}
      {(busy || progress > 0) && (
        <div className="mt-4">
          <progress aria-label="Upload progress" value={progress} max={100} className="w-full" />
          <p role="status">{progress}% processed</p>
        </div>
      )}
      {message && (
        <p role="status" className="mt-3 text-sm">
          {message}
        </p>
      )}
    </section>
  );
}
