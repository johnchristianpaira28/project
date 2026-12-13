"use client";
import type {ReactNode} from "react";
import {usePathname} from "next/navigation";
import Link from "next/link";
import {ShoppingCart} from "lucide-react";
import {AdminSidebar} from "@/components/admin-sidebar";
export function AdminShell({children}:{children:ReactNode;userName?:string;email?:string}){
 const pathname=usePathname();
 const titles:[string,string][]=[
  ["/admin/products","Product Management"],["/admin/customers","Customer Management"],["/admin/sales","Transaction/Sales"],["/admin/pos","POS / Cashier"],["/admin/inventory","Inventory"],["/admin/costing","Product Costing"],["/admin/reports","Reports"],["/admin/users","User Management"],["/admin/settings","Profile/Settings"]
 ];
 const pageTitle=pathname==="/admin"?"Dashboard":titles.find(([p])=>pathname.startsWith(p))?.[1]??"Dashboard";
 return <div className="min-h-screen bg-[#f5f6f8] text-[#172033] md:pl-[254px]"><AdminSidebar/><div className="min-h-screen"><header className="sticky top-0 z-20 flex h-[102px] items-center justify-between border-b border-slate-200 bg-white px-5 md:px-[30px]"><h1 className="text-[24px] font-bold tracking-tight text-[#172033]">{pageTitle}</h1><div className="flex items-center gap-3">{pathname==="/admin/products"&&<Link href="/retail" className="mr-2 inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"><ShoppingCart size={16}/> Cart</Link>}<div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e2e8f0] text-[11px] font-bold text-[#435064]">A</div><div className="leading-tight"><p className="text-[14px] font-medium text-[#303744]">Admin</p><p className="mt-1 text-[12px] text-[#8a929d]">Administrator</p></div></div></header><main className="min-h-[calc(100vh-102px)] px-5 py-7 md:px-[30px] md:py-[30px]">{children}</main></div></div>;
}
