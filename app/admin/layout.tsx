import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import {AdminShell} from "@/components/admin-shell";
export default async function AdminLayout({children}:{children:React.ReactNode}){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)redirect("/auth/login");
 const {data:profile}=await supabase.from("profiles").select("role,full_name,is_active").eq("id",user.id).maybeSingle();
 if(profile?.role!=="admin"||!profile.is_active)redirect("/retail");
 return <AdminShell userName={profile.full_name||"Administrator"} email={user.email||""}>{children}</AdminShell>;
}
