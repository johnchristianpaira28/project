"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/lib/supabase/client";
import {LogOut,LoaderCircle} from "lucide-react";
export function LogoutButton(){
 const router=useRouter();
 const [loading,setLoading]=useState(false);
 async function logout(){
  if(loading)return;
  setLoading(true);
  const supabase=createClient();
  const {error}=await supabase.auth.signOut();
  if(error){setLoading(false);return;}
  router.replace("/auth/login");
  router.refresh();
 }
 return <button type="button" onClick={logout} disabled={loading} aria-label="Log out" className="group inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-[13px] font-semibold text-slate-600 shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 hover:shadow-md active:translate-y-0 active:scale-[.97] disabled:cursor-wait disabled:opacity-70">
  {loading?<LoaderCircle size={15} className="animate-spin"/>:<LogOut size={15} className="transition-transform duration-150 group-hover:translate-x-0.5"/>}
  {loading?"Signing out…":"Log out"}
 </button>;
}