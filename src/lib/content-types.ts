export type ContentTable =
  "homepage_slides" | "sponsors" | "association_services" | "welfare_announcements";
export type ContentRow = {
  id: string;
  title: string;
  description: string;
  image_path: string | null;
  alt_text: string;
  category: string;
  eligibility: string;
  phone: string;
  website_url: string;
  contact_details: string;
  display_order: number;
  is_active: boolean;
  is_approved: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};
export type ContentInput = Omit<ContentRow, "id" | "created_at" | "updated_at" | "created_by">;
export type AssistanceRow = {
  id: string;
  member_id: string | null;
  title: string;
  private_notes: string;
  amount: number;
  activity_date: string;
  status: "pending" | "approved" | "completed" | "declined";
  recorded_by: string | null;
  created_at: string;
  updated_at: string;
};
export function emptyContent(): ContentInput {
  return {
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
  };
}
export function safeWebsite(url: string): string | null {
  try {
    const parsed = new URL(url);
    return ["https:", "http:"].includes(parsed.protocol) ? parsed.href : null;
  } catch {
    return null;
  }
}
