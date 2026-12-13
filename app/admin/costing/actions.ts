"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function saveProductCost(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role,is_active")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.role !== "admin" || profile.is_active !== true) return;

  const productId = String(formData.get("product_id") || "");
  const materialCost = Number(formData.get("material_cost"));
  const laborCost = Number(formData.get("labor_cost"));
  const overheadCost = Number(formData.get("overhead_cost"));
  const effectiveDate = String(formData.get("effective_date") || "");
  const notes = String(formData.get("notes") || "").trim();

  if (!productId || !effectiveDate ||
      ![materialCost, laborCost, overheadCost].every(value => Number.isFinite(value) && value >= 0)) {
    throw new Error("Enter a valid date and non-negative cost amounts.");
  }

  const { error } = await supabase.from("product_costs").upsert({
    product_id: productId,
    material_cost: materialCost,
    labor_cost: laborCost,
    overhead_cost: overheadCost,
    effective_date: effectiveDate,
    notes: notes || null,
    created_by: user.id,
  }, { onConflict: "product_id,effective_date" });

  if (error) throw new Error(error.message);
  revalidatePath("/admin/costing");
  revalidatePath("/admin/reports");
}
