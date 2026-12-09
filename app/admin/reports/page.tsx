import { ArrowDownRight, ArrowUpRight, BarChart3, CalendarDays, ChartNoAxesCombined, ClipboardList, PhilippinePeso, Sparkles, TrendingUp } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const php = (value: number) =>
  "₱" + value.toLocaleString("en-PH", { maximumFractionDigits: 0 });

export default async function ReportsPage() {
  const supabase = await createClient();
  const now = new Date();
  const from = new Date(now.getFullYear(), now.getMonth() - 11, 1);

  const [{ data: orders }, { count: totalOrders }] = await Promise.all([
    supabase
      .from("orders")
      .select("order_date,total_amount,status")
      .gte("order_date", from.toISOString())
      .neq("status", "cancelled"),
    supabase.from("orders").select("id", { count: "exact", head: true }),
  ]);

  const validOrders = orders ?? [];
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    const total = validOrders
      .filter((order) => {
        const orderDate = new Date(order.order_date);
        return orderDate.getMonth() === date.getMonth() && orderDate.getFullYear() === date.getFullYear();
      })
      .reduce((sum, order) => sum + Number(order.total_amount), 0);
    return {
      name: date.toLocaleDateString("en", { month: "short" }),
      year: date.getFullYear(),
      total,
    };
  });

  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const previousMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const thisMonth = validOrders
    .filter((order) => new Date(order.order_date) >= monthStart)
    .reduce((sum, order) => sum + Number(order.total_amount), 0);
  const lastMonth = validOrders
    .filter((order) => {
      const date = new Date(order.order_date);
      return date >= previousMonthStart && date < monthStart;
    })
    .reduce((sum, order) => sum + Number(order.total_amount), 0);
  const growth = lastMonth === 0 ? (thisMonth === 0 ? 0 : 100) : ((thisMonth - lastMonth) / lastMonth) * 100;

  const total = months.reduce((sum, month) => sum + month.total, 0);
  const periodStart = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const periodOrders = validOrders.filter((order) => new Date(order.order_date) >= periodStart);
  const orderCount = periodOrders.length;
  const averageOrder = orderCount ? total / orderCount : 0;
  const averageMonth = total / months.length;
  const max = Math.max(1, ...months.map((month) => month.total));
  const bestMonth = months.reduce((best, month) => month.total > best.total ? month : best, months[0]);
  const growthPositive = growth >= 0;
  const periodLabel = months[0].name + " – " + months[months.length - 1].name + " " + now.getFullYear();

  const metrics = [
    { label: "Total Sales", value: php(total), detail: "Revenue in the last 6 months", icon: PhilippinePeso, tone: "blue" },
    { label: "Average Order", value: php(averageOrder), detail: "Average value per order", icon: BarChart3, tone: "violet" },
    { label: "Orders Processed", value: orderCount.toLocaleString(), detail: "Completed and active orders", icon: ClipboardList, tone: "cyan" },
    { label: "Monthly Growth", value: (growthPositive ? "+" : "") + growth.toFixed(1) + "%", detail: "Compared with last month", icon: TrendingUp, tone: growthPositive ? "green" : "rose" },
  ] as const;

  return (
    <div className="space-y-6">
      <section className="relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-[#173b86] via-[#2459c7] to-[#3478f4] px-6 py-6 text-white shadow-[0_14px_35px_rgba(37,99,235,0.16)] sm:px-8 sm:py-7">
        <div className="pointer-events-none absolute -right-14 -top-28 h-72 w-72 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-2 -top-16 h-52 w-52 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-24 right-1/4 h-48 w-48 rounded-full bg-cyan-300/10 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-blue-50 backdrop-blur-sm">
              <Sparkles size={13} /> Business insights
            </div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-[28px]">Reports & Analytics</h2>
            <p className="mt-2 max-w-xl text-sm text-blue-100">Track revenue, understand order trends, and monitor store performance.</p>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-blue-50 backdrop-blur-sm sm:self-auto">
            <CalendarDays size={16} /> {periodLabel}
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {metrics.map(({ label, value, detail, icon: Icon, tone }) => (
          <article key={label} className="group relative isolate overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_16px_34px_rgba(37,99,235,0.10)] sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-500">{label}</p>
                <p className="mt-3 text-[clamp(1.45rem,2.1vw,1.9rem)] font-extrabold leading-none tracking-tight text-slate-900">{value}</p>
              </div>
              <div className={"flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:rotate-[-7deg] group-hover:scale-110 " + (
                tone === "blue" ? "bg-blue-50 text-blue-700" :
                tone === "violet" ? "bg-violet-50 text-violet-700" :
                tone === "cyan" ? "bg-cyan-50 text-cyan-700" :
                tone === "green" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
              )}>
                <Icon size={20} strokeWidth={2} />
              </div>
            </div>
            <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
              <span className="font-semibold text-slate-600">6-month overview</span>
              <span className="text-slate-300">•</span>
              <span>{detail}</span>
            </div>
            <div className="pointer-events-none absolute -bottom-10 -right-8 h-28 w-28 rounded-full bg-blue-500/[0.035] blur-2xl transition-all duration-500 group-hover:bg-blue-500/[0.10]" />
          </article>
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_3px_14px_rgba(15,23,42,0.035)]">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><ChartNoAxesCombined size={18} /></span>
              <h2 className="text-lg font-bold tracking-tight text-slate-900">Monthly sales performance</h2>
            </div>
            <p className="mt-2 text-sm text-slate-500">Revenue comparison for the last six months</p>
          </div>
          <div className="flex items-center gap-2 self-start rounded-xl bg-blue-50 px-3.5 py-2.5 sm:self-auto">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-700"><ArrowUpRight size={17} /></span>
            <div><p className="text-[10px] font-semibold uppercase tracking-wider text-blue-500">6-month revenue</p><p className="text-sm font-bold text-blue-900">{php(total)}</p></div>
          </div>
        </div>

        <div className="px-4 pb-6 pt-6 sm:px-7 sm:pb-7">
          <div className="relative">
            <div className="pointer-events-none absolute inset-x-0 top-0 flex h-[245px] flex-col justify-between pb-8">
              {[100, 75, 50, 25, 0].map((line) => <div key={line} className="border-t border-dashed border-slate-100" />)}
            </div>
            <div className="relative grid h-[275px] grid-cols-6 gap-3 sm:gap-8">
              {months.map((month) => {
                const height = month.total ? Math.max(5, (month.total / max) * 78) : 2;
                return (
                  <div key={month.name + month.year} className="group flex min-w-0 flex-col items-center justify-end">
                    <div className="mb-2 h-8 text-center">
                      {month.total > 0 && (
                        <span className="inline-block whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-[10px] font-semibold text-white opacity-0 shadow-lg transition-all duration-200 group-hover:-translate-y-1 group-hover:opacity-100 sm:text-[11px]">
                          {php(month.total)}
                        </span>
                      )}
                    </div>
                    <div className="flex h-[205px] w-full items-end justify-center">
                      <div
                        title={month.name + " " + month.year + ": " + php(month.total)}
                        className="relative w-full max-w-[76px] rounded-t-xl bg-gradient-to-t from-blue-700 via-blue-600 to-sky-400 shadow-[0_5px_14px_rgba(37,99,235,0.15)] transition-all duration-300 group-hover:scale-[1.04] group-hover:brightness-110 group-hover:shadow-[0_9px_20px_rgba(37,99,235,0.28)]"
                        style={{ height: height + "%" }}
                      >
                        <span className="absolute inset-x-1 top-1 h-1 rounded-full bg-white/35" />
                      </div>
                    </div>
                    <span className="mt-3 text-xs font-semibold text-slate-600">{month.name}</span>
                    <span className="mt-0.5 text-[10px] text-slate-400">{month.year}</span>
                  </div>
                );
              })}
            </div>
          </div>
          {total === 0 && <p className="mt-3 text-center text-xs text-slate-400">No sales recorded in this period yet. Sales data will appear here when orders are placed.</p>}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <article className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.03)] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-600">Top sales month</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110"><TrendingUp size={18} /></span>
          </div>
          <p className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">{total > 0 ? bestMonth.name : "—"}</p>
          <p className="mt-1 text-sm text-slate-500">{total > 0 ? php(bestMonth.total) + " in recorded sales" : "No sales recorded yet"}</p>
        </article>
        <article className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.03)] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-600">Average monthly sales</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-700 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110"><BarChart3 size={18} /></span>
          </div>
          <p className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">{php(averageMonth)}</p>
          <p className="mt-1 text-sm text-slate-500">Based on the six-month period</p>
        </article>
        <article className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.03)] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-600">Month-over-month change</p>
            <span className={"flex h-9 w-9 items-center justify-center rounded-xl transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110 " + (growthPositive ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700")}>
              {growthPositive ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
            </span>
          </div>
          <p className={"mt-4 text-2xl font-extrabold tracking-tight " + (growthPositive ? "text-emerald-700" : "text-rose-600")}>{(growthPositive ? "+" : "") + growth.toFixed(1) + "%"}</p>
          <p className="mt-1 text-sm text-slate-500">Compared with the previous month</p>
        </article>
      </div>
    </div>
  );
}
