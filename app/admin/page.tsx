import Link from "next/link";
import {createClient} from "@/lib/supabase/server";
export const dynamic='force-dynamic';
const money=(v:number)=>"₱"+v.toLocaleString("en-PH",{maximumFractionDigits:0});
function Metric({label,value,caption,alert=false}:{label:string;value:string|number;caption:string;alert?:boolean}){return <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">{label}</p><p className={`mt-3 text-3xl font-extrabold tracking-tight ${alert?"text-rose-600":"text-slate-900"}`}>{value}</p><p className="mt-2 text-xs text-slate-400">{caption}</p></article>}
export default async function AdminDashboard(){
 const supabase=await createClient();const now=new Date();const start=new Date(now);start.setDate(now.getDate()-6);start.setHours(0,0,0,0);
 const [summary,orders,products,customers,stockout]=await Promise.all([
  supabase.from("admin_dashboard_summary").select("*").maybeSingle(),
  supabase.from("orders").select("order_date,total_amount,status").gte("order_date",start.toISOString()).neq("status","cancelled"),
  supabase.from("products").select("id,name,stock_quantity,reorder_level,is_active").eq("is_active",true),
  supabase.from("profiles").select("id",{count:"exact",head:true}).eq("role","customer").eq("is_active",true),
  supabase.from("products").select("id",{count:"exact",head:true}).eq("is_active",true).eq("stock_quantity",0)
 ]);
 const byDay=Array.from({length:7},(_,i)=>{const d=new Date(start);d.setDate(start.getDate()+i);const key=d.toDateString();const total=(orders.data??[]).filter(o=>new Date(o.order_date).toDateString()===key).reduce((s,o)=>s+Number(o.total_amount),0);return {label:d.toLocaleDateString("en",{weekday:"short"}),total};});
 const max=Math.max(1,...byDay.map(d=>d.total));
 const low=(products.data??[]).filter(p=>p.stock_quantity>0&&p.stock_quantity<=p.reorder_level);
 const out=(products.data??[]).filter(p=>p.stock_quantity===0);
 return <div>
  <div className="mb-7 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-blue-700">Overview</p><h1 className="mt-1 text-3xl font-extrabold tracking-tight">Dashboard</h1><p className="mt-1 text-sm text-slate-500">A live view of P Retail Co. sales and furniture inventory.</p></div><Link href="/retail" className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-slate-50">Open customer store ↗</Link></div>
  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
   <Metric label="Today's sales" value={money(Number(summary.data?.today_sales||0))} caption="Confirmed non-cancelled order totals"/>
   <Metric label="Today's orders" value={summary.data?.today_orders??0} caption="Orders created today"/>
   <Metric label="Low stock pieces" value={low.length} caption="At or below reorder level" alert={low.length>0}/>
   <Metric label="Customers" value={(customers.count??0).toLocaleString()} caption="Active customer accounts"/>
  </div>
  <div className="mt-6 grid gap-6 xl:grid-cols-[1.65fr_1fr]">
   <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div><h2 className="font-bold">Sales this week</h2><p className="mt-1 text-sm text-slate-500">Daily order totals · last 7 days</p></div><Link href="/admin/reports" className="text-sm font-semibold text-blue-700 hover:underline">Reports →</Link></div>
    <div className="mt-8 flex h-56 items-end justify-between gap-3 border-b border-slate-100 pb-0">{byDay.map(d=><div key={d.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><span className="text-[10px] text-slate-500">{d.total?money(d.total):""}</span><div title={money(d.total)} className="w-full max-w-12 rounded-t-md bg-blue-600" style={{height:`${Math.max(d.total?5:1,d.total/max*70)}%`}}/><span className="pb-2 text-xs text-slate-500">{d.label}</span></div>)}</div>
   </section>
   <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="font-bold">Inventory alerts</h2><p className="mt-1 text-sm text-slate-500">Items that need attention</p><div className="mt-5 space-y-3">{out.slice(0,4).map(p=><div key={p.id} className="flex items-center justify-between rounded-lg bg-rose-50 px-3 py-3"><div><p className="text-sm font-semibold">{p.name}</p><p className="text-xs text-rose-600">Out of stock</p></div><span className="font-bold text-rose-700">0</span></div>)}{low.slice(0,5).map(p=><div key={p.id} className="flex items-center justify-between rounded-lg bg-amber-50 px-3 py-3"><div><p className="text-sm font-semibold">{p.name}</p><p className="text-xs text-amber-700">Reorder at {p.reorder_level}</p></div><span className="font-bold text-amber-700">{p.stock_quantity}</span></div>)}{!out.length&&!low.length&&<p className="rounded-lg bg-emerald-50 p-4 text-sm text-emerald-700">All products have healthy stock levels.</p>}</div><Link href="/admin/inventory" className="mt-4 inline-flex text-sm font-semibold text-blue-700 hover:underline">Manage inventory →</Link></section>
  </div>
  <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div><h2 className="font-bold">Quick access</h2><p className="mt-1 text-sm text-slate-500">Common administration tasks</p></div></div><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[{href:"/admin/products",title:"Products",desc:"Add, edit and publish furniture"},{href:"/admin/customers",title:"Customers",desc:"Review customer accounts and spending"},{href:"/admin/sales",title:"Sales & orders",desc:"Process orders and payments"},{href:"/admin/users",title:"User access",desc:"Manage administrator and customer roles"}].map(x=><Link key={x.href} href={x.href} className="rounded-xl border p-4 transition hover:border-blue-300 hover:bg-blue-50/40"><p className="font-bold">{x.title}</p><p className="mt-1 text-sm text-slate-500">{x.desc}</p></Link>)}</div></section>
 </div>;
}
