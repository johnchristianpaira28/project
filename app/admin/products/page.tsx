import { ArrowUpRight, Armchair, Boxes, PackagePlus, Search, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { createProduct, updateProductDetails, toggleProductActive } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

const php = (n: number) => "₱" + Number(n).toLocaleString("en-PH", { maximumFractionDigits: 0 });

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const supabase = await createClient();
  let query = supabase
    .from("products")
    .select("id,name,slug,description,price,stock_quantity,reorder_level,image_url,is_active,category_id,categories(name)")
    .order("created_at", { ascending: false });
  if (q) query = query.ilike("name", `%${q}%`);

  const [{ data: products }, { data: categories }] = await Promise.all([
    query,
    supabase.from("categories").select("id,name").order("name"),
  ]);

  const productList = products ?? [];
  const activeCount = productList.filter((product: any) => product.is_active).length;
  const lowStockCount = productList.filter((product: any) => product.stock_quantity <= product.reorder_level).length;

  return (
    <div className="space-y-6">
      <section className="relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-[#173b86] via-[#2459c7] to-[#3478f4] px-6 py-6 text-white shadow-[0_14px_35px_rgba(37,99,235,0.16)] sm:px-8 sm:py-7">
        <div className="pointer-events-none absolute -right-14 -top-28 h-72 w-72 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-2 -top-16 h-52 w-52 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-24 right-1/4 h-48 w-48 rounded-full bg-cyan-300/10 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-blue-50 backdrop-blur-sm">
              <Sparkles size={13} /> Store catalog
            </div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-[28px]">Product Management</h2>
            <p className="mt-2 max-w-xl text-sm text-blue-100">Manage your furniture collection, pricing, and stock availability.</p>
          </div>
          <div className="flex flex-wrap gap-2 self-start sm:self-auto">
            <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 backdrop-blur-sm">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-100">Products shown</p>
              <p className="mt-0.5 text-lg font-bold">{productList.length}</p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 backdrop-blur-sm">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-100">Published</p>
              <p className="mt-0.5 text-lg font-bold">{activeCount}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form action="/admin/products" className="relative w-full sm:max-w-[420px]">
          <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input name="q" defaultValue={q} placeholder="Search products..." className="h-[48px] w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-700 shadow-sm outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" />
        </form>

        <details className="group relative w-full sm:w-auto">
          <summary className="flex h-[48px] cursor-pointer list-none items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2f66e9] to-[#4383f5] px-5 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(47,102,233,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgba(47,102,233,0.30)] active:translate-y-0 sm:min-w-[180px]">
            <PackagePlus size={17} /> Add furniture <span className="text-lg leading-none transition-transform duration-200 group-open:rotate-45">＋</span>
          </summary>
          <div className="product-popover absolute right-0 z-30 mt-3 w-full rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_20px_55px_rgba(15,23,42,0.18)] sm:w-[360px]">
            <h2 className="text-lg font-bold text-slate-900">Add furniture</h2>
            <p className="mt-1 text-xs text-slate-500">Add a new item to your store catalog.</p>
            <form action={createProduct} className="mt-4 space-y-3">
              <input name="name" required placeholder="Furniture name" className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" />
              <select name="category_id" className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10">
                <option value="">Select category</option>
                {(categories ?? []).map((category: any) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input name="price" type="number" min="0" step=".01" required placeholder="Price (₱)" className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" />
                <input name="stock_quantity" type="number" min="0" required placeholder="Stock" className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" />
              </div>
              <input name="reorder_level" type="number" min="0" defaultValue="5" placeholder="Reorder level" className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" />
              <input name="image_url" type="url" placeholder="Product image URL" className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" />
              <textarea name="description" rows={2} placeholder="Description" className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" />
              <button className="w-full rounded-lg bg-gradient-to-r from-[#2f66e9] to-[#4383f5] py-2.5 text-sm font-bold text-white shadow-md shadow-blue-500/20 transition-all hover:-translate-y-0.5 hover:shadow-lg">Save furniture</button>
            </form>
          </div>
        </details>
      </div>

      {lowStockCount > 0 && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-amber-800">
          <Boxes size={18} className="shrink-0" />
          <span><strong>{lowStockCount} item(s)</strong> are at or below their reorder level. Review stock before accepting more orders.</span>
        </div>
      )}

      <section className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
        {productList.map((product: any, index: number) => (
          <article key={product.id} style={{ animationDelay: Math.min(index * 55, 440) + "ms" }} className="product-card group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_3px_14px_rgba(15,23,42,0.035)] transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-200 hover:shadow-[0_18px_38px_rgba(37,99,235,0.13)]">
            <div className="product-image relative h-[190px] overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200">
              {product.image_url ? (
                <img src={product.image_url} alt={product.name} loading="lazy" className="h-full w-full object-cover transition-all duration-500 ease-out group-hover:scale-100 group-hover:object-contain group-hover:bg-slate-100" />
              ) : (
                <div className="flex h-full items-center justify-center text-6xl text-slate-400 transition-transform duration-500 group-hover:scale-110"><Armchair size={58} strokeWidth={1.2} /></div>
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/25 via-transparent to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-90" />
              <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                <span className="rounded-full border border-white/50 bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-700 shadow-sm backdrop-blur">{product.categories?.name ?? "Furniture"}</span>
              </div>
              <div className="absolute right-3 top-3">
                {!product.is_active ? <span className="rounded-full bg-slate-900/75 px-3 py-1 text-[10px] font-bold text-white backdrop-blur">Hidden</span> :
                  product.stock_quantity === 0 ? <span className="rounded-full bg-rose-600 px-3 py-1 text-[10px] font-bold text-white shadow-sm">Out of stock</span> :
                  product.stock_quantity <= product.reorder_level ? <span className="rounded-full bg-amber-400 px-3 py-1 text-[10px] font-bold text-amber-950 shadow-sm">Low stock</span> :
                  <span className="rounded-full bg-emerald-500/95 px-3 py-1 text-[10px] font-bold text-white shadow-sm">Available</span>}
              </div>
              <div className="absolute bottom-3 left-4 right-4 flex translate-y-2 items-center justify-between text-xs font-medium text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                <span>Product preview</span><span className="inline-flex items-center gap-1">Manage <ArrowUpRight size={13} /></span>
              </div>
            </div>

            <div className="p-4">
              <h2 className="line-clamp-1 text-[15px] font-bold text-slate-900 transition-colors duration-200 group-hover:text-blue-700">{product.name}</h2>
              <div className="mt-3 flex items-end justify-between gap-3">
                <div><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Selling price</p><p className="mt-0.5 text-xl font-extrabold tracking-tight text-slate-900">{php(product.price)}</p></div>
                <div className="text-right"><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Stock available</p><p className={"mt-0.5 text-sm font-bold " + (product.stock_quantity <= product.reorder_level ? "text-amber-600" : "text-slate-700")}>{product.stock_quantity} pcs</p></div>
              </div>

              <details className="group/manage mt-4 border-t border-slate-100 pt-3">
                <summary className="flex h-10 cursor-pointer list-none items-center justify-center gap-2 rounded-xl bg-slate-50 text-xs font-semibold text-slate-700 transition-all duration-200 hover:bg-blue-50 hover:text-blue-700 group-hover/manage:bg-blue-50">
                  Manage product <span className="text-base leading-none transition-transform duration-200 group-open/manage:rotate-45">＋</span>
                </summary>
                <div className="product-edit-panel mt-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                  <form action={updateProductDetails} className="space-y-2.5">
                    <input type="hidden" name="product_id" value={product.id} />
                    <input name="name" required defaultValue={product.name} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" />
                    <div className="grid grid-cols-2 gap-2">
                      <input name="price" type="number" min="0" step=".01" required defaultValue={product.price} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" />
                      <input name="reorder_level" type="number" min="0" defaultValue={product.reorder_level} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" />
                    </div>
                    <select name="category_id" defaultValue={product.category_id ?? ""} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10">
                      <option value="">Uncategorized</option>
                      {(categories ?? []).map((category: any) => <option key={category.id} value={category.id}>{category.name}</option>)}
                    </select>
                    <input name="image_url" defaultValue={product.image_url ?? ""} placeholder="Image URL" className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" />
                    <textarea name="description" rows={2} defaultValue={product.description ?? ""} placeholder="Description" className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" />
                    <button className="w-full rounded-lg bg-gradient-to-r from-[#2f66e9] to-[#4383f5] py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">Save changes</button>
                  </form>
                  <form action={toggleProductActive} className="mt-2">
                    <input type="hidden" name="product_id" value={product.id} />
                    <input type="hidden" name="is_active" value={String(product.is_active)} />
                    <button className="w-full rounded-lg border border-slate-200 bg-white py-2.5 text-xs font-semibold text-slate-600 transition-all hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700">
                      {product.is_active ? "Hide from store" : "Publish to store"}
                    </button>
                  </form>
                </div>
              </details>
            </div>
          </article>
        ))}
      </section>

      {!productList.length && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600"><Armchair size={26} /></span>
          <h3 className="mt-4 text-base font-bold text-slate-900">No furniture found</h3>
          <p className="mt-1 text-sm text-slate-500">{q ? "Try another search term or clear your search." : "Add your first furniture item to get started."}</p>
        </div>
      )}
    </div>
  );
}
