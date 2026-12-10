import {createClient} from "@/lib/supabase/server";
import {FormSubmitButton} from "@/components/form-submit-button";
import {createClient as createAdminClient} from "@supabase/supabase-js";
import {changeUserRole,changeUserStatus,createCustomerAccount,createStaffManagerAccount,resetUserPassword} from "@/app/admin/actions";
export const dynamic="force-dynamic";
const dateLabel=(value:string)=>new Date(value).toLocaleDateString("en-PH",{year:"numeric",month:"short",day:"numeric"});
const orgLabels:Record<string,string>={manufacturing:"Furniture Manufacturing",retail:"Furniture Retail & Sales",logistics:"Furniture Delivery & Logistics"};
export default async function UsersPage({searchParams}:{searchParams:Promise<{q?:string;created?:string;reset?:string;error?:string;staff_created?:string}>}){
 const {q="",created,reset,error,staff_created}=await searchParams;
 const supabase=await createClient();
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,serviceKey=process.env.SUPABASE_SERVICE_ROLE_KEY;
 let organizations:any[]=[];let membershipRows:any[]=[];let accessError=false;
 let data:any[]|null=null;let loadError:any=null;
 if(url&&serviceKey){
  const admin=createAdminClient(url,serviceKey,{auth:{autoRefreshToken:false,persistSession:false}});
  const [directoryResult,orgResult,memberResult]=await Promise.all([
   supabase.rpc("admin_user_directory"),
   admin.from("organizations").select("id,name,slug").in("slug",["manufacturing","retail","logistics"]).order("name"),
   admin.from("org_members").select("user_id,role,organizations(slug,name)")
  ]);
  data=directoryResult.data;loadError=directoryResult.error;
  organizations=orgResult.data??[];membershipRows=memberResult.data??[];
  accessError=!!orgResult.error||!!memberResult.error;
 }else{
  const directoryResult=await supabase.rpc("admin_user_directory");
  data=directoryResult.data;loadError=directoryResult.error;accessError=true;
 }
 const membershipByUser=new Map<string,any[]>();
 for(const m of membershipRows){const list=membershipByUser.get(m.user_id)??[];list.push(m);membershipByUser.set(m.user_id,list);}
 const rows=(data??[]).filter((u:any)=>[u.full_name,u.email,u.role,...(membershipByUser.get(u.id)??[]).map((m:any)=>m.role+" "+m.organizations?.name)].some(v=>String(v??"").toLowerCase().includes(q.toLowerCase())));
 const messages:Record<string,string>={
  invalid:"Enter a name, a valid email, and a password with at least 8 characters.",
  config:"Account management is not configured. Ask the system owner to check the server-side Supabase service key.",
  exists:"An account with that email address already exists.",
  create:"Unable to create the customer account. Check the details and try again.",
  profile:"The account was created, but its profile could not be saved.",
  reset_invalid:"Enter a temporary password with at least 8 characters.",
  reset_self:"Use your own profile's password recovery flow to change the administrator password.",
  reset_failed:"Unable to reset that password. Check the account and try again.",
  staff_invalid:"Complete all staff/manager fields and use a password with at least 8 characters.",
  staff_org:"The selected department could not be found.",
  staff_create:"Unable to create the staff/manager login. Check the email and try again.",
  staff_membership:"The login was created but department access could not be assigned. Contact the system owner."
 };
 return <div className="space-y-5">
  <section className="rounded-[8px] border border-[#dfe3e8] bg-white p-5">
   <div className="mb-4"><h2 className="text-[16px] font-bold text-[#182235]">Create customer account</h2><p className="mt-1 text-[13px] text-[#7c8591]">Create a customer login without sending a confirmation email. Only use an email address you have verified belongs to the customer.</p></div>
   {created&&<p role="status" className="mb-4 rounded-[6px] bg-[#ddf7e9] px-3 py-2 text-[13px] font-medium text-[#16834d]">Customer account created successfully.</p>}
   {reset&&<p role="status" className="mb-4 rounded-[6px] bg-[#ddf7e9] px-3 py-2 text-[13px] font-medium text-[#16834d]">Password updated. Share the temporary password securely with the account owner.</p>}
   {error&&messages[error]&&<p role="alert" className="mb-4 rounded-[6px] bg-[#fff0f0] px-3 py-2 text-[13px] text-[#c62828]">{messages[error]}</p>}
   <form action={createCustomerAccount} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
    <label className="block text-[12px] font-semibold text-[#313b4b]">Full name<input name="full_name" required autoComplete="name" placeholder="Customer name" className="mt-1.5 h-[42px] w-full rounded-[6px] border border-[#d9dfe7] px-3 text-[13px] font-normal outline-none focus:border-[#2f66e9]"/></label>
    <label className="block text-[12px] font-semibold text-[#313b4b]">Email address<input name="email" type="email" required autoComplete="email" placeholder="customer@example.com" className="mt-1.5 h-[42px] w-full rounded-[6px] border border-[#d9dfe7] px-3 text-[13px] font-normal outline-none focus:border-[#2f66e9]"/></label>
    <label className="block text-[12px] font-semibold text-[#313b4b]">Temporary password<input name="password" type="password" required minLength={8} autoComplete="new-password" placeholder="At least 8 characters" className="mt-1.5 h-[42px] w-full rounded-[6px] border border-[#d9dfe7] px-3 text-[13px] font-normal outline-none focus:border-[#2f66e9]"/></label>
    <label className="block text-[12px] font-semibold text-[#313b4b]">Phone number (optional)<input name="phone" type="tel" autoComplete="tel" placeholder="09xx xxx xxxx" className="mt-1.5 h-[42px] w-full rounded-[6px] border border-[#d9dfe7] px-3 text-[13px] font-normal outline-none focus:border-[#2f66e9]"/></label>
    <div className="sm:col-span-2 xl:col-span-4"><FormSubmitButton label="Create customer account" pendingLabel="Creating account..." className="rounded-[6px] bg-[#2f66e9] px-5 py-2.5 text-[13px] font-bold text-white hover:bg-blue-700"/></div>
   </form>
  </section>
  <section className="rounded-[8px] border border-[#dfe3e8] bg-white p-5">
   <div className="mb-4"><h2 className="text-[16px] font-bold text-[#182235]">Create staff or manager account</h2><p className="mt-1 text-[13px] text-[#7c8591]">Choose a department and access level. Staff and managers are assigned to one organization; their base profile remains a standard authenticated account.</p></div>
   {staff_created&&<p role="status" className="mb-4 rounded-[6px] bg-[#ddf7e9] px-3 py-2 text-[13px] font-medium text-[#16834d]">Staff/manager account created and department access assigned.</p>}
   {error&&messages[error]&&<p role="alert" className="mb-4 rounded-[6px] bg-[#fff0f0] px-3 py-2 text-[13px]">{messages[error]}</p>}
   {accessError&&<p role="alert" className="mb-3 rounded-[6px] bg-[#fff5df] px-3 py-2 text-[12px] text-[#8a5a00]">Department list could not be loaded. Check the server-side Supabase service key.</p>}
   <form action={createStaffManagerAccount} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
    <label className="block text-[12px] font-semibold text-[#313b4b]">Full name<input name="full_name" required placeholder="Employee full name" className="mt-1.5 h-[42px] w-full rounded-[6px] border border-[#d9dfe7] px-3 text-[13px] font-normal"/></label>
    <label className="block text-[12px] font-semibold text-[#313b4b]">Email address<input name="email" type="email" required placeholder="employee@example.com" className="mt-1.5 h-[42px] w-full rounded-[6px] border border-[#d9dfe7] px-3 text-[13px] font-normal"/></label>
    <label className="block text-[12px] font-semibold text-[#313b4b]">Temporary password<input name="password" type="password" required minLength={8} placeholder="At least 8 characters" className="mt-1.5 h-[42px] w-full rounded-[6px] border border-[#d9dfe7] px-3 text-[13px] font-normal"/></label>
    <label className="block text-[12px] font-semibold text-[#313b4b]">Phone number (optional)<input name="phone" type="tel" placeholder="09xx xxx xxxx" className="mt-1.5 h-[42px] w-full rounded-[6px] border border-[#d9dfe7] px-3 text-[13px] font-normal"/></label>
    <label className="block text-[12px] font-semibold text-[#313b4b]">Department<select name="org_slug" required className="mt-1.5 h-[42px] w-full rounded-[6px] border border-[#d9dfe7] bg-white px-3 text-[13px]">{organizations.map((o:any)=><option key={o.id} value={o.slug}>{o.name}</option>)}</select></label>
    <label className="block text-[12px] font-semibold text-[#313b4b]">Access level<select name="org_role" required className="mt-1.5 h-[42px] w-full rounded-[6px] border border-[#d9dfe7] bg-white px-3 text-[13px]"><option value="staff">Staff</option><option value="manager">Manager</option></select></label>
    <div className="sm:col-span-2 xl:col-span-3"><FormSubmitButton label="Create staff/manager account" pendingLabel="Creating account..." disabled={!organizations.length} className="rounded-[6px] bg-[#2f66e9] px-5 py-2.5 text-[13px] font-bold text-white hover:bg-blue-700 disabled:opacity-50"/><p className="mt-2 text-[11px] text-[#8a929d]">The account is created in Supabase Auth and its department role is saved in org_members.</p></div>
   </form>
  </section>
  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><h2 className="text-[16px] font-bold text-[#182235]">Registered accounts</h2><p className="mt-1 text-[12px] text-[#7c8591]">{rows.length} account{rows.length===1?"":"s"} found · Passwords are never displayed</p></div><form action="/admin/users" className="w-full sm:w-[340px]"><input name="q" defaultValue={q} placeholder="Search by name, email, role, or department..." className="h-[44px] w-full rounded-[7px] border border-[#dce1e7] bg-white px-4 text-[14px] outline-none focus:border-[#2f66e9]"/></form></div>
  <div className="overflow-x-auto rounded-[8px] border border-[#dfe3e8] bg-white"><table className="w-full min-w-[1120px] text-left text-[13px]"><thead className="border-b border-[#dfe3e8] bg-[#fafbfc]"><tr>{["Name","Email address","Account role","Department access","Status","Registered","Account actions"].map(x=><th key={x} className="px-4 py-4 font-bold text-[#182235]">{x}</th>)}</tr></thead><tbody className="divide-y divide-[#e6e9ed]">{rows.map((u:any)=><tr key={u.id} className="align-top"><td className="px-4 py-4 font-semibold text-[#182235]">{u.full_name||"User"}</td><td className="px-4 py-4 text-[#7c8591]">{u.email}</td><td className="px-4 py-4"><div className="flex items-center gap-2"><span className="text-[#59616d]">{u.role==="admin"?"Administrator":"Customer"}</span><details className="relative"><summary className="cursor-pointer list-none text-[11px] text-[#2f66e9]">Edit</summary><form action={changeUserRole} className="absolute left-0 z-10 mt-1 flex w-[160px] gap-1 rounded border bg-white p-2 shadow-lg"><input type="hidden" name="user_id" value={u.id}/><select name="role" defaultValue={u.role} className="min-w-0 flex-1 rounded border px-1 py-1 text-xs"><option value="customer">Customer</option><option value="admin">Administrator</option></select><FormSubmitButton label="Save" pendingLabel="Saving..." className="rounded bg-[#2f66e9] px-2 text-xs text-white"/></form></details></div></td><td className="px-4 py-4"><div className="space-y-1">{(membershipByUser.get(u.id)??[]).length?(membershipByUser.get(u.id)??[]).map((m:any)=><div key={m.organizations?.slug} className="text-[12px]"><span className="font-semibold text-[#313b4b]">{m.role==="manager"?"Manager":"Staff"}</span><span className="text-[#7c8591]"> · {m.organizations?.name??"Department"}</span></div>):<span className="text-[12px] text-[#9aa2ad]">No staff/manager assignment</span>}</div></td><td className="px-4 py-4"><div className="flex items-center gap-2"><span className={`rounded-[6px] px-2.5 py-1 text-[11px] font-bold ${u.is_active?"bg-[#ddf7e9] text-[#189a57]":"bg-[#edf0f4] text-[#657080]"}`}>{u.is_active?"Active":"Inactive"}</span><form action={changeUserStatus}><input type="hidden" name="user_id" value={u.id}/><input type="hidden" name="is_active" value={String(u.is_active)}/><FormSubmitButton label={u.is_active?"Disable":"Enable"} pendingLabel="Updating..." className="text-[11px] font-semibold text-[#2f66e9]"/></form></div></td><td className="px-4 py-4 whitespace-nowrap text-[#7c8591]">{dateLabel(u.created_at)}</td><td className="px-4 py-4">{u.id!==undefined&&<details className="relative"><summary className="cursor-pointer list-none whitespace-nowrap rounded border border-[#d9dfe7] px-3 py-2 text-[11px] font-semibold text-[#2f66e9]">Reset password</summary><form action={resetUserPassword} className="absolute right-0 z-10 mt-1 w-[230px] rounded-lg border border-slate-200 bg-white p-3 shadow-lg"><input type="hidden" name="user_id" value={u.id}/><label className="block text-[11px] font-semibold text-slate-700">New temporary password<input name="password" type="password" required minLength={8} autoComplete="new-password" placeholder="At least 8 characters" className="mt-1.5 h-9 w-full rounded border border-slate-300 px-2 text-xs"/></label><FormSubmitButton label="Update password" pendingLabel="Updating..." className="mt-2 w-full rounded bg-[#2f66e9] px-3 py-2 text-xs font-bold text-white"/><p className="mt-2 text-[10px] leading-4 text-slate-500">Tell the account owner privately and ask them to change it after signing in.</p></form></details>}</td></tr>)}</tbody></table>{loadError&&<p className="p-5 text-sm text-rose-700">Unable to load user accounts: {loadError.message}</p>}{!loadError&&!rows.length&&<p className="p-8 text-center text-sm text-slate-500">No users found.</p>}</div>
 </div>;
}
