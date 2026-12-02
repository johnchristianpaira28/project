"use server";
import {revalidatePath} from "next/cache";
import {createClient} from "@/lib/supabase/server";

export async function createDriver(formData:FormData){
 const full_name=String(formData.get("full_name")||"").trim(); if(!full_name)return;
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user)return;
 const {error}=await supabase.from("drivers").insert({full_name,phone:String(formData.get("phone")||"").trim()||null,license_number:String(formData.get("license_number")||"").trim()||null,status:"available"});
 if(error)throw new Error(error.message); revalidatePath("/logistics"); revalidatePath("/erp");
}
export async function createVehicle(formData:FormData){
 const plate_number=String(formData.get("plate_number")||"").trim().toUpperCase(); if(!plate_number)return;
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user)return;
 const {error}=await supabase.from("vehicles").insert({plate_number,vehicle_type:String(formData.get("vehicle_type")||"delivery van"),capacity_kg:Number(formData.get("capacity_kg")||0)||null,status:"available"});
 if(error)throw new Error(error.message); revalidatePath("/logistics"); revalidatePath("/erp");
}
export async function createDelivery(formData:FormData){
 const customer_name=String(formData.get("customer_name")||"").trim(),address=String(formData.get("address")||"").trim(); if(!customer_name||!address)return;
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user)return;
 const {error}=await supabase.from("deliveries").insert({delivery_number:"DL-"+Date.now().toString().slice(-8),customer_name,address,contact_phone:String(formData.get("contact_phone")||"").trim()||null,scheduled_at:String(formData.get("scheduled_at")||"")?new Date(String(formData.get("scheduled_at"))).toISOString():null,status:String(formData.get("scheduled_at")||"")?"scheduled":"pending",created_by:user.id});
 if(error)throw new Error(error.message); revalidatePath("/logistics"); revalidatePath("/erp");
}
export async function updateDeliveryStatus(formData:FormData){
 const id=String(formData.get("delivery_id")||""),status=String(formData.get("status")||""); if(!id||!["pending","scheduled","out_for_delivery","delivered","failed","rescheduled","cancelled"].includes(status))return;
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user)return;
 const {error}=await supabase.from("deliveries").update({status,delivered_at:status==="delivered"?new Date().toISOString():null}).eq("id",id);
 if(error)throw new Error(error.message);
 const event=await supabase.from("delivery_events").insert({delivery_id:id,status,message:"Status updated to "+status.replaceAll("_"," "),recorded_by:user.id});
 if(event.error)throw new Error(event.error.message); revalidatePath("/logistics"); revalidatePath("/erp");
}

export async function assignDeliveryResources(formData:FormData){
 const id=String(formData.get("delivery_id")||""),driver_id=String(formData.get("driver_id")||""),vehicle_id=String(formData.get("vehicle_id")||"");
 if(!id)return;
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user)return;
 const {error}=await supabase.from("deliveries").update({driver_id:driver_id||null,vehicle_id:vehicle_id||null,status:"scheduled"}).eq("id",id);
 if(error)throw new Error(error.message);
 if(driver_id){const d=await supabase.from("drivers").update({status:"assigned"}).eq("id",driver_id);if(d.error)throw new Error(d.error.message);}
 if(vehicle_id){const v=await supabase.from("vehicles").update({status:"assigned"}).eq("id",vehicle_id);if(v.error)throw new Error(v.error.message);}
 const event=await supabase.from("delivery_events").insert({delivery_id:id,status:"scheduled",message:"Driver and vehicle assignment saved",recorded_by:user.id});
 if(event.error)throw new Error(event.error.message); revalidatePath("/logistics"); revalidatePath("/erp");
}
