"use server";
import {revalidatePath} from "next/cache";
import {createClient} from "@/lib/supabase/server";
type PosInput={items:{product_id:string;quantity:number}[];customer_id?:string;payment_method:"Cash"|"Card"|"E-wallet";cash_received?:number};
export async function createPosSale(input:PosInput){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)return {error:"Please sign in again."};
 const {data:profile}=await supabase.from("profiles").select("role,is_active").eq("id",user.id).maybeSingle();
 if(profile?.role!=="admin"||profile.is_active!==true)return {error:"Administrator access required."};
 if(!input||!Array.isArray(input.items)||!input.items.length)return {error:"Your cart is empty."};
 if(!["Cash","Card","E-wallet"].includes(input.payment_method))return {error:"Choose a valid payment method."};
 const items=input.items.map(item=>({product_id:String(item.product_id),quantity:Number(item.quantity)}));
 if(items.some(item=>!item.product_id||!Number.isInteger(item.quantity)||item.quantity<1))return {error:"Please check the product quantities."};
 const {data,error}=await supabase.rpc("create_pos_sale",{p_items:items,p_customer_id:input.customer_id||null,p_payment_method:input.payment_method,p_cash_received:input.payment_method==="Cash"?Number(input.cash_received):null});
 if(error)return {error:error.message.replace(/^Error: /,"")};
 revalidatePath("/admin/pos");revalidatePath("/admin/sales");revalidatePath("/admin/inventory");revalidatePath("/admin/reports");revalidatePath("/admin");
 return {sale:data};
}
