"use server";
import {createClient} from "@/lib/supabase/server";

export async function placeReservation(formData:FormData){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)return {error:"Please sign in to make a reservation."};
 let items:any[];
 try{items=JSON.parse(String(formData.get("items")||"[]"));}catch{return {error:"Reservation items are invalid."};}
 if(!Array.isArray(items)||!items.length)return {error:"Your reservation cart is empty."};
 const reservationAt=String(formData.get("reservation_at")||"");
 if(!reservationAt)return {error:"Please choose your reservation date and time."};
 const parsedDate=new Date(reservationAt);
 if(Number.isNaN(parsedDate.getTime())||parsedDate<=new Date())return {error:"Choose a future reservation date and time."};
 const phone=String(formData.get("contact_number")||"").trim();
 if(!phone)return {error:"Please enter your contact number."};
 const {data,error}=await supabase.rpc("place_customer_reservation",{
  p_items:items,p_reservation_at:parsedDate.toISOString(),p_contact_number:phone
 });
 if(error)return {error:error.message};
 return {order_number:data.order_number,total:data.total};
}
