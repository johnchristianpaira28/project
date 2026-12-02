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

export async function createPurchaseOrder(formData:FormData){
 const supplier_id=String(formData.get("supplier_id")||""),material_id=String(formData.get("material_id")||""),quantity=Number(formData.get("quantity")||0),unit_cost=Number(formData.get("unit_cost")||0);
 if(!supplier_id||!material_id||quantity<=0||unit_cost<0)return;
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user)return;
 const po_number="PO-"+Date.now().toString().slice(-8);
 const {data,error}=await supabase.from("purchase_orders").insert({po_number,supplier_id,status:"ordered",ordered_at:new Date().toISOString(),expected_at:String(formData.get("expected_at")||"")||null,created_by:user.id}).select("id").single();
 if(error)throw new Error(error.message);
 const item=await supabase.from("purchase_order_items").insert({purchase_order_id:data.id,material_id,quantity,unit_cost});
 if(item.error)throw new Error(item.error.message); revalidatePath("/manufacturing");
}
export async function recordQualityCheck(formData:FormData){
 const production_order_id=String(formData.get("production_order_id")||""),result=String(formData.get("result")||"");
 if(!production_order_id||!["pass","fail","rework"].includes(result))return;
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user)return;
 const {error}=await supabase.from("quality_checks").insert({production_order_id,result,notes:String(formData.get("notes")||"").trim()||null,inspector_id:user.id});
 if(error)throw new Error(error.message); revalidatePath("/manufacturing"); revalidatePath("/erp");
}

export async function updateProductionStatus(formData:FormData){
 const id=String(formData.get("production_order_id")||""),status=String(formData.get("status")||"");
 if(!id||!["planned","materials_ready","in_progress","quality_check","completed","cancelled"].includes(status))return;
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user)return;
 const {data:current,error:readError}=await supabase.from("production_orders").select("quantity_planned").eq("id",id).single();
 if(readError)throw new Error(readError.message);
 const {error}=await supabase.from("production_orders").update({status,quantity_completed:status==="completed"?current.quantity_planned:undefined}).eq("id",id);
 if(error)throw new Error(error.message); revalidatePath("/manufacturing"); revalidatePath("/erp");
}
