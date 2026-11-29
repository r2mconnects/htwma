import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/data";
import type { ContentTable, ContentInput, ContentRow, AssistanceRow } from "./content-types";
export * from "./content-types";
function check(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}
export const contentApi = {
  async list(table: ContentTable, publicOnly = false): Promise<ContentRow[]> {
    let query = supabase.from(table).select("*").order("display_order").order("created_at");
    if (publicOnly) query = query.eq("is_active", true).eq("is_approved", true);
    const { data, error } = await query;
    check(error);
    return data ?? [];
  },
  async save(table: ContentTable, input: ContentInput, id?: string) {
    // Allowlist editable fields; never resend IDs, ownership or audit timestamps.
    const clean: ContentInput = {
      title: input.title,
      description: input.description,
      image_path: input.image_path,
      alt_text: input.alt_text,
      category: input.category,
      eligibility: input.eligibility,
      phone: input.phone,
      website_url: input.website_url,
      contact_details: input.contact_details,
      display_order: input.display_order,
      is_active: input.is_active,
      is_approved: input.is_approved,
    };
    const query = id
      ? supabase.from(table).update(clean).eq("id", id)
      : supabase.from(table).insert(clean);
    const { data, error } = await query.select().single();
    check(error);
    return data!;
  },
  async remove(table: ContentTable, id: string) {
    const { error } = await supabase.from(table).delete().eq("id", id).select("id").single();
    check(error);
  },
  async interval() {
    const { data, error } = await supabase
      .from("slideshow_settings")
      .select("interval_seconds")
      .eq("id", "default")
      .single();
    check(error);
    return data!.interval_seconds;
  },
  async setInterval(seconds: number) {
    const { error } = await supabase
      .from("slideshow_settings")
      .update({ interval_seconds: seconds })
      .eq("id", "default")
      .select("id")
      .single();
    check(error);
  },
  async assistance(): Promise<AssistanceRow[]> {
    const { data, error } = await supabase
      .from("welfare_assistance_records")
      .select("*")
      .order("activity_date", { ascending: false });
    check(error);
    return data ?? [];
  },
  async saveAssistance(
    input: Pick<
      AssistanceRow,
      "title" | "member_id" | "private_notes" | "amount" | "activity_date" | "status"
    >,
    id?: string,
  ) {
    const query = id
      ? supabase.from("welfare_assistance_records").update(input).eq("id", id)
      : supabase.from("welfare_assistance_records").insert(input);
    const { error } = await query.select().single();
    check(error);
  },
  async removeAssistance(id: string) {
    const { error } = await supabase
      .from("welfare_assistance_records")
      .delete()
      .eq("id", id)
      .select("id")
      .single();
    check(error);
  },
};
export function useContent(table: ContentTable, publicOnly = false) {
  return useQuery({
    queryKey: ["content", table, publicOnly],
    queryFn: () => contentApi.list(table, publicOnly),
    refetchInterval: 15000,
  });
}
export function useSlideInterval() {
  return useQuery({
    queryKey: ["slide-interval"],
    queryFn: contentApi.interval,
    refetchInterval: 15000,
  });
}
