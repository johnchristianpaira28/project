"use server";
import {revalidatePath} from "next/cache";
import {createClient} from "@/lib/supabase/server";

export async function createSupplier(formData:FormData){
 const name=String(formData.get("name")||"").trim();
 if(!name)return;
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user)return;
 const {error}=await supabase.from("suppliers").insert({name,contact_name:String(formData.get("contact_name")||"").trim()||null,email:String(formData.get("email")||"").trim()||null,phone:String(formData.get("phone")||"").trim()||null,status:"active"});
 if(error)throw new Error(error.message); revalidatePath("/manufacturing"); revalidatePath("/erp");
}
export async function createRawMaterial(formData:FormData){
 const sku=String(formData.get("sku")||"").trim(),name=String(formData.get("name")||"").trim();
 if(!sku||!name)return;
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user)return;
 const {data,error}=await supabase.from("raw_materials").insert({sku,name,unit:String(formData.get("unit")||"pcs"),reorder_level:Number(formData.get("reorder_level")||0),unit_cost:Number(formData.get("unit_cost")||0)}).select("id").single();
 if(error)throw new Error(error.message);
 const inventory=await supabase.from("material_inventory").insert({material_id:data.id,quantity_on_hand:Number(formData.get("quantity_on_hand")||0)});
 if(inventory.error)throw new Error(inventory.error.message); revalidatePath("/manufacturing"); revalidatePath("/erp");
}
export async function createProductionOrder(formData:FormData){
 const product_name=String(formData.get("product_name")||"").trim(),quantity_planned=Number(formData.get("quantity_planned")||0);
 if(!product_name||!Number.isInteger(quantity_planned)||quantity_planned<1)return;
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user)return;
 const production_number="MO-"+Date.now().toString().slice(-8);
 const {error}=await supabase.from("production_orders").insert({production_number,product_name,quantity_planned,priority:String(formData.get("priority")||"normal"),due_date:String(formData.get("due_date")||"")||null,created_by:user.id});
 if(error)throw new Error(error.message); revalidatePath("/manufacturing"); revalidatePath("/erp");
}
