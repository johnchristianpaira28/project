"use server";
import {createClient} from "@/lib/supabase/server";
export async function placeOrder(formData:FormData){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)return {error:"Please sign in to place an order."};
 let items:any[];try{items=JSON.parse(String(formData.get("items")||"[]"));}catch{return {error:"Cart data is invalid."};}
 if(!Array.isArray(items)||!items.length)return {error:"Your cart is empty."};
 const delivery=String(formData.get("delivery_address")||"").trim(),phone=String(formData.get("contact_number")||"").trim(),payment=String(formData.get("payment_method")||"Cash on Delivery");
 const {data,error}=await supabase.rpc("place_customer_order",{p_items:items,p_delivery_address:delivery,p_contact_number:phone,p_payment_method:payment});
 if(error)return {error:error.message};return {order_number:data.order_number,total:data.total};
}
