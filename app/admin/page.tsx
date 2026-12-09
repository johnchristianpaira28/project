import { ArrowDownRight, ArrowUpRight, Armchair, Boxes, CalendarDays, ShoppingBag, Users, Wallet } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const money = (value: number) =>
  "₱" + value.toLocaleString("en-PH", { maximumFractionDigits: 0 });

function Metric({
  label,
  value,
  icon: Icon,
  tone,
  detail,
}: {
  label: string;
  value: string | number;
  icon: typeof Wallet;
  tone: "blue" | "violet" | "amber" | "green";
  detail: string;
}) {
  return (
    <article className="dashboard-metric group relative isolate overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_16px_34px_rgba(37,99,235,0.10)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-[clamp(1.55rem,2.2vw,2rem)] font-extrabold leading-none tracking-tight text-slate-900">{value}</p>
        </div>
        <div className={"metric-icon metric-icon-" + tone + " flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:rotate-[-7deg] group-hover:scale-110"}>
          <Icon size={20} strokeWidth={2} />
        </div>
      </div>
      <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1 font-semibold text-slate-600"><ArrowUpRight size={14} /> Live data</span>
        <span className="text-slate-300">•</span>
        <span>{detail}</span>
      </div>
      <div className="pointer-events-none absolute -bottom-10 -right-8 h-28 w-28 rounded-full bg-blue-500/[0.035] blur-2xl transition-all duration-500 group-hover:bg-blue-500/[0.10]" />
    </article>
  );
}

export default async function AdminDashboard() {
  const supabase = await createClient();
  const now = new Date();
  const start = new Date(now);
  start.setDate(now.getDate() - 6);
  start.setHours(0, 0, 0, 0);

  const [summary, orders, products] = await Promise.all([
    supabase.from("admin_dashboard_summary").select("*").maybeSingle(),
    supabase.from("orders").select("order_date,total_amount,status").gte("order_date", start.toISOString()).neq("status", "cancelled"),
    supabase.from("products").select("id,stock_quantity,reorder_level,is_active").eq("is_active", true),
  ]);

  const week = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    const total = (orders.data ?? [])
      .filter((order) => new Date(order.order_date).toDateString() === date.toDateString())
      .reduce((sum, order) => sum + Number(order.total_amount), 0);
    return { label: date.toLocaleDateString("en", { weekday: "short" }), dateLabel: date.toLocaleDateString("en", { month: "short", day: "numeric" }), total };
  });

  const max = Math.max(1, ...week.map((day) => day.total));
  const weeklyTotal = week.reduce((sum, day) => sum + day.total, 0);
  const low = (products.data ?? []).filter((product) => product.stock_quantity > 0 && product.stock_quantity <= product.reorder_level).length;
  const today = now.toLocaleDateString("en-PH", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

  return (
    <div className="space-y-6">
      <section className="dashboard-welcome relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-[#173b86] via-[#2459c7] to-[#3478f4] px-6 py-6 text-white shadow-[0_14px_35px_rgba(37,99,235,0.18)] sm:px-8 sm:py-7">
        <div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-2 -top-16 h-52 w-52 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-24 right-1/4 h-48 w-48 rounded-full bg-cyan-300/10 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-blue-50 backdrop-blur-sm"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" /> Store overview</div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-[28px]">Welcome back, Admin</h2>
            <p className="mt-2 max-w-xl text-sm text-blue-100">Here’s what’s happening with P-Retail Furniture today.</p>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-blue-50 backdrop-blur-sm sm:self-auto"><CalendarDays size={16} /> {today}</div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        <Metric label="Today's Sales" value={money(Number(summary.data?.today_sales || 0))} icon={Wallet} tone="blue" detail="Sales recorded today" />
        <Metric label="Orders" value={summary.data?.today_orders ?? 0} icon={ShoppingBag} tone="violet" detail="Orders placed today" />
        <Metric label="Low Stock Pieces" value={low} icon={Boxes} tone="amber" detail={low > 0 ? "Needs stock attention" : "Stock levels look good"} />
        <Metric label="Customers" value={(summary.data?.total_customers ?? 0).toLocaleString()} icon={Users} tone="green" detail="Registered customers" />
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_3px_14px_rgba(15,23,42,0.035)]">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900">Sales this week</h2>
            <p className="mt-1 text-sm text-slate-500">Daily revenue performance overview</p>
          </div>
          <div className="flex items-center gap-2 self-start rounded-xl bg-blue-50 px-3.5 py-2 sm:self-auto">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-100 text-blue-700"><ArrowUpRight size={16} /></span>
            <div><p className="text-[10px] font-semibold uppercase tracking-wider text-blue-500">7-day revenue</p><p className="text-sm font-bold text-blue-900">{money(weeklyTotal)}</p></div>
          </div>
        </div>
        <div className="px-4 pb-5 pt-6 sm:px-7 sm:pb-7">
          <div className="relative">
            <div className="pointer-events-none absolute inset-x-0 top-0 flex h-[230px] flex-col justify-between pb-8">
              {[100, 75, 50, 25, 0].map((line) => <div key={line} className="border-t border-dashed border-slate-100" />)}
            </div>
            <div className="relative grid h-[260px] grid-cols-7 gap-2 sm:gap-5">
              {week.map((day) => {
                const height = day.total ? Math.max(5, (day.total / max) * 78) : 2;
                return (
                  <div key={day.dateLabel} className="group flex min-w-0 flex-col items-center justify-end">
                    <div className="mb-2 h-7 text-center">
                      {day.total > 0 && <span className="chart-value inline-block whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-[10px] font-semibold text-white opacity-0 shadow-lg transition-all duration-200 group-hover:-translate-y-1 group-hover:opacity-100 sm:text-[11px]">{money(day.total)}</span>}
                    </div>
                    <div className="flex h-[190px] w-full items-end justify-center">
                      <div title={day.dateLabel + ": " + money(day.total)} className="chart-bar relative w-full max-w-[54px] rounded-t-xl bg-gradient-to-t from-blue-700 via-blue-600 to-sky-400 shadow-[0_5px_14px_rgba(37,99,235,0.15)] transition-all duration-300 group-hover:brightness-110 group-hover:shadow-[0_9px_20px_rgba(37,99,235,0.28)]" style={{ height: height + "%" }}>
                        <span className="absolute inset-x-1 top-1 h-1 rounded-full bg-white/35" />
                      </div>
                    </div>
                    <span className="mt-3 text-xs font-semibold text-slate-600">{day.label}</span>
                    <span className="mt-0.5 text-[10px] text-slate-400">{day.dateLabel}</span>
                  </div>
                );
              })}
            </div>
          </div>
          {weeklyTotal === 0 && <p className="mt-3 text-center text-xs text-slate-400">No sales recorded in this period yet.</p>}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="group flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.03)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition-transform duration-300 group-hover:scale-110"><Armchair size={20} /></div>
          <div><p className="font-semibold text-slate-800">Keep your catalog fresh</p><p className="mt-1 text-sm text-slate-500">Review product details, prices, and availability.</p></div>
        </div>
        <div className="group flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.03)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 transition-transform duration-300 group-hover:scale-110"><Boxes size={20} /></div>
          <div><p className="font-semibold text-slate-800">Inventory watch</p><p className="mt-1 text-sm text-slate-500">{low > 0 ? low + " product(s) are approaching their reorder level." : "Your current stock levels are looking healthy."}</p></div>
        </div>
      </div>
    </div>
  );
}
