import {createClient} from "@/lib/supabase/server";
export const dynamic='force-dynamic';
const php=(n:number)=>"₱"+Number(n).toLocaleString("en-PH",{maximumFractionDigits:0});
export default async function ReportsPage(){
 const supabase=await createClient();const now=new Date();const sixMonths=new Date(now.getFullYear(),now.getMonth()-5,1);
 const [{data:orders},{data:products},{count:customers},{count:ordersCount}]=await Promise.all([
  supabase.from("orders").select("order_date,total_amount,status").gte("order_date",sixMonths.toISOString()).neq("status","cancelled"),
  supabase.from("products").select("id,name,stock_quantity,reorder_level,is_active").eq("is_active",true),
  supabase.from("profiles").select("id",{count:"exact",head:true}).eq("role","customer").eq("is_active",true),
  supabase.from("orders").select("id",{count:"exact",head:true})
 ]);
 const months=Array.from({length:6},(_,i)=>{const d=new Date(now.getFullYear(),now.getMonth()-5+i,1);const total=(orders??[]).filter(o=>{const x=new Date(o.order_date);return x.getMonth()===d.getMonth()&&x.getFullYear()===d.getFullYear()}).reduce((s,o)=>s+Number(o.total_amount),0);return {name:d.toLocaleDateString("en",{month:"short"}),total};});
 const revenue=(orders??[]).reduce((s,o)=>s+Number(o.total_amount),0),avg=(orders?.length??0)>0?revenue/(orders?.length??1):0;
 const best=months.reduce((a,b)=>b.total>a.total?b:a,months[0]);
 const max=Math.max(1,...months.map(m=>m.total));
 const low=(products??[]).filter(p=>p.stock_quantity<=p.reorder_level);
 return <div><div className="mb-7"><p className="text-xs font-bold uppercase tracking-[.18em] text-blue-700">Analytics</p><h1 className="mt-1 text-3xl font-extrabold">Reports</h1><p className="mt-1 text-sm text-slate-500">Sales and inventory summaries calculated from actual database records.</p></div>
 <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[{l:"Total sales · 6 months",v:php(revenue)},{l:"Average order value",v:php(avg)},{l:"All orders",v:(ordersCount??0).toLocaleString()},{l:"Active customers",v:(customers??0).toLocaleString()}].map(x=><div key={x.l} className="rounded-xl border bg-white p-5"><p className="text-sm text-slate-500">{x.l}</p><p className="mt-2 text-2xl font-extrabold">{x.v}</p></div>)}</div>
 <section className="mt-6 rounded-xl border bg-white p-5 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-bold">Monthly sales</h2><p className="mt-1 text-sm text-slate-500">Revenue from non-cancelled orders for the last six calendar months.</p></div><span className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-bold text-blue-700">Highest: {best.name} · {php(best.total)}</span></div>
 <div className="mt-8 flex h-64 items-end gap-3 border-b border-slate-100 px-2">{months.map(m=><div key={m.name} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><span className="text-[10px] text-slate-500">{m.total?php(m.total):"—"}</span><div className="w-full max-w-20 rounded-t-md bg-blue-600" style={{height:`${Math.max(m.total?4:1,m.total/max*68)}%`}}/><span className="pb-2 text-sm text-slate-500">{m.name}</span></div>)}</div></section>
 <section className="mt-6 rounded-xl border bg-white p-5"><h2 className="font-bold">Inventory health report</h2><p className="mt-1 text-sm text-slate-500">Active products that are at or below their reorder levels.</p><div className="mt-4 divide-y">{low.map((p:any)=><div key={p.id} className="flex items-center justify-between gap-3 py-3"><div><p className="font-semibold">{p.name}</p><p className="text-xs text-slate-500">Reorder point: {p.reorder_level}</p></div><span className={`rounded-full px-3 py-1 text-xs font-bold ${p.stock_quantity===0?"bg-rose-50 text-rose-700":"bg-amber-50 text-amber-700"}`}>{p.stock_quantity===0?"Out of stock":`${p.stock_quantity} left`}</span></div>)}{!low.length&&<p className="py-5 text-sm text-slate-500">No low-stock products.</p>}</div></section></div>;
}
