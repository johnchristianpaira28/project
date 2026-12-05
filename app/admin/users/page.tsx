import {createClient} from "@/lib/supabase/server";
import {changeUserRole,changeUserStatus,createCustomerAccount} from "@/app/admin/actions";
export const dynamic="force-dynamic";
export default async function UsersPage({searchParams}:{searchParams:Promise<{q?:string;created?:string;error?:string}>}){
 const {q="",created,error}=await searchParams;
 const supabase=await createClient();const {data,error:loadError}=await supabase.rpc("admin_user_directory");
 const rows=(data??[]).filter((u:any)=>[u.full_name,u.email,u.role].some(v=>String(v??"").toLowerCase().includes(q.toLowerCase())));
 const messages:Record<string,string>={
  invalid:"Enter a name, a valid email, and a password with at least 8 characters.",
  config:"Customer account creation is not configured. Ask the system owner to check the server-side Supabase service key.",
  exists:"An account with that email address already exists.",
  create:"Unable to create the customer account. Check the details and try again.",
  profile:"The customer login was created, but the profile could not be saved. Please contact the system owner."
 };
 return <div>
  <section className="mb-5 rounded-[8px] border border-[#dfe3e8] bg-white p-5">
   <div className="mb-4"><h2 className="text-[16px] font-bold text-[#182235]">Create customer account</h2><p className="mt-1 text-[13px] text-[#7c8591]">Create a customer login without sending a confirmation email. Only use this for an email address you have verified belongs to the customer.</p></div>
   {created&&<p role="status" className="mb-4 rounded-[6px] bg-[#ddf7e9] px-3 py-2 text-[13px] font-medium text-[#16834d]">Customer account created. The customer can sign in with the email and password you provided.</p>}
   {error&&messages[error]&&<p role="alert" className="mb-4 rounded-[6px] bg-[#fff0f0] px-3 py-2 text-[13px] text-[#c62828]">{messages[error]}</p>}
   <form action={createCustomerAccount} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
    <label className="block text-[12px] font-semibold text-[#313b4b]">Full name<input name="full_name" required autoComplete="name" placeholder="Customer name" className="mt-1.5 h-[42px] w-full rounded-[6px] border border-[#d9dfe7] px-3 text-[13px] font-normal outline-none focus:border-[#2f66e9]"/></label>
    <label className="block text-[12px] font-semibold text-[#313b4b]">Email address<input name="email" type="email" required autoComplete="email" placeholder="customer@example.com" className="mt-1.5 h-[42px] w-full rounded-[6px] border border-[#d9dfe7] px-3 text-[13px] font-normal outline-none focus:border-[#2f66e9]"/></label>
    <label className="block text-[12px] font-semibold text-[#313b4b]">Temporary password<input name="password" type="password" required minLength={8} autoComplete="new-password" placeholder="At least 8 characters" className="mt-1.5 h-[42px] w-full rounded-[6px] border border-[#d9dfe7] px-3 text-[13px] font-normal outline-none focus:border-[#2f66e9]"/></label>
    <label className="block text-[12px] font-semibold text-[#313b4b]">Phone number (optional)<input name="phone" type="tel" autoComplete="tel" placeholder="09xx xxx xxxx" className="mt-1.5 h-[42px] w-full rounded-[6px] border border-[#d9dfe7] px-3 text-[13px] font-normal outline-none focus:border-[#2f66e9]"/></label>
    <div className="sm:col-span-2 xl:col-span-4"><button className="rounded-[6px] bg-[#2f66e9] px-5 py-2.5 text-[13px] font-bold text-white hover:bg-blue-700">Create customer account</button><p className="mt-2 text-[11px] text-[#8a929d]">New accounts receive the Customer role only. Share the temporary password privately.</p></div>
   </form>
  </section>
  <div className="mb-5 flex justify-end"><form action="/admin/users" className="w-full sm:w-[340px]"><input name="q" defaultValue={q} placeholder="Search user management..." className="h-[48px] w-full rounded-[7px] border border-[#dce1e7] bg-white px-4 text-[14px] outline-none focus:border-[#2f66e9]"/></form></div>
  <div className="overflow-x-auto rounded-[8px] border border-[#dfe3e8] bg-white"><table className="w-full min-w-[780px] text-left text-[14px]"><thead className="border-b border-[#dfe3e8] bg-[#fafbfc]"><tr>{["Name","Role","Email","Status"].map(x=><th key={x} className="px-5 py-[18px] font-bold text-[#182235]">{x}</th>)}</tr></thead><tbody className="divide-y divide-[#e6e9ed]">{rows.map((u:any)=><tr key={u.id} className="h-[58px]"><td className="px-5 py-3 font-semibold text-[#182235]">{u.full_name||"User"}</td><td className="px-5 py-3"><div className="flex items-center gap-2"><span className="text-[#6d7682]">{u.role==="admin"?"Administrator":"Customer"}</span><details className="relative"><summary className="cursor-pointer list-none text-[11px] text-[#2f66e9]">Edit</summary><form action={changeUserRole} className="absolute left-0 z-10 mt-1 flex w-[160px] gap-1 rounded border bg-white p-2 shadow-lg"><input type="hidden" name="user_id" value={u.id}/><select name="role" defaultValue={u.role} className="min-w-0 flex-1 rounded border px-1 py-1 text-xs"><option value="customer">Customer</option><option value="admin">Administrator</option></select><button className="rounded bg-[#2f66e9] px-2 text-xs text-white">Save</button></form></details></div></td><td className="px-5 py-3 text-[#7c8591]">{u.email}</td><td className="px-5 py-3"><div className="flex items-center gap-2"><span className={`rounded-[6px] px-3 py-1.5 text-[12px] font-bold ${u.is_active?"bg-[#ddf7e9] text-[#189a57]":"bg-[#edf0f4] text-[#657080]"}`}>{u.is_active?"Active":"Inactive"}</span><form action={changeUserStatus}><input type="hidden" name="user_id" value={u.id}/><input type="hidden" name="is_active" value={String(u.is_active)}/><button className="text-[11px] font-semibold text-[#2f66e9]">{u.is_active?"Disable":"Enable"}</button></form></div></td></tr>)}</tbody></table>{loadError&&<p className="p-5 text-sm text-rose-700">{loadError.message}</p>}{!loadError&&!rows.length&&<p className="p-8 text-center text-sm text-slate-500">No users found.</p>}</div>
 </div>;
}
