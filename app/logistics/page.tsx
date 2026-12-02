import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import {ErpShell,Metric,DataTable} from "@/components/erp-shell";
export default async function LogisticsPage(){
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user)redirect("/auth/login");
 const [{data:members},{data:profile}]=await Promise.all([supabase.from("org_members").select("role,organizations(slug)").eq("user_id",user.id),supabase.from("profiles").select("role").eq("id",user.id).maybeSingle()]);
 const allowed=members?.some((m:any)=>["owner","super_admin","manager","staff","viewer"].includes(m.role)&&(m.organizations as any)?.slug==="logistics");
 const owner=members?.some((m:any)=>["owner","super_admin"].includes(m.role)&&(m.organizations as any)?.slug==="company-owner");
 if(!allowed&&!owner&&profile?.role!=="admin")redirect("/retail");
 const [deliveries,drivers,vehicles,done]=await Promise.all([supabase.from("deliveries").select("delivery_number,customer_name,address,status,scheduled_at,driver_id,vehicle_id").order("scheduled_at",{ascending:true}).limit(25),supabase.from("drivers").select("full_name,phone,status").order("full_name"),supabase.from("vehicles").select("plate_number,vehicle_type,status").order("plate_number"),supabase.from("deliveries").select("id",{count:"exact",head:true}).eq("status","delivered")]);
 return <ErpShell title="Furniture Delivery & Logistics" description="Schedule customer deliveries, assign drivers and vehicles, and track dispatch through delivery completion.">
 <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Delivery records" value={deliveries.data?.length??0}/><Metric label="Completed deliveries" value={done.count??0}/><Metric label="Drivers" value={drivers.data?.length??0}/><Metric label="Vehicles" value={vehicles.data?.length??0}/></div>
 <div className="mt-8"><h2 className="mb-3 text-xl font-bold">Delivery schedule</h2><DataTable headers={["Delivery #","Customer","Address","Status","Scheduled"]} rows={(deliveries.data??[]).map((r:any)=>[r.delivery_number,r.customer_name,r.address,r.status,r.scheduled_at?new Date(r.scheduled_at).toLocaleString("en-PH"):"Not scheduled"])} empty="No delivery jobs scheduled."/></div>
 <div className="mt-8 grid gap-6 lg:grid-cols-2"><section><h2 className="mb-3 text-xl font-bold">Drivers</h2><DataTable headers={["Driver","Phone","Availability"]} rows={(drivers.data??[]).map((r:any)=>[r.full_name,r.phone??"",r.status])} empty="No drivers registered."/></section><section><h2 className="mb-3 text-xl font-bold">Vehicles</h2><DataTable headers={["Plate number","Vehicle","Status"]} rows={(vehicles.data??[]).map((r:any)=>[r.plate_number,r.vehicle_type,r.status])} empty="No vehicles registered."/></section></div>
 </ErpShell>;
}
