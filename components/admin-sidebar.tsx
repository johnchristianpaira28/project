"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {LayoutDashboard,Armchair,Users,Receipt,Boxes,Truck,Calculator,ChartNoAxesCombined,ShieldCheck,Settings,LogOut,ShoppingCart} from "lucide-react";
import {LogoutButton} from "@/components/logout-button";
const items=[
 {href:"/admin",label:"Dashboard",icon:LayoutDashboard},
 {href:"/admin/products",label:"Product Management",icon:Armchair},
 {href:"/admin/customers",label:"Customer Management",icon:Users},
 {href:"/admin/sales",label:"Transaction/Sales",icon:Receipt},
 {href:"/admin/pos",label:"POS / Cashier",icon:ShoppingCart},
 {href:"/admin/inventory",label:"Inventory",icon:Boxes},
 {href:"/admin/suppliers",label:"Suppliers",icon:Truck},
 {href:"/admin/costing",label:"Product Costing",icon:Calculator},
 {href:"/admin/reports",label:"Reports",icon:ChartNoAxesCombined},
 {href:"/admin/users",label:"User Management",icon:ShieldCheck},
 {href:"/admin/settings",label:"Profile/Settings",icon:Settings},
];
export function AdminSidebar(){
 const pathname=usePathname();
 return <aside className="z-30 flex w-full shrink-0 flex-col border-r border-slate-200 bg-[#f7f8fa] md:fixed md:inset-y-0 md:left-0 md:w-[254px]">
  <div aria-label="P-Retail Furniture" className="flex h-[102px] shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-5"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2f66e9] text-lg font-extrabold text-white">P</div><span className="whitespace-nowrap text-[16px] font-extrabold tracking-tight text-[#161f31]">P-Retail Furniture</span></div>
  <nav className="flex flex-1 flex-col gap-0 py-5">{items.map(item=>{const active=pathname===item.href||(item.href!=="/admin"&&pathname.startsWith(item.href+"/"));const Icon=item.icon;return <Link key={item.href} href={item.href} className={`relative flex h-[50px] items-center gap-4 px-6 text-[14px] transition-colors ${active?"bg-[#e8f0ff] font-bold text-[#2160db] before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:bg-[#2f66e9]":"font-normal text-[#59616d] hover:bg-white hover:text-slate-900"}`}><Icon size={18} strokeWidth={active?2.3:1.7}/><span>{item.label}</span></Link>})}</nav>
  <div className="border-t border-slate-200 px-5 py-5"><div className="flex items-center gap-3 text-[#66707c]"><LogOut size={18}/><LogoutButton/></div></div>
 </aside>;
}
