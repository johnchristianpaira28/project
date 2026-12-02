import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ErpShell,Metric } from "@/components/erp-shell";

const money=(n:number)=>new Intl.NumberFormat("en-PH",{style:"currency",currency:"PHP",maximumFractionDigits:0}).format(n);
export default async function OwnerDashboard(){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/auth/login");
 const [{data:members},{data:profile}]=await Promise.all([
  supabase.from("org_members").select("role,organizations(slug)").eq("user_id",user.id),
  supabase.from("profiles").select("role").eq("id",user.id).maybeSingle()
 ]);
 const owner=members?.some((m:any)=>["owner","super_admin"].includes(m.role)&&(m.organizations as any)?.slug==="company-owner");
 if(!owner&&profile?.role!=="admin") redirect("/retail");
 const [orders,products,production,deliveries,vehicles,suppliers,materials,transactions,completedDeliveries,completedProduction]=await Promise.all([
  supabase.from("orders").select("id",{count:"exact",head:true}),
  supabase.from("products").select("id,stock_quantity",{count:"exact"}),
  supabase.from("production_orders").select("id,quantity_completed",{count:"exact"}),
  supabase.from("deliveries").select("id",{count:"exact",head:true}),
  supabase.from("vehicles").select("id",{count:"exact",head:true}),
  supabase.from("suppliers").select("id",{count:"exact",head:true}),
  supabase.from("raw_materials").select("id",{count:"exact",head:true}),
  supabase.from("transactions").select("amount"),
  supabase.from("deliveries").select("id",{count:"exact",head:true}).eq("status","delivered"),
  supabase.from("production_orders").select("quantity_completed").eq("status","completed")
 ]);
 const revenue=(transactions.data??[]).reduce((sum:any,t:any)=>sum+Number(t.amount||0),0);
 const stock=(products.data??[]).reduce((sum:any,p:any)=>sum+Number(p.stock_quantity||0),0);
 const produced=(completedProduction.data??[]).reduce((sum:any,p:any)=>sum+Number(p.quantity_completed||0),0);
 return <ErpShell title="Company Owner Dashboard" description="One overview for manufacturing, retail sales, and delivery operations."><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
  <Metric label="Recorded revenue" value={money(revenue)} note="From transaction records"/>
  <Metric label="Customer orders" value={orders.count??0}/>
  <Metric label="Furniture in retail stock" value={stock} note={products.count+" active/inactive catalog rows"} />
  <Metric label="Units produced" value={produced} note="Completed production orders"/>
  <Metric label="Production work orders" value={production.count??0}/>
  <Metric label="Deliveries completed" value={completedDeliveries.count??0}/>
  <Metric label="Delivery fleet" value={vehicles.count??0} note="Vehicles registered"/>
  <Metric label="Suppliers / materials" value={(suppliers.count??0)+" / "+(materials.count??0)}/>
 </div>
 <div className="mt-8 grid gap-4 md:grid-cols-3">
  <Link href="/manufacturing" className="rounded-2xl border bg-white p-6 transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"><p className="text-xs font-bold uppercase tracking-widest text-indigo-700">Organization 01</p><h2 className="mt-2 text-xl font-extrabold">Furniture Manufacturing</h2><p className="mt-2 text-sm text-slate-600">Suppliers, raw materials, purchasing, production planning and quality control.</p><span className="mt-5 inline-block text-sm font-bold text-indigo-700">Open manufacturing →</span></Link>
  <Link href="/retail" className="rounded-2xl border bg-white p-6 transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"><p className="text-xs font-bold uppercase tracking-widest text-indigo-700">Organization 02</p><h2 className="mt-2 text-xl font-extrabold">Furniture Retail & Sales</h2><p className="mt-2 text-sm text-slate-600">Product catalog, customer checkout, order history, sales and retail inventory.</p><span className="mt-5 inline-block text-sm font-bold text-indigo-700">Open retail →</span></Link>
  <Link href="/logistics" className="rounded-2xl border bg-white p-6 transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"><p className="text-xs font-bold uppercase tracking-widest text-indigo-700">Organization 03</p><h2 className="mt-2 text-xl font-extrabold">Furniture Delivery & Logistics</h2><p className="mt-2 text-sm text-slate-600">Delivery schedule, drivers, vehicles, dispatch and delivery status history.</p><span className="mt-5 inline-block text-sm font-bold text-indigo-700">Open logistics →</span></Link>
 </div>
 <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Owner dashboard figures are based on records currently entered in the system. Complete the module workflows and enter transactions for meaningful reports.</p>
 </ErpShell>;
}
