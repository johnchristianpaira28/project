import {createClient} from "@/lib/supabase/server";
export const dynamic="force-dynamic";
const php=(n:number)=>"₱"+Number(n).toLocaleString("en-PH",{maximumFractionDigits:0});
export default async function ReportsPage(){
 const supabase=await createClient();const now=new Date();const from=new Date(now.getFullYear(),now.getMonth()-11,1);
 const [{data:orders},{count:ordersCount}]=await Promise.all([
  supabase.from("orders").select("order_date,total_amount,status").gte("order_date",from.toISOString()).neq("status","cancelled"),
  supabase.from("orders").select("id",{count:"exact",head:true})
 ]);
 const months=Array.from({length:6},(_,i)=>{const d=new Date(now.getFullYear(),now.getMonth()-5+i,1);const total=(orders??[]).filter(o=>{const x=new Date(o.order_date);return x.getMonth()===d.getMonth()&&x.getFullYear()===d.getFullYear()}).reduce((s,o)=>s+Number(o.total_amount),0);return {name:d.toLocaleDateString("en",{month:"short"}),total};});
 const monthStart=new Date(now.getFullYear(),now.getMonth(),1),prevStart=new Date(now.getFullYear(),now.getMonth()-1,1);
 const thisMonth=(orders??[]).filter(o=>new Date(o.order_date)>=monthStart).reduce((s,o)=>s+Number(o.total_amount),0);
 const lastMonth=(orders??[]).filter(o=>new Date(o.order_date)>=prevStart&&new Date(o.order_date)<monthStart).reduce((s,o)=>s+Number(o.total_amount),0);
 const growth=lastMonth===0?(thisMonth===0?0:100):((thisMonth-lastMonth)/lastMonth)*100;
 const total=months.reduce((s,m)=>s+m.total,0),orderCount=(orders??[]).filter(o=>new Date(o.order_date)>=new Date(now.getFullYear(),now.getMonth()-5,1)).length;
 const avg=orderCount?total/orderCount:0,max=Math.max(1,...months.map(m=>m.total));
 const metrics=[{label:"Total Sales",value:php(total)},{label:"Average Order",value:php(avg)},{label:"Orders",value:orderCount.toLocaleString()},{label:"Growth",value:(growth>=0?"+":"")+growth.toFixed(1)+"%"}];
 return <div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(m=><article key={m.label} className="min-h-[104px] rounded-[8px] border border-[#dfe3e8] bg-white px-5 py-5"><p className="text-[13px] text-[#858d98]">{m.label}</p><p className="mt-3 text-[25px] font-extrabold leading-none text-[#192335]">{m.value}</p></article>)}</div>
 <section className="mt-6 min-h-[435px] rounded-[8px] border border-[#dfe3e8] bg-white px-6 py-6"><h2 className="text-[16px] font-medium text-[#222c3c]">Monthly sales</h2><p className="mt-1 text-[13px] text-[#8a929c]">Revenue performance for the last six months</p>
 <div className="mt-6 flex h-[330px] items-end gap-4 border-b border-slate-100 px-2 sm:gap-8 sm:px-12">{months.map(m=><div key={m.name} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"><span className="text-[11px] text-[#535d69]">{m.total?php(m.total):""}</span><div className="w-full max-w-[36px] rounded-t-[4px] bg-[#3068e8]" style={{height:`${Math.max(m.total?3:0,m.total/max*72)}%`}}/><span className="pb-2 text-[12px] text-[#333c49]">{m.name}</span></div>)}</div></section></div>;
}
