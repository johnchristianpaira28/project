"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {createClient} from "@/lib/supabase/client";

export function UpdatePasswordForm(){
 const [password,setPassword]=useState("");
 const [confirm,setConfirm]=useState("");
 const [error,setError]=useState<string|null>(null);
 const [expired,setExpired]=useState(false);
 const [loading,setLoading]=useState(false);
 const router=useRouter();

 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();
  setError(null);
  setExpired(false);
  if(password.length<8){setError("Password must be at least 8 characters.");return;}
  if(password!==confirm){setError("Passwords do not match.");return;}
  setLoading(true);
  const supabase=createClient();
  const {data:{session}}=await supabase.auth.getSession();
  if(!session){setExpired(true);setLoading(false);return;}
  const {error}=await supabase.auth.updateUser({password});
  if(error){setError(error.message);setLoading(false);return;}
  const {data:profile}=await supabase.from("profiles").select("role").eq("id",session.user.id).maybeSingle();
  router.replace(profile?.role==="admin"?"/admin":"/retail");
  router.refresh();
 }

 return <main className="flex min-h-screen items-center justify-center bg-[#f5f6f8] px-4 py-10"><div className="w-full max-w-[468px] rounded-[13px] border border-[#d9e0e9] bg-white px-[46px] py-[44px] shadow-[0_2px_6px_rgba(15,23,42,.06)]">
  <div className="mx-auto flex h-[47px] w-[47px] items-center justify-center rounded-[10px] bg-[#2f66e9] text-[22px] font-extrabold text-white">P</div>
  <h1 className="mt-[18px] text-center text-[28px] font-extrabold tracking-tight text-[#182338]">Set a new password</h1>
  <p className="mt-2 text-center text-[15px] text-[#8a96a8]">Choose a new password for your account.</p>
  <form onSubmit={submit} className="mt-[34px] space-y-[20px]">
   <label className="block"><span className="mb-[9px] block text-[14px] font-semibold text-[#172033]">New password</span><input type="password" autoComplete="new-password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)} className="h-[50px] w-full rounded-[9px] border border-[#d6dce5] bg-white px-4 text-[14px] outline-none focus:border-[#2f66e9] focus:ring-2 focus:ring-blue-100"/></label>
   <label className="block"><span className="mb-[9px] block text-[14px] font-semibold text-[#172033]">Confirm new password</span><input type="password" autoComplete="new-password" required minLength={8} value={confirm} onChange={e=>setConfirm(e.target.value)} className="h-[50px] w-full rounded-[9px] border border-[#d6dce5] bg-white px-4 text-[14px] outline-none focus:border-[#2f66e9] focus:ring-2 focus:ring-blue-100"/></label>
   {error&&<p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
   {expired&&<p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">This reset link is invalid or has expired. <Link href="/auth/forgot-password" className="font-semibold underline">Request a new one</Link>.</p>}
   <button disabled={loading} className="mt-[7px] h-[53px] w-full rounded-[9px] bg-[#2f66e9] text-[16px] font-bold text-white transition hover:bg-[#2459d7] disabled:opacity-60">{loading?"Saving…":"Save new password"}</button>
  </form>
 </div></main>;
}
