"use client";
import {useState} from "react";
import Link from "next/link";
import {createClient} from "@/lib/supabase/client";

export function ForgotPasswordForm(){
 const [email,setEmail]=useState("");
 const [error,setError]=useState<string|null>(null);
 const [sent,setSent]=useState(false);
 const [loading,setLoading]=useState(false);

 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();
  setLoading(true);
  setError(null);
  const supabase=createClient();
  const redirectTo=`${window.location.origin}/auth/callback?next=/auth/update-password`;
  const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo});
  setLoading(false);
  if(error){setError(error.message);return;}
  setSent(true);
 }

 return <main className="flex min-h-screen items-center justify-center bg-[#f5f6f8] px-4 py-10"><div className="w-full max-w-[468px] rounded-[13px] border border-[#d9e0e9] bg-white px-[46px] py-[44px] shadow-[0_2px_6px_rgba(15,23,42,.06)]">
  <div className="mx-auto flex h-[47px] w-[47px] items-center justify-center rounded-[10px] bg-[#2f66e9] text-[22px] font-extrabold text-white">P</div>
  {sent?<>
   <h1 className="mt-[18px] text-center text-[28px] font-extrabold tracking-tight text-[#182338]">Check your email</h1>
   <p className="mt-3 text-center text-[15px] leading-6 text-[#8a96a8]">If an account exists for <span className="font-semibold text-[#172033]">{email.trim()}</span>, we've sent a link to reset your password. Open the link using the same browser, then choose a new password. Check your spam folder if you don't see it.</p>
   <Link href="/auth/login" className="mt-8 flex h-[53px] w-full items-center justify-center rounded-[9px] bg-[#2f66e9] text-[16px] font-bold text-white transition hover:bg-[#2459d7]">Back to sign in</Link>
  </>:<>
   <h1 className="mt-[18px] text-center text-[28px] font-extrabold tracking-tight text-[#182338]">Forgot your password?</h1>
   <p className="mt-2 text-center text-[15px] text-[#8a96a8]">Enter your account email and we'll send you a secure reset link.</p>
   <form onSubmit={submit} className="mt-[34px] space-y-[20px]">
    <label className="block"><span className="mb-[9px] block text-[14px] font-semibold text-[#172033]">Email address</span><input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} className="h-[50px] w-full rounded-[9px] border border-[#d6dce5] bg-white px-4 text-[14px] text-[#263248] outline-none focus:border-[#2f66e9] focus:ring-2 focus:ring-blue-100"/></label>
    {error&&<p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
    <button disabled={loading} className="mt-[7px] h-[53px] w-full rounded-[9px] bg-[#2f66e9] text-[16px] font-bold text-white transition hover:bg-[#2459d7] disabled:opacity-60">{loading?"Sending…":"Send reset link"}</button>
   </form>
   <p className="mt-6 text-center text-sm text-[#8a96a8]">Remembered it? <Link href="/auth/login" className="font-semibold text-[#2f66e9] hover:underline">Sign in</Link></p>
  </>}
 </div></main>;
}
