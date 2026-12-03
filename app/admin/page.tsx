import Link from "next/link";
import {createClient} from "@/lib/supabase/server";
export const dynamic="force-dynamic";
const money=(v:number)=>"₱"+v.toLocaleString("en-PH",{maximumFractionDigits:0});
function Metric({label,value,alert=false}:{label:string;value:string|number;alert?:boolean}){return <article className="min-h-[132px] rounded-[8px] border border-[#dfe3e8] bg-white px-6 py-5"><p className="text-[14px] text-[#7b8490]">{label}</p><p className={`mt-4 text-[30px] font-extrabold leading-none tracking-tight ${alert?"text-[#e32636]":"text-[#192335]"}`}>{value}</p></article>}
export default async function AdminDashboard(){
 const supabase=await createClient();const now=new Date();const start=new Date(now);start.setDate(now.getDate()-6);start.setHours(0,0,0,0);
 const [summary,orders,products]=await Promise.all([
  supabase.from("admin_dashboard_summary").select("*").maybeSingle(),
  supabase.from("orders").select("order_date,total_amount,status").gte("order_date",start.toISOString()).neq("status","cancelled"),
  supabase.from("products").select("id,stock_quantity,reorder_level,is_active").eq("is_active",true)
 ]);
 const week=Array.from({length:7},(_,i)=>{const d=new Date(start);d.setDate(start.getDate()+i);const total=(orders.data??[]).filter(o=>new Date(o.order_date).toDateString()===d.toDateString()).reduce((s,o)=>s+Number(o.total_amount),0);return {label:d.toLocaleDateString("en",{weekday:"short"}),total};});
 const max=Math.max(1,...week.map(x=>x.total));
 const low=(products.data??[]).filter(p=>p.stock_quantity>0&&p.stock_quantity<=p.reorder_level).length+(products.data??[]).filter(p=>p.stock_quantity===0).length;
 return <div className="space-y-[29px]">
  <div className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-4">
   <Metric label="Today's Sales" value={money(Number(summary.data?.today_sales||0))}/>
   <Metric label="Orders" value={summary.data?.today_orders??0}/>
   <Metric label="Low Stock Pieces" value={low} alert={low>0}/>
   <Metric label="Customers" value={(summary.data?.total_customers??0).toLocaleString()}/>
  </div>
  <section className="min-h-[425px] rounded-[8px] border border-[#dfe3e8] bg-white px-7 py-7">
   <h2 className="font-serif text-[20px] text-[#1c2638]">Sales this week</h2><p className="mt-1 text-[14px] text-[#8b929b]">Weekly performance overview</p>
   <div className="mt-8 flex h-[300px] items-end justify-between gap-5 border-b border-slate-100 px-2 sm:px-6">{week.map(day=><div key={day.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-3"><span className="whitespace-nowrap text-[11px] text-[#545b65]">{day.total?money(day.total):""}</span><div title={money(day.total)} className="w-full max-w-[44px] rounded-t-[5px] bg-[#3068e8]" style={{height:`${Math.max(day.total?3:0,day.total/max*69)}%`}}/><span className="pb-1 text-[14px] text-[#171d28]">{day.label}</span></div>)}</div>
  </section>
 </div>;
}
