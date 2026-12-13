"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useState} from "react";
import {LayoutDashboard,Armchair,Users,Receipt,Boxes,Truck,Calculator,ChartNoAxesCombined,ShieldCheck,Settings,LogOut,ShoppingCart,ChevronDown} from "lucide-react";
import {LogoutButton} from "@/components/logout-button";

const items=[
 {href:"/admin",label:"Dashboard",icon:LayoutDashboard},
 {href:"/admin/products",label:"Product Management",icon:Armchair},
 {href:"/admin/customers",label:"Customer Management",icon:Users},
 {label:"Sales & POS",icon:Receipt,children:[
  {href:"/admin/sales",label:"Transaction/Sales"},
  {href:"/admin/pos",label:"POS / Cashier"},
 ]},
 {href:"/admin/inventory",label:"Inventory",icon:Boxes},
 {label:"Suppliers & Costing",icon:Truck,children:[
  {href:"/admin/suppliers",label:"Suppliers"},
  {href:"/admin/costing",label:"Product Costing"},
 ]},
 {href:"/admin/reports",label:"Reports",icon:ChartNoAxesCombined},
 {href:"/admin/users",label:"User Management",icon:ShieldCheck},
 {href:"/admin/settings",label:"Profile/Settings",icon:Settings},
];

export function AdminSidebar(){
 const pathname=usePathname();
 const [openGroups,setOpenGroups]=useState<string[]>([]);
 const toggleGroup=(label:string)=>setOpenGroups(current=>current.includes(label)?current.filter(x=>x!==label):[...current,label]);
 return <aside className="z-30 flex w-full shrink-0 flex-col border-r border-slate-200 bg-[#f7f8fa] md:fixed md:inset-y-0 md:left-0 md:w-[254px]">
  <div aria-label="P-Retail Furniture" className="flex h-[102px] shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-5"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2f66e9] text-lg font-extrabold text-white">P</div><span className="whitespace-nowrap text-[16px] font-extrabold tracking-tight text-[#161f31]">P-Retail Furniture</span></div>
  <nav className="flex flex-1 flex-col gap-0 py-5">{items.map(item=>{
   const Icon=item.icon;
   if(item.children){
    const active=item.children.some(child=>pathname===child.href||pathname.startsWith(child.href+"/"));
    const expanded=active||openGroups.includes(item.label);
    return <div key={item.label}>
     <button type="button" aria-expanded={expanded} onClick={()=>toggleGroup(item.label)} className={`relative flex h-[50px] w-full items-center gap-4 px-6 text-left text-[14px] transition-colors ${active?"bg-[#e8f0ff] font-bold text-[#2160db] before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:bg-[#2f66e9]":"font-normal text-[#59616d] hover:bg-white hover:text-slate-900"}`}>
      <Icon size={18} strokeWidth={active?2.3:1.7}/><span className="flex-1">{item.label}</span><ChevronDown size={15} className={`transition-transform ${expanded?"rotate-180":""}`}/>
     </button>
     {expanded&&<div className="bg-[#f0f3f8] py-1">{item.children.map(child=>{
      const childActive=pathname===child.href||pathname.startsWith(child.href+"/");
      return <Link key={child.href} href={child.href} className={`flex h-10 items-center pl-[58px] pr-4 text-[13px] transition-colors ${childActive?"font-semibold text-[#2160db]":"text-[#59616d] hover:bg-white hover:text-slate-900"}`}>{child.label}</Link>;
     })}</div>}
    </div>;
   }
   const active=pathname===item.href||(item.href!=="/admin"&&pathname.startsWith(item.href+"/"));
   return <Link key={item.href} href={item.href} className={`relative flex h-[50px] items-center gap-4 px-6 text-[14px] transition-colors ${active?"bg-[#e8f0ff] font-bold text-[#2160db] before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:bg-[#2f66e9]":"font-normal text-[#59616d] hover:bg-white hover:text-slate-900"}`}><Icon size={18} strokeWidth={active?2.3:1.7}/><span>{item.label}</span></Link>;
  })}</nav>
  <div className="border-t border-slate-200 px-5 py-5"><div className="flex items-center gap-3 text-[#66707c]"><LogOut size={18}/><LogoutButton/></div></div>
 </aside>;
}
