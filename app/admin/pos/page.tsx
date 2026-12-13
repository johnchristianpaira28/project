import {createClient} from "@/lib/supabase/server";
import {PosTerminal} from "./pos-terminal";
export const dynamic="force-dynamic";
export default async function PosPage(){
 const supabase=await createClient();
 const [{data:products,error},{data:customers}]=await Promise.all([
  supabase.from("products").select("id,name,price,stock_quantity,image_url,categories(name)").eq("is_active",true).gt("stock_quantity",0).order("name"),
  supabase.from("profiles").select("id,full_name").eq("role","customer").eq("is_active",true).order("full_name").limit(1000)
 ]);
 if(error)return <div className="rounded-xl border border-rose-200 bg-white p-6 text-sm text-rose-700">Unable to load the POS product catalog: {error.message}</div>;
 return <PosTerminal products={(products??[]).map((p:any)=>({...p,category:p.categories?.name??"Furniture"}))} customers={customers??[]}/>;
}
