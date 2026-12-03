"use client";

import {useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {createClient} from "@/lib/supabase/client";

export function LoginForm(){
 const [email,setEmail]=useState("");
 const [password,setPassword]=useState("");
 const [error,setError]=useState<string|null>(null);
 const [loading,setLoading]=useState(false);
 const router=useRouter();
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setLoading(true);setError(null);
  const supabase=createClient();
  const {data,error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
  if(error){setError(error.message);setLoading(false);return;}
  const {data:profile}=await supabase.from("profiles").select("role,is_active").eq("id",data.user.id).maybeSingle();
  if(!profile?.is_active){await supabase.auth.signOut();setError("This account is disabled. Please contact the administrator.");setLoading(false);return;}
  router.replace(profile.role==="admin"?"/admin":"/retail");router.refresh();
 }
 return <main className="flex min-h-screen items-center justify-center bg-[#f5f6f8] px-4 py-10">
  <div className="w-full max-w-[468px] rounded-2xl border border-slate-200 bg-white px-8 py-10 shadow-sm sm:px-12">
   <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-2xl font-black text-white shadow-sm">P</div>
   <h1 className="mt-5 text-center text-[28px] font-extrabold tracking-tight text-slate-900">Welcome back</h1>
   <p className="mt-2 text-center text-[15px] text-slate-500">Sign in to manage P Retail furniture</p>
   <form onSubmit={submit} className="mt-8 space-y-5">
    <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-800">Email address</span><input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" className="h-12 w-full rounded-lg border border-slate-300 px-4 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"/></label>
    <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-800">Password</span><input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} className="h-12 w-full rounded-lg border border-slate-300 px-4 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"/></label>
    <div className="flex justify-end"><Link href="/auth/forgot-password" className="text-sm font-medium text-blue-700 hover:underline">Forgot password?</Link></div>
    {error&&<p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
    <button disabled={loading} className="h-[52px] w-full rounded-lg bg-blue-600 text-base font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60">{loading?"Signing in…":"Sign in"}</button>
   </form>
   <p className="mt-6 text-center text-sm text-slate-500">New to P Retail? <Link href="/auth/sign-up" className="font-semibold text-blue-700 hover:underline">Create a customer account</Link></p>
   <p className="mt-8 text-center text-xs text-slate-400">Secure access for administrators and customers</p>
  </div>
 </main>;
}
