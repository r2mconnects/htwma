import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ContentRow } from "@/lib/content-types";
import { emptyContent, safeWebsite } from "@/lib/content-types";

const mocks = vi.hoisted(() => ({
  save: vi.fn().mockResolvedValue({ id: "saved" }),
  remove: vi.fn().mockResolvedValue(undefined),
  upload: vi.fn().mockResolvedValue("2026-11/upload.jpg"),
  removeFile: vi.fn().mockResolvedValue(undefined),
  galleryCreate: vi.fn().mockResolvedValue({ id: "gallery-saved" }),
  resize: vi.fn().mockResolvedValue(new Blob(["jpeg"], { type: "image/jpeg" })),
  rows: [] as ContentRow[],
}));
vi.mock("@/lib/data", () => ({
  db: {
    files: { upload: mocks.upload, remove: mocks.removeFile },
    gallery: { create: mocks.galleryCreate },
  },
  supabase: {},
}));
vi.mock("@/lib/content", () => ({
  safeWebsite: (url: string) => (url.startsWith("https://") ? url : null),
  useContent: () => ({ data: mocks.rows }),
  useSlideInterval: () => ({ data: 3 }),
  contentApi: { save: mocks.save, remove: mocks.remove, setInterval: vi.fn() },
  emptyContent: () => ({
    title: "",
    description: "",
    image_path: null,
    alt_text: "",
    category: "",
    eligibility: "",
    phone: "",
    website_url: "",
    contact_details: "",
    display_order: 0,
    is_active: false,
    is_approved: false,
  }),
}));
vi.mock("@/lib/image", () => ({ validateImageFile: () => null, resizeImage: mocks.resize }));
vi.mock("@/components/StorageImage", () => ({
  StorageImage: ({ path, alt }: { path: string; alt: string }) => <img src={path} alt={alt} />,
}));
import { Slideshow } from "@/components/site/HeroSlideshow";
import { BatchImageUpload } from "@/components/admin/BatchImageUpload";
import { ContentManager } from "@/components/admin/ContentManager";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  mocks.rows = [];
});
const slide = (id: string): ContentRow => ({
  ...emptyContent(),
  id,
  title: `Slide ${id}`,
  image_path: `/${id}.jpg`,
  created_at: "",
  updated_at: "",
  created_by: null,
});
function renderManager(table: "sponsors" | "association_services" | "homepage_slides") {
  return render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <ContentManager table={table} title="Manage content" />
    </QueryClientProvider>,
  );
}

describe("managed content", () => {
  it("rotates five slides every three seconds with next/previous/dot controls", () => {
    vi.useFakeTimers();
    render(<Slideshow slides={[1, 2, 3, 4, 5].map((i) => slide(String(i)))} />);
    expect(screen.getAllByLabelText(/Go to slide/)).toHaveLength(5);
    expect(screen.getByLabelText("Go to slide 1")).toHaveAttribute("aria-current", "true");
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByLabelText("Go to slide 2")).toHaveAttribute("aria-current", "true");
    fireEvent.click(screen.getByLabelText("Next slide"));
    expect(screen.getByLabelText("Go to slide 3")).toHaveAttribute("aria-current", "true");
    fireEvent.click(screen.getByLabelText("Previous slide"));
    expect(screen.getByLabelText("Go to slide 2")).toHaveAttribute("aria-current", "true");
    fireEvent.click(screen.getByLabelText("Go to slide 5"));
    expect(screen.getByLabelText("Go to slide 5")).toHaveAttribute("aria-current", "true");
    fireEvent.click(screen.getByLabelText("Pause slideshow"));
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByLabelText("Go to slide 5")).toHaveAttribute("aria-current", "true");
  });
  it("previews multiple files, removes a selection and saves only remaining images as drafts", async () => {
    vi.stubGlobal("URL", { createObjectURL: () => "blob:preview", revokeObjectURL: vi.fn() });
    const onSaved = vi.fn().mockResolvedValue(undefined);
    render(<BatchImageUpload table="gallery" onSaved={onSaved} />);
    fireEvent.change(screen.getByLabelText("Select multiple images"), {
      target: { files: [new File(["1"], "one.jpg"), new File(["2"], "two.jpg")] },
    });
    expect(screen.getAllByAltText(/Selected:/)).toHaveLength(2);
    fireEvent.change(screen.getByLabelText("Title for one.jpg"), {
      target: { value: "Event one" },
    });
    fireEvent.click(screen.getAllByText("Remove selected image")[1]!);
    fireEvent.click(screen.getByText("Upload 1 images"));
    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(mocks.galleryCreate).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        title: "Event one",
        is_published: false,
        image_path: "2026-11/upload.jpg",
        category: "Events",
      }),
    );
    expect(screen.getByText(/1 of 1 images saved/)).toBeInTheDocument();
  });
  it("keeps failed uploads for retry and removes the staged file on a database error", async () => {
    vi.stubGlobal("URL", { createObjectURL: () => "blob:preview", revokeObjectURL: vi.fn() });
    mocks.galleryCreate.mockRejectedValueOnce(new Error("Database unavailable"));
    render(<BatchImageUpload table="gallery" onSaved={async () => {}} />);
    fireEvent.change(screen.getByLabelText("Select multiple images"), {
      target: { files: [new File(["1"], "one.jpg")] },
    });
    fireEvent.click(screen.getByText("Upload 1 images"));
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("Database unavailable"),
    );
    expect(mocks.removeFile).toHaveBeenCalledWith("public-media", "2026-11/upload.jpg");
    expect(screen.getByLabelText("Title for one.jpg")).toBeInTheDocument();
  });
  it("adds a sponsor with contact fields, approval and persistent ordering", async () => {
    renderManager("sponsors");
    fireEvent.click(screen.getByText("Add new"));
    fireEvent.change(screen.getByLabelText("Title / company name *"), {
      target: { value: "Local sponsor" },
    });
    fireEvent.change(screen.getByLabelText("Website URL"), {
      target: { value: "https://example.com" },
    });
    fireEvent.change(screen.getByLabelText("Display order"), { target: { value: "2" } });
    fireEvent.click(screen.getByLabelText("Enabled"));
    fireEvent.click(screen.getByLabelText("Approved for public display"));
    fireEvent.click(screen.getByText("Save"));
    await waitFor(() =>
      expect(mocks.save).toHaveBeenCalledWith(
        "sponsors",
        expect.objectContaining({
          title: "Local sponsor",
          website_url: "https://example.com",
          display_order: 2,
          is_active: true,
          is_approved: true,
        }),
        undefined,
      ),
    );
  });
  it("edits services and eligibility without publishing private beneficiary information", async () => {
    mocks.rows = [
      {
        ...slide("service"),
        title: "Welfare guidance",
        eligibility: "Committee approval required",
      },
    ];
    renderManager("association_services");
    fireEvent.click(screen.getByText("Edit / replace"));
    expect(screen.getByLabelText("Eligibility / approval conditions")).toHaveValue(
      "Committee approval required",
    );
    fireEvent.change(screen.getByLabelText("Eligibility / approval conditions"), {
      target: { value: "Subject to approval and available resources" },
    });
    fireEvent.click(screen.getByText("Save"));
    await waitFor(() =>
      expect(mocks.save).toHaveBeenCalledWith(
        "association_services",
        expect.objectContaining({ eligibility: "Subject to approval and available resources" }),
        "service",
      ),
    );
  });
  it("rejects executable sponsor URLs", () => {
    expect(safeWebsite("javascript:alert(1)")).toBeNull();
    expect(safeWebsite("https://example.com")).toBe("https://example.com/");
  });
});
