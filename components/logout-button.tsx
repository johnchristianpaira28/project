"use client";
import {createClient} from "@/lib/supabase/client";
import {useRouter} from "next/navigation";
export function LogoutButton(){
 const router=useRouter();
 async function logout(){const supabase=createClient();await supabase.auth.signOut();router.push("/auth/login");router.refresh();}
 return <button type="button" onClick={logout} className="text-[14px] text-[#77808c] hover:text-slate-900">Logout</button>;
}