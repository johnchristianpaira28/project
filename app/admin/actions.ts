"use server";

import {revalidatePath} from "next/cache";
import {createClient} from "@/lib/supabase/server";
import {redirect} from "next/navigation";
import {createClient as createAdminClient} from "@supabase/supabase-js";

async function requireAdmin(){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)return {supabase,user:null,ok:false};
 const {data:profile}=await supabase.from("profiles").select("role,is_active").eq("id",user.id).maybeSingle();
 return {supabase,user,ok:profile?.role==="admin"&&profile.is_active===true};
}

const refreshAdmin=()=>{revalidatePath("/admin");revalidatePath("/admin/products");revalidatePath("/admin/inventory");revalidatePath("/admin/sales");revalidatePath("/admin/reports");revalidatePath("/retail");};

export async function createCustomerAccount(formData:FormData){
 const {user,ok}=await requireAdmin();
 if(!ok||!user)redirect("/auth/login");

 const fullName=String(formData.get("full_name")||"").trim();
 const email=String(formData.get("email")||"").trim().toLowerCase();
 const phone=String(formData.get("phone")||"").trim();
 const password=String(formData.get("password")||"");
 if(!fullName||!/^\S+@\S+\.\S+$/.test(email)||password.length<8){
  redirect("/admin/users?error=invalid");
 }

 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const serviceKey=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!serviceKey)redirect("/admin/users?error=config");

 const admin=createAdminClient(url,serviceKey,{auth:{autoRefreshToken:false,persistSession:false}});
 const {data,error}=await admin.auth.admin.createUser({
  email,
  password,
  email_confirm:true,
  user_metadata:{full_name:fullName,phone}
 });
 if(error){
  const message=error.message.toLowerCase();
  if(message.includes("already")||message.includes("registered")||message.includes("exists")){
   redirect("/admin/users?error=exists");
  }
  redirect("/admin/users?error=create");
 }
 if(!data.user)redirect("/admin/users?error=create");

 const {error:profileError}=await admin.from("profiles").upsert({
  id:data.user.id,
  full_name:fullName,
  phone:phone||null,
  role:"customer",
  is_active:true
 },{onConflict:"id"});
 if(profileError){
  await admin.auth.admin.deleteUser(data.user.id);
  redirect("/admin/users?error=profile");
 }

 revalidatePath("/admin/users");
 revalidatePath("/admin/customers");
 redirect("/admin/users?created=1");
}

export async function updateStock(formData:FormData){
 const {supabase,user,ok}=await requireAdmin(); if(!ok||!user)return;
 const id=String(formData.get("product_id")||""),qty=Number(formData.get("stock_quantity"));
 if(!id||!Number.isInteger(qty)||qty<0)return;
 const {data:current,error:readError}=await supabase.from("products").select("stock_quantity").eq("id",id).single();
 if(readError||!current)return;
 const prev=current.stock_quantity??0;
 const {error}=await supabase.from("products").update({stock_quantity:qty,updated_at:new Date().toISOString()}).eq("id",id);
 if(error)throw new Error(error.message);
 if(qty!==prev){
  const {error:logError}=await supabase.from("inventory_movements").insert({product_id:id,movement_type:"adjustment",quantity:qty-prev,previous_quantity:prev,new_quantity:qty,remarks:"Stock adjustment from admin dashboard",created_by:user.id});
  if(logError)throw new Error(logError.message);
 }
 refreshAdmin();
}

export async function addStock(formData:FormData){
 const {supabase,user,ok}=await requireAdmin(); if(!ok||!user)return;
 const id=String(formData.get("product_id")||""),quantity=Number(formData.get("quantity"));
 if(!id||!Number.isInteger(quantity)||quantity<=0)return;
 const {data:current,error:readError}=await supabase.from("products").select("stock_quantity").eq("id",id).single();
 if(readError||!current)throw new Error("Inventory item not found.");
 const previous=current.stock_quantity??0;
 const next=previous+quantity;
 const {error}=await supabase.from("products").update({stock_quantity:next,updated_at:new Date().toISOString()}).eq("id",id);
 if(error)throw new Error(error.message);
 const {error:logError}=await supabase.from("inventory_movements").insert({product_id:id,movement_type:"adjustment",quantity,previous_quantity:previous,new_quantity:next,remarks:"New stock received from inventory page",created_by:user.id});
 if(logError)throw new Error(logError.message);
 refreshAdmin();
 redirect("/admin/inventory?added=1");
}

export async function createProduct(formData:FormData){
 const {supabase,ok}=await requireAdmin(); if(!ok)return;
 const name=String(formData.get("name")||"").trim(),price=Number(formData.get("price")),stock=Number(formData.get("stock_quantity")),reorder=Number(formData.get("reorder_level")||5),category=String(formData.get("category_id")||"");
 if(!name||!Number.isFinite(price)||price<0||!Number.isInteger(stock)||stock<0||!Number.isInteger(reorder)||reorder<0)return;
 const slug=name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"")+"-"+crypto.randomUUID().slice(0,5);
 const image=String(formData.get("image_url")||"").trim();
 const {error}=await supabase.from("products").insert({name,slug,price,stock_quantity:stock,reorder_level:reorder,category_id:category||null,description:String(formData.get("description")||"").trim(),image_url:image||null});
 if(error)throw new Error(error.message);
 refreshAdmin();
}

export async function updateProductDetails(formData:FormData){
 const {supabase,ok}=await requireAdmin(); if(!ok)return;
 const id=String(formData.get("product_id")||""),name=String(formData.get("name")||"").trim();
 const price=Number(formData.get("price")),reorder=Number(formData.get("reorder_level")||0),category=String(formData.get("category_id")||"");
 if(!id||!name||!Number.isFinite(price)||price<0||!Number.isInteger(reorder)||reorder<0)return;
 const image=String(formData.get("image_url")||"").trim();
 const {error}=await supabase.from("products").update({name,price,reorder_level:reorder,category_id:category||null,description:String(formData.get("description")||"").trim(),image_url:image||null,updated_at:new Date().toISOString()}).eq("id",id);
 if(error)throw new Error(error.message);
 refreshAdmin();
}

export async function toggleProductActive(formData:FormData){
 const {supabase,ok}=await requireAdmin(); if(!ok)return;
 const id=String(formData.get("product_id")||""),active=String(formData.get("is_active"))==="true";
 if(!id)return;
 const {error}=await supabase.from("products").update({is_active:!active,updated_at:new Date().toISOString()}).eq("id",id);
 if(error)throw new Error(error.message);
 refreshAdmin();
}

export async function confirmOrderPayment(formData:FormData){
 const {supabase,ok}=await requireAdmin();
 if(!ok)redirect("/auth/login");
 const id=String(formData.get("order_id")||"");
 if(!id)return;
 const {error}=await supabase.from("orders").update({payment_status:"paid"}).eq("id",id);
 if(error)throw new Error(error.message);
 revalidatePath("/admin/payments");
 revalidatePath("/admin/sales");
 revalidatePath("/admin");
 revalidatePath("/orders");
}

export async function updateOrderStatus(formData:FormData){
 const {supabase,ok}=await requireAdmin(); if(!ok)return;
 const id=String(formData.get("order_id")||""),status=String(formData.get("status")||"");
 const allowed=["pending","confirmed","processing","shipped","delivered","cancelled"];
 if(!id||!allowed.includes(status))return;
 const {error}=await supabase.from("orders").update({status}).eq("id",id);
 if(error)throw new Error(error.message);
 revalidatePath("/admin");revalidatePath("/admin/sales");revalidatePath("/admin/reports");revalidatePath("/orders");
}

export async function changeUserRole(formData:FormData){
 const {supabase,user,ok}=await requireAdmin(); if(!ok||!user)return;
 const id=String(formData.get("user_id")||""),role=String(formData.get("role")||"");
 if(!id||!["admin","customer"].includes(role))return;
 if(id===user.id&&role!=="admin")throw new Error("You cannot remove your own administrator access.");
 const {data:target,error:targetError}=await supabase.from("profiles").select("role").eq("id",id).single();
 if(targetError||!target)throw new Error("User not found.");
 if(target.role==="admin"&&role!=="admin"){
  const {count}=await supabase.from("profiles").select("id",{count:"exact",head:true}).eq("role","admin").eq("is_active",true);
  if((count??0)<=1)throw new Error("The last active administrator cannot be demoted.");
 }
 const {error}=await supabase.from("profiles").update({role,updated_at:new Date().toISOString()}).eq("id",id);
 if(error)throw new Error(error.message);
 revalidatePath("/admin/users");
}

export async function changeUserStatus(formData:FormData){
 const {supabase,user,ok}=await requireAdmin(); if(!ok||!user)return;
 const id=String(formData.get("user_id")||""),active=String(formData.get("is_active"))==="true";
 if(!id)return;
 if(id===user.id&&!active)throw new Error("You cannot disable your own account.");
 const {data:target,error:targetError}=await supabase.from("profiles").select("role,is_active").eq("id",id).single();
 if(targetError||!target)throw new Error("User not found.");
 if(target.role==="admin"&&target.is_active&&!active){
  const {count}=await supabase.from("profiles").select("id",{count:"exact",head:true}).eq("role","admin").eq("is_active",true);
  if((count??0)<=1)throw new Error("The last active administrator cannot be disabled.");
 }
 const {error}=await supabase.from("profiles").update({is_active:!active,updated_at:new Date().toISOString()}).eq("id",id);
 if(error)throw new Error(error.message);
 revalidatePath("/admin/users");
}


export async function resetUserPassword(formData:FormData){
 const {user,ok}=await requireAdmin();
 if(!ok||!user)redirect("/auth/login");
 const id=String(formData.get("user_id")||"");
 const password=String(formData.get("password")||"");
 if(!id||password.length<8)redirect("/admin/users?error=reset_invalid");
 if(id===user.id)redirect("/admin/users?error=reset_self");
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const serviceKey=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!serviceKey)redirect("/admin/users?error=config");
 const admin=createAdminClient(url,serviceKey,{auth:{autoRefreshToken:false,persistSession:false}});
 const {data:target,error:targetError}=await admin.auth.admin.getUserById(id);
 if(targetError||!target.user)redirect("/admin/users?error=reset_failed");
 const {error}=await admin.auth.admin.updateUserById(id,{password});
 if(error)redirect("/admin/users?error=reset_failed");
 revalidatePath("/admin/users");
 redirect("/admin/users?reset=1");
}


export async function createStaffManagerAccount(formData:FormData){
 const {user,ok}=await requireAdmin();
 if(!ok||!user)redirect("/auth/login");
 const fullName=String(formData.get("full_name")||"").trim();
 const email=String(formData.get("email")||"").trim().toLowerCase();
 const phone=String(formData.get("phone")||"").trim();
 const password=String(formData.get("password")||"");
 const role=String(formData.get("org_role")||"");
 const orgSlug=String(formData.get("org_slug")||"");
 const allowedRoles=["staff","manager"];
 const allowedOrgs=["manufacturing","retail","logistics"];
 if(!fullName||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||password.length<8||!allowedRoles.includes(role)||!allowedOrgs.includes(orgSlug)){
  redirect("/admin/users?error=staff_invalid");
 }
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const serviceKey=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!serviceKey)redirect("/admin/users?error=config");
 const admin=createAdminClient(url,serviceKey,{auth:{autoRefreshToken:false,persistSession:false}});
 const {data:org,error:orgError}=await admin.from("organizations").select("id").eq("slug",orgSlug).single();
 if(orgError||!org)redirect("/admin/users?error=staff_org");
 const {data,error}=await admin.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{full_name:fullName,phone}});
 if(error||!data.user){
  if(error?.message.toLowerCase().includes("already")||error?.message.toLowerCase().includes("registered"))redirect("/admin/users?error=exists");
  redirect("/admin/users?error=staff_create");
 }
 const {error:profileError}=await admin.from("profiles").upsert({id:data.user.id,full_name:fullName,phone:phone||null,role:"customer",is_active:true},{onConflict:"id"});
 if(profileError){
  await admin.auth.admin.deleteUser(data.user.id);
  redirect("/admin/users?error=profile");
 }
 const {error:membershipError}=await admin.from("org_members").upsert({org_id:org.id,user_id:data.user.id,role},{onConflict:"org_id,user_id"});
 if(membershipError){
  await admin.auth.admin.deleteUser(data.user.id);
  redirect("/admin/users?error=staff_membership");
 }
 revalidatePath("/admin/users");
 redirect("/admin/users?staff_created=1");
}

export async function updateOwnProfile(formData:FormData){
 const {supabase,user,ok}=await requireAdmin(); if(!ok||!user)return;
 const full_name=String(formData.get("full_name")||"").trim();
 const phone=String(formData.get("phone")||"").trim();
 const address=String(formData.get("address")||"").trim();
 if(!full_name)throw new Error("Full name is required.");
 const {error}=await supabase.from("profiles").update({full_name,phone:phone||null,address:address||null,updated_at:new Date().toISOString()}).eq("id",user.id);
 if(error)throw new Error(error.message);
 revalidatePath("/admin/settings");revalidatePath("/admin");
}

export async function createSupplier(formData:FormData){
 const {supabase,ok}=await requireAdmin();if(!ok)redirect("/auth/login");
 const name=String(formData.get("name")||"").trim();
 const contact_name=String(formData.get("contact_name")||"").trim();
 const email=String(formData.get("email")||"").trim().toLowerCase();
 const phone=String(formData.get("phone")||"").trim();
 const address=String(formData.get("address")||"").trim();
 if(!name)redirect("/admin/suppliers");
 const {error}=await supabase.from("suppliers").insert({name,contact_name:contact_name||null,email:email||null,phone:phone||null,address:address||null,status:"active"});
 if(error)throw new Error(error.message);
 revalidatePath("/admin/suppliers");redirect("/admin/suppliers?created=1");
}
export async function updateSupplier(formData:FormData){
 const {supabase,ok}=await requireAdmin();if(!ok)redirect("/auth/login");
 const id=String(formData.get("supplier_id")||""),name=String(formData.get("name")||"").trim();
 if(!id||!name)return;
 const contact_name=String(formData.get("contact_name")||"").trim();
 const email=String(formData.get("email")||"").trim().toLowerCase();
 const phone=String(formData.get("phone")||"").trim();
 const address=String(formData.get("address")||"").trim();
 const {error}=await supabase.from("suppliers").update({name,contact_name:contact_name||null,email:email||null,phone:phone||null,address:address||null}).eq("id",id);
 if(error)throw new Error(error.message);
 revalidatePath("/admin/suppliers");redirect("/admin/suppliers?updated=1");
}
