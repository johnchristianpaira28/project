"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {createClient} from "@/lib/supabase/client";
export function LoginForm(){
 const [email,setEmail]=useState("");const [password,setPassword]=useState("");const [error,setError]=useState<string|null>(null);const [loading,setLoading]=useState(false);const router=useRouter();
 async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setLoading(true);setError(null);const supabase=createClient();const {data,error}=await supabase.auth.signInWithPassword({email:email.trim(),password});if(error){setError(error.message);setLoading(false);return;}const {data:profile}=await supabase.from("profiles").select("role,is_active").eq("id",data.user.id).maybeSingle();if(!profile?.is_active){await supabase.auth.signOut();setError("This account is disabled. Please contact the administrator.");setLoading(false);return;}router.replace(profile.role==="admin"?"/admin":"/retail");router.refresh();}
 return <main className="flex min-h-screen items-center justify-center bg-[#f5f6f8] px-4 py-10"><div className="w-full max-w-[468px] rounded-[13px] border border-[#d9e0e9] bg-white px-[46px] py-[44px] shadow-[0_2px_6px_rgba(15,23,42,.06)]">
  <div className="mx-auto flex h-[47px] w-[47px] items-center justify-center rounded-[10px] bg-[#2f66e9] text-[22px] font-extrabold text-white">P</div>
  <h1 className="mt-[18px] text-center text-[28px] font-extrabold tracking-tight text-[#182338]">Welcome back</h1>
  <p className="mt-2 text-center text-[15px] text-[#8a96a8]">Sign in to manage P-Retail Furniture assets</p>
  <form onSubmit={submit} className="mt-[34px] space-y-[20px]">
   <label className="block"><span className="mb-[9px] block text-[14px] font-semibold text-[#172033]">Email address</span><input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} className="h-[50px] w-full rounded-[9px] border border-[#d6dce5] bg-white px-4 text-[14px] text-[#263248] outline-none focus:border-[#2f66e9] focus:ring-2 focus:ring-blue-100"/></label>
   <label className="block"><span className="mb-[9px] block text-[14px] font-semibold text-[#172033]">Password</span><input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} className="h-[50px] w-full rounded-[9px] border border-[#d6dce5] bg-white px-4 text-[14px] outline-none focus:border-[#2f66e9] focus:ring-2 focus:ring-blue-100"/></label>
   <div className="-mt-2 text-right"><Link href="/auth/forgot-password" className="text-sm font-semibold text-[#2f66e9] hover:underline">Forgot password?</Link></div>
   {error&&<p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
   <button disabled={loading} className="mt-[7px] h-[53px] w-full rounded-[9px] bg-[#2f66e9] text-[16px] font-bold text-white transition hover:bg-[#2459d7] disabled:opacity-60">{loading?"Signing in…":"Sign in"}</button>
  </form>
  <p className="mt-6 text-center text-sm text-[#8a96a8]">Don't have an account? <Link href="/auth/sign-up" className="font-semibold text-[#2f66e9] hover:underline">Create account</Link></p>
  <div className="mt-5 border-t border-[#edf0f4] pt-5"><Link href="/retail" className="flex h-[48px] w-full items-center justify-center rounded-[9px] border border-[#2f66e9] bg-white text-[14px] font-bold text-[#2f66e9] transition hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-100">Browse as customer <span aria-hidden="true" className="ml-2">→</span></Link><p className="mt-2 text-center text-xs text-[#8a96a8]">Explore furniture without signing in. Sign in or create an account when you’re ready to order.</p></div>
 </div></main>;
}
