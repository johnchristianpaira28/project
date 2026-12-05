import Link from "next/link";
import type { ReactNode } from "react";

export function ErpShell({title,description,children}:{title:string;description:string;children:ReactNode}) {
 return <main className="min-h-screen bg-slate-50 text-slate-900">
  <header className="border-b bg-white"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
   <Link href="/erp" className="text-lg font-black tracking-tight text-indigo-700">P-Retail Furniture <span className="font-medium text-slate-500">ERP</span></Link>
   <nav className="flex flex-wrap gap-4 text-sm font-semibold"><Link href="/erp" className="hover:text-indigo-700">Owner Dashboard</Link><Link href="/manufacturing" className="hover:text-indigo-700">Manufacturing</Link><Link href="/retail" className="hover:text-indigo-700">Retail</Link><Link href="/logistics" className="hover:text-indigo-700">Logistics</Link></nav>
  </div></header>
  <section className="mx-auto max-w-7xl px-5 py-9"><div className="mb-8"><p className="text-xs font-bold uppercase tracking-[.2em] text-indigo-700">Enterprise operations</p><h1 className="mt-2 text-3xl font-black">{title}</h1><p className="mt-2 max-w-3xl text-slate-600">{description}</p></div>{children}</section>
 </main>
}
export function Metric({label,value,note}:{label:string;value:string|number;note?:string}) {
 return <article className="rounded-2xl border bg-white p-5 shadow-sm"><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-2 text-3xl font-black tracking-tight">{value}</p>{note&&<p className="mt-1 text-xs text-slate-500">{note}</p>}</article>
}
export function DataTable({headers,rows,empty}:{headers:string[];rows:string[][];empty:string}) {
 return <div className="overflow-x-auto rounded-2xl border bg-white"><table className="w-full text-left text-sm"><thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-500"><tr>{headers.map(h=><th key={h} className="px-4 py-3 font-bold">{h}</th>)}</tr></thead><tbody className="divide-y">{rows.length?rows.map((row,i)=><tr key={i} className="hover:bg-slate-50">{row.map((cell,j)=><td key={j} className="px-4 py-3">{cell||"—"}</td>)}</tr>):<tr><td colSpan={headers.length} className="px-4 py-8 text-center text-slate-500">{empty}</td></tr>}</tbody></table></div>
}
