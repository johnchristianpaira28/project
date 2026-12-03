import {NextResponse} from "next/server";
import {createClient} from "@supabase/supabase-js";

export async function POST(request:Request){
 try{
  const {fullName,phone,email,password,adminCode}=await request.json();
  const expectedCode=process.env.ADMIN_REGISTRATION_CODE;
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!expectedCode||!url||!serviceKey) return NextResponse.json({error:"Admin registration is not configured. Ask the system owner to set the server-side admin registration code and Supabase service key."},{status:503});
  if(typeof adminCode!=="string"||adminCode.length===0||adminCode!==expectedCode) return NextResponse.json({error:"Invalid admin authorization code."},{status:403});
  if(typeof fullName!=="string"||!fullName.trim()||typeof email!=="string"||!email.trim()||typeof password!=="string"||password.length<8) return NextResponse.json({error:"Please provide a name, valid email, and password with at least 8 characters."},{status:400});
  const supabase=createClient(url,serviceKey,{auth:{autoRefreshToken:false,persistSession:false}});
  const {data,error}=await supabase.auth.admin.createUser({email:email.trim(),password,email_confirm:false,user_metadata:{full_name:fullName.trim(),phone:typeof phone==="string"?phone.trim():""}});
  if(error) return NextResponse.json({error:error.message},{status:400});
  const {error:profileError}=await supabase.from("profiles").upsert({id:data.user.id,full_name:fullName.trim(),phone:typeof phone==="string"?phone.trim():null,role:"admin",is_active:true},{onConflict:"id"});
  if(profileError){
   await supabase.auth.admin.deleteUser(data.user.id);
   return NextResponse.json({error:"Could not finish setting up the administrator profile: "+profileError.message},{status:500});
  }
  return NextResponse.json({ok:true,message:"Administrator account created. Check your email if confirmation is enabled, then sign in."});
 }catch{
  return NextResponse.json({error:"Invalid registration request."},{status:400});
 }
}
