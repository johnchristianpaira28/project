"use client";
import type {ReactNode} from "react";
import {usePathname} from "next/navigation";
import Link from "next/link";
import {ShoppingCart} from "lucide-react";
import {AdminSidebar} from "@/components/admin-sidebar";
export function AdminShell({children,userName,email}:{children:ReactNode;userName:string;email:string}){
 const pathname=usePathname();
 const titles:[string,string][]=[
  ["/admin/products","Product Management"],["/admin/customers","Customer Management"],["/admin/sales","Transaction/Sales"],["/admin/inventory","Inventory"],["/admin/reports","Reports"],["/admin/users","User Management"],["/admin/settings","Profile/Settings"]
 ];
 const pageTitle=pathname==="/admin"?"Dashboard":titles.find(([p])=>pathname.startsWith(p))?.[1]??"Dashboard";
 const initials=(userName||"Administrator").split(" ").map(s=>s[0]).join("").slice(0,2).toUpperCase();
 return <div className="min-h-screen bg-[#f5f6f8] text-[#172033] md:pl-[254px]"><AdminSidebar/><div className="min-h-screen"><header className="sticky top-0 z-20 flex h-[102px] items-center justify-between border-b border-slate-200 bg-white px-5 md:px-[30px]"><h1 className="text-[24px] font-bold tracking-tight text-[#172033]">{pageTitle}</h1><div className="flex items-center gap-3">{pathname==="/admin/products"&&<Link href="/retail" className="mr-2 inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"><ShoppingCart size={16}/> Cart</Link>}<div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e2e8f0] text-[11px] font-bold text-[#435064]">{initials}</div><div className="hidden sm:block"><p className="text-[14px] text-[#303744]">{userName||"Administrator"}</p><p className="text-[11px] text-slate-400">{email}</p></div></div></header><main className="min-h-[calc(100vh-102px)] px-5 py-7 md:px-[30px] md:py-[30px]">{children}</main></div></div>;
}
