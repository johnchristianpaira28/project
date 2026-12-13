import { createClient } from "@/lib/supabase/server";
import { saveProductCost } from "@/app/admin/costing/actions";
export const dynamic = "force-dynamic";

const php = (value: number) => "₱" + Number(value || 0).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const today = new Date().toISOString().slice(0, 10);

export default async function CostingPage() {
  const supabase = await createClient();
  const [{ data: products, error: productError }, { data: costs, error: costError }] = await Promise.all([
    supabase.from("products").select("id,name,price,is_active").order("name"),
    supabase.from("product_costs").select("id,product_id,material_cost,labor_cost,overhead_cost,total_unit_cost,effective_date,notes,created_at").order("effective_date", { ascending: false }).order("created_at", { ascending: false }),
  ]);

  const history = costs ?? [];
  const latestByProduct = new Map<string, any>();
  for (const cost of history) if (!latestByProduct.has(cost.product_id)) latestByProduct.set(cost.product_id, cost);
  const rows = products ?? [];
  const latestRows = rows.map((product: any) => ({ product, cost: latestByProduct.get(product.id) ?? null }));
  const costed = latestRows.filter(row => row.cost);
  const totalCost = costed.reduce((sum, row) => sum + Number(row.cost.total_unit_cost || 0), 0);
  const averageMargin = costed.length ? costed.reduce((sum, row) => sum + ((Number(row.product.price) - Number(row.cost.total_unit_cost)) / Math.max(Number(row.product.price), 1)) * 100, 0) / costed.length : 0;

  return <div className="space-y-6">
    <section className="rounded-2xl bg-gradient-to-br from-[#173b86] via-[#2459c7] to-[#3478f4] px-6 py-6 text-white shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-[.16em] text-blue-100">Manufacturing and finance</p>
      <h2 className="mt-2 text-2xl font-bold">Product Costing</h2>
      <p className="mt-2 max-w-2xl text-sm text-blue-100">Record estimated cost per finished furniture unit. Each effective date is saved as a cost history record so you can compare changes over time.</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-white/15 bg-white/10 p-4"><p className="text-xs text-blue-100">Products with cost</p><p className="mt-1 text-2xl font-bold">{costed.length} / {rows.length}</p></div>
        <div className="rounded-xl border border-white/15 bg-white/10 p-4"><p className="text-xs text-blue-100">Combined unit cost total</p><p className="mt-1 text-2xl font-bold">{php(totalCost)}</p></div>
        <div className="rounded-xl border border-white/15 bg-white/10 p-4"><p className="text-xs text-blue-100">Average gross margin</p><p className="mt-1 text-2xl font-bold">{averageMargin.toFixed(1)}%</p></div>
      </div>
    </section>

    <div role="note" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"><strong>Sample data notice:</strong> Records marked “SAMPLE DATA ONLY” are illustrative examples for testing and BI practice. Replace them with actual costs and supplier figures before using them for business decisions.</div>

    {(productError || costError) && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{productError?.message || costError?.message}</p>}

    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="border-b border-slate-100 px-5 py-4"><h3 className="font-bold text-slate-900">Furniture cost breakdown</h3><p className="mt-1 text-xs text-slate-500">Enter per-unit material, labor, and overhead amounts in Philippine pesos.</p></div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>{["Product","Material","Labor","Overhead","Total unit cost","Selling price","Gross profit","Cost record"].map(label => <th key={label} className="px-4 py-3 font-semibold">{label}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-100">
            {latestRows.map(({product,cost}: any) => {
              const unitCost = Number(cost?.total_unit_cost || 0);
              const profit = Number(product.price || 0) - unitCost;
              return <tr key={product.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-4"><p className="font-semibold text-slate-900">{product.name}</p><p className="mt-1 text-xs text-slate-400">{product.is_active ? "Active" : "Hidden"}</p></td>
                <td className="px-4 py-4 text-slate-600">{cost ? php(cost.material_cost) : "—"}</td>
                <td className="px-4 py-4 text-slate-600">{cost ? php(cost.labor_cost) : "—"}</td>
                <td className="px-4 py-4 text-slate-600">{cost ? php(cost.overhead_cost) : "—"}</td>
                <td className="px-4 py-4 font-bold text-slate-900">{cost ? php(unitCost) : "Not set"}</td>
                <td className="px-4 py-4 text-slate-600">{php(product.price)}</td>
                <td className={"px-4 py-4 font-semibold " + (cost ? profit >= 0 ? "text-emerald-700" : "text-rose-700" : "text-slate-400")}>{cost ? php(profit) : "—"}</td>
                <td className="px-4 py-4">{cost ? <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">{cost.effective_date}</span> : <span className="text-xs text-amber-700">Missing</span>}</td>
              </tr>;
            })}
          </tbody>
        </table>
      </div>
      {!rows.length && <p className="p-8 text-center text-sm text-slate-500">No products are available yet.</p>}
    </section>

    <section className="grid gap-4 xl:grid-cols-2">
      {rows.map((product: any) => {
        const cost = latestByProduct.get(product.id);
        return <details key={product.id} className="group rounded-2xl border border-slate-200 bg-white p-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
            <div><p className="font-bold text-slate-900">{product.name}</p><p className="mt-1 text-xs text-slate-500">{cost ? "Latest cost: " + php(cost.total_unit_cost) + " per unit" : "No cost recorded yet"}</p></div>
            <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 transition group-open:rotate-45">＋ Add / update</span>
          </summary>
          <form action={saveProductCost} className="mt-5 space-y-3 border-t border-slate-100 pt-4">
            <input type="hidden" name="product_id" value={product.id}/>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-semibold text-slate-600">Material cost (₱)<input name="material_cost" type="number" min="0" step="0.01" required defaultValue={cost?.material_cost ?? 0} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"/></label>
              <label className="text-xs font-semibold text-slate-600">Labor cost (₱)<input name="labor_cost" type="number" min="0" step="0.01" required defaultValue={cost?.labor_cost ?? 0} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"/></label>
              <label className="text-xs font-semibold text-slate-600">Manufacturing overhead (₱)<input name="overhead_cost" type="number" min="0" step="0.01" required defaultValue={cost?.overhead_cost ?? 0} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"/></label>
              <label className="text-xs font-semibold text-slate-600">Effective date<input name="effective_date" type="date" required defaultValue={today} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"/></label>
            </div>
            <label className="block text-xs font-semibold text-slate-600">Notes (optional)<textarea name="notes" rows={2} defaultValue={cost?.notes ?? ""} placeholder="e.g. plywood, fabric, foam, assembly labor..." className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"/></label>
            <button className="w-full rounded-lg bg-[#2f66e9] px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700">Save cost record</button>
          </form>
        </details>;
      })}
    </section>

    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <h3 className="font-bold text-slate-900">Cost history</h3>
      <p className="mt-1 text-xs text-slate-500">Previous dated cost records remain saved when you enter a new effective date.</p>
      {history.length ? <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead className="text-xs uppercase text-slate-500"><tr><th className="py-2">Product</th><th className="py-2">Effective date</th><th className="py-2">Materials</th><th className="py-2">Labor</th><th className="py-2">Overhead</th><th className="py-2">Total / unit</th><th className="py-2">Record notes</th></tr></thead><tbody className="divide-y divide-slate-100">{history.map((item: any) => <tr key={item.id}><td className="py-3 font-medium text-slate-800">{rows.find((p: any) => p.id === item.product_id)?.name ?? "Product"}</td><td className="py-3">{item.effective_date}</td><td className="py-3">{php(item.material_cost)}</td><td className="py-3">{php(item.labor_cost)}</td><td className="py-3">{php(item.overhead_cost)}</td><td className="py-3 font-bold">{php(item.total_unit_cost)}</td><td className="py-3 text-xs text-slate-500">{item.notes ?? "—"}</td></tr>)}</tbody></table></div> : <p className="mt-4 rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">No cost history yet. Add a cost record for a furniture product above.</p>}
    </section>
  </div>;
}
