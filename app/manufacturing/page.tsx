import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import {ErpShell,Metric,DataTable} from "@/components/erp-shell";
export default async function ManufacturingPage(){
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user) redirect("/auth/login");
 const [{data:members},{data:profile}]=await Promise.all([supabase.from("org_members").select("role,organizations(slug)").eq("user_id",user.id),supabase.from("profiles").select("role").eq("id",user.id).maybeSingle()]);
 const allowed=members?.some((m:any)=>["owner","super_admin","manager","staff","viewer"].includes(m.role)&&(m.organizations as any)?.slug==="manufacturing");
 const owner=members?.some((m:any)=>["owner","super_admin"].includes(m.role)&&(m.organizations as any)?.slug==="company-owner");
 if(!allowed&&!owner&&profile?.role!=="admin")redirect("/retail");
 const [materials,suppliers,orders,purchases,checks]=await Promise.all([
 supabase.from("raw_materials").select("id,sku,name,unit,reorder_level,unit_cost").order("name"),
 supabase.from("suppliers").select("id,name,status").order("name"),
 supabase.from("production_orders").select("production_number,product_name,quantity_planned,quantity_completed,status,priority,due_date").order("created_at",{ascending:false}).limit(12),
 supabase.from("purchase_orders").select("po_number,status,expected_at").order("created_at",{ascending:false}).limit(8),
 supabase.from("quality_checks").select("result")
 ]);
 return <ErpShell title="Furniture Manufacturing" description="Manage suppliers, raw-material stock, purchase orders, production work orders and quality checks.">
 <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Raw materials" value={materials.data?.length??0}/><Metric label="Suppliers" value={suppliers.data?.length??0}/><Metric label="Production orders" value={orders.data?.length??0}/><Metric label="Quality checks" value={checks.data?.length??0}/></div>
 <div className="mt-8"><h2 className="mb-3 text-xl font-bold">Production work orders</h2><DataTable headers={["Work order","Furniture","Planned","Completed","Status","Priority","Due"]} rows={(orders.data??[]).map((r:any)=>[r.production_number,r.product_name,String(r.quantity_planned),String(r.quantity_completed),r.status,r.priority,r.due_date??""]) } empty="No production orders created yet."/></div>
 <div className="mt-8 grid gap-6 lg:grid-cols-2"><section><h2 className="mb-3 text-xl font-bold">Raw material catalog</h2><DataTable headers={["SKU","Material","Unit","Reorder at","Unit cost"]} rows={(materials.data??[]).map((r:any)=>[r.sku,r.name,r.unit,String(r.reorder_level,""),"₱"+Number(r.unit_cost).toLocaleString("en-PH")])} empty="No raw materials added."/></section><section><h2 className="mb-3 text-xl font-bold">Purchase orders</h2><DataTable headers={["PO number","Status","Expected"]} rows={(purchases.data??[]).map((r:any)=>[r.po_number,r.status,r.expected_at??""])} empty="No purchase orders."/></section></div>
 <div className="mt-8"><h2 className="mb-3 text-xl font-bold">Supplier directory</h2><DataTable headers={["Supplier","Status"]} rows={(suppliers.data??[]).map((r:any)=>[r.name,r.status])} empty="No suppliers added."/></div>
 </ErpShell>;
}
