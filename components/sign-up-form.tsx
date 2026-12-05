"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {createClient} from "@/lib/supabase/client";


function friendlySignupError(error:{message?:string;code?:string}){
 const detail=`${error.code??""} ${error.message??""}`.toLowerCase();
 if(detail.includes("over_email_send_rate_limit")||detail.includes("email rate limit exceeded")){
  return "Supabase has reached its built-in limit of 2 confirmation emails per hour for this whole project. Multiple accounts are allowed, but new customer sign-ups need confirmation email delivery. Please try again after the limit resets, or ask the system owner to configure custom SMTP.";
 }
 if(detail.includes("email_address_not_authorized")){
  return "The built-in Supabase email service only sends to project team addresses. Configure custom SMTP to send confirmation emails to customer addresses.";
 }
 return error.message||"Unable to create your account. Please try again.";
}

export function SignUpForm(){
 const [role,setRole]=useState<"customer"|"admin">("customer");
 const [fullName,setFullName]=useState(""); const [phone,setPhone]=useState("");
 const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
 const [repeatPassword,setRepeatPassword]=useState(""); const [adminCode,setAdminCode]=useState("");
 const [error,setError]=useState<string|null>(null); const [loading,setLoading]=useState(false);
 const router=useRouter();
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setError(null);
  if(password.length<8){setError("Use a password with at least 8 characters.");return;}
  if(password!==repeatPassword){setError("Passwords do not match.");return;}
  setLoading(true);
  if(role==="admin"){
   try{
    const response=await fetch("/api/auth/admin-register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({fullName:fullName.trim(),phone:phone.trim(),email:email.trim(),password,adminCode})});
    const result=await response.json();
    if(!response.ok) throw new Error(result.error||"Unable to create administrator account.");
    router.push("/auth/sign-up-success");return;
   }catch(err){setError(err instanceof Error?err.message:"Unable to create administrator account.");setLoading(false);return;}
  }
  const supabase=createClient();
  const {error}=await supabase.auth.signUp({email:email.trim(),password,options:{data:{full_name:fullName.trim(),phone:phone.trim()},emailRedirectTo:`${window.location.origin}/auth/confirm?next=/retail`}});
  if(error){setError(friendlySignupError(error));setLoading(false);return;}
  router.push("/auth/sign-up-success");
 }
 return <main className="flex min-h-screen items-center justify-center bg-[#f5f6f8] px-4 py-10"><div className="w-full max-w-[468px] rounded-2xl border border-slate-200 bg-white px-8 py-9 shadow-sm sm:px-12">
  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-2xl font-black text-white">P</div>
  <h1 className="mt-5 text-center text-[28px] font-extrabold tracking-tight">Create your account</h1><p className="mt-2 text-center text-sm text-slate-500">Join P-Retail Furniture</p>
  <div className="mt-6 grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
   <button type="button" onClick={()=>{setRole("customer");setError(null);}} className={`rounded-md py-2.5 text-sm font-semibold ${role==="customer"?"bg-white text-blue-700 shadow-sm":"text-slate-600"}`}>Customer</button>
   <button type="button" onClick={()=>{setRole("admin");setError(null);}} className={`rounded-md py-2.5 text-sm font-semibold ${role==="admin"?"bg-white text-blue-700 shadow-sm":"text-slate-600"}`}>Admin</button>
  </div>
  <p className="mt-3 text-center text-xs text-slate-500">{role==="admin"?"Administrator registration requires an authorization code.":"Create a customer account to browse and order furniture."}</p>
  <form onSubmit={submit} className="mt-6 space-y-4">
   <label className="block"><span className="mb-2 block text-sm font-semibold">Full name</span><input required value={fullName} onChange={e=>setFullName(e.target.value)} className="h-11 w-full rounded-lg border px-4 text-sm outline-none focus:border-blue-500"/></label>
   <label className="block"><span className="mb-2 block text-sm font-semibold">Phone number</span><input value={phone} onChange={e=>setPhone(e.target.value)} className="h-11 w-full rounded-lg border px-4 text-sm outline-none focus:border-blue-500" placeholder="09xx xxx xxxx"/></label>
   <label className="block"><span className="mb-2 block text-sm font-semibold">Email address</span><input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className="h-11 w-full rounded-lg border px-4 text-sm outline-none focus:border-blue-500"/></label>
   <label className="block"><span className="mb-2 block text-sm font-semibold">Password</span><input required type="password" autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} className="h-11 w-full rounded-lg border px-4 text-sm outline-none focus:border-blue-500" placeholder="At least 8 characters"/></label>
   <label className="block"><span className="mb-2 block text-sm font-semibold">Confirm password</span><input required type="password" autoComplete="new-password" value={repeatPassword} onChange={e=>setRepeatPassword(e.target.value)} className="h-11 w-full rounded-lg border px-4 text-sm outline-none focus:border-blue-500"/></label>
   {role==="admin"&&<label className="block"><span className="mb-2 block text-sm font-semibold">Admin authorization code</span><input required type="password" autoComplete="off" value={adminCode} onChange={e=>setAdminCode(e.target.value)} className="h-11 w-full rounded-lg border px-4 text-sm outline-none focus:border-blue-500" placeholder="Enter invitation code"/></label>}
   {error&&<p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
   <button disabled={loading} className="h-12 w-full rounded-lg bg-blue-600 font-bold text-white hover:bg-blue-700 disabled:opacity-60">{loading?"Creating account…":role==="admin"?"Create admin account":"Create customer account"}</button>
  </form>
  <p className="mt-6 text-center text-sm text-slate-500">Already have an account? <Link href="/auth/login" className="font-semibold text-blue-700 hover:underline">Sign in</Link></p>
 </div></main>;
}
