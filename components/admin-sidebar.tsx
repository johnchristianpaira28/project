"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {LayoutDashboard,Armchair,Users,Receipt,Boxes,ChartNoAxesCombined,ShieldCheck,Settings,Store,PackageSearch} from "lucide-react";
const items=[
 {href:"/admin",label:"Dashboard",icon:LayoutDashboard},
 {href:"/admin/products",label:"Product Management",icon:Armchair},
 {href:"/admin/customers",label:"Customer Management",icon:Users},
 {href:"/admin/sales",label:"Transaction / Sales",icon:Receipt},
 {href:"/admin/inventory",label:"Inventory",icon:Boxes},
 {href:"/admin/reports",label:"Reports",icon:ChartNoAxesCombined},
 {href:"/admin/users",label:"User Management",icon:ShieldCheck},
 {href:"/admin/settings",label:"Profile / Settings",icon:Settings},
];
export function AdminSidebar(){
 const pathname=usePathname();
 return <aside className="flex w-full flex-col border-r border-slate-200 bg-white md:fixed md:inset-y-0 md:left-0 md:w-64">
  <div className="flex h-[76px] items-center gap-3 border-b px-5"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-lg font-black text-white">P</div><div><p className="font-extrabold tracking-tight">P Retail Co.</p><p className="text-[11px] text-slate-500">Furniture Management</p></div></div>
  <nav className="grid grid-cols-2 gap-1 p-3 md:flex-1 md:grid-cols-1 md:content-start">{items.map(item=>{const active=pathname===item.href||(item.href!=="/admin"&&pathname.startsWith(item.href+"/"));const Icon=item.icon;return <Link key={item.href} href={item.href} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${active?"bg-blue-50 text-blue-700 ring-1 ring-blue-100":"text-slate-600 hover:bg-slate-50 hover:text-slate-950"}`}><Icon size={18}/><span>{item.label}</span></Link>})}</nav>
  <div className="hidden border-t p-3 md:block"><Link href="/retail" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"><Store size={18}/>View Store</Link><Link href="/erp" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"><PackageSearch size={18}/>Company ERP</Link></div>
 </aside>
}
