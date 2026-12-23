import { createClient } from "npm:@supabase/supabase-js@2.49.4";
const allowed = new Set(["https://tatildatalilm.vercel.app","https://nurmuhammad92asd.github.io"]);
const suffix="@staff.tatil54.example";
Deno.serve(async req=>{
 const origin=req.headers.get("origin")||"";
 const headers={"Content-Type":"application/json","Cache-Control":"no-store","Access-Control-Allow-Origin":allowed.has(origin)?origin:"https://tatildatalilm.vercel.app","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};
 const respond=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return respond({error:"METHOD_NOT_ALLOWED"},405);
 if(origin&&!allowed.has(origin))return respond({error:"ORIGIN_NOT_ALLOWED"},403);
 const url=Deno.env.get("SUPABASE_URL"),key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!key)return respond({error:"SERVER_CONFIGURATION"},503);
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 let body;try{body=await req.json()}catch{return respond({error:"INVALID_REQUEST"},400)}
 const hash=async (s:string)=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,"0")).join("");
 const randomHex=(size:number)=>Array.from(crypto.getRandomValues(new Uint8Array(size)),x=>x.toString(16).padStart(2,"0")).join("");
 if(body?.action==="activate"){
  const login=String(body?.login||"").trim().toLowerCase(),code=String(body?.code||"").trim().toLowerCase(),password=String(body?.new_password||"");
  const temporaryHash=await hash(String(body?.temporary_password||""));
  if(temporaryHash!=="56cb9dfa7e17356d196abc99e891af2fe34c7414bb54cb9c7905ecaa594e490f"||! /^[a-f0-9]{16}$/.test(code)||password.length<8||password.length>128||await hash(password.toLowerCase())===temporaryHash||password.toLowerCase()===code)return respond({error:"INVALID_ACTIVATION"},400);
  const {data:staff}=await db.from("school_staff_directory").select("id,auth_user_id,active").eq("login",login).maybeSingle();
  if(!staff?.active||!staff.auth_user_id)return respond({error:"INVALID_ACTIVATION"},400);
  const {data:profile}=await db.from("school_profiles").select("role,activation_pending").eq("id",staff.auth_user_id).maybeSingle();
  if(profile?.role!=="teacher"||!profile.activation_pending)return respond({error:"INVALID_ACTIVATION"},400);
  const {data:claimed,error:claimError}=await db.from("school_teacher_activation_codes").delete().eq("directory_id",staff.id).eq("code_hash",await hash(code)).gt("expires_at",new Date().toISOString()).select("directory_id").maybeSingle();
  if(claimError||!claimed)return respond({error:"INVALID_ACTIVATION"},400);
  const reset=await db.auth.admin.updateUserById(staff.auth_user_id,{password});
  if(reset.error)return respond({error:"PASSWORD_REJECTED_REISSUE_CODE"},400);
  const activated=await db.from("school_profiles").update({activation_pending:false,active:true}).eq("id",staff.auth_user_id).eq("role","teacher").eq("activation_pending",true).select("id").maybeSingle();
  if(activated.error||!activated.data)return respond({error:"ACTIVATION_FAILED_REISSUE_CODE"},500);
  return respond({activated:true});
 }
 const token=req.headers.get("Authorization")?.replace(/^Bearer\s+/i,"");
 if(!token)return respond({error:"SIGN_IN_REQUIRED"},401);
 const {data:who,error:authError}=await db.auth.getUser(token);
 if(authError||!who.user||who.user.is_anonymous)return respond({error:"SIGN_IN_REQUIRED"},401);
 const {data:profile,error:profileError}=await db.from("school_profiles").select("role,active").eq("id",who.user.id).maybeSingle();
 if(profileError||profile?.role!=="admin"||!profile.active)return respond({error:"FORBIDDEN"},403);
 const requestedId=String(body?.directory_id||"");const requestedLogin=String(body?.login||"").trim().toLowerCase();
 let lookup=db.from("school_staff_directory").select("id,full_name,subject,login,active,auth_user_id");
 lookup=requestedId?lookup.eq("id",requestedId):lookup.eq("login",requestedLogin);
 const {data:staff,error:staffError}=await lookup.maybeSingle();
 if(staffError||!staff||!staff.active)return respond({error:"DIRECTORY_ENTRY_REQUIRED"},400);
 const name=staff.full_name,login=staff.login,email=login+suffix;
 const issueCode=async()=>{
  const code=randomHex(8);
  const saved=await db.from("school_teacher_activation_codes").upsert({directory_id:staff.id,code_hash:await hash(code),expires_at:new Date(Date.now()+7*86400000).toISOString()});
  return saved.error?respond({error:"CODE_ISSUE_FAILED"},500):respond({name,login,password:code});
 };
 const password=randomHex(24);
 if(body?.action==="reset"){
  if(!staff.auth_user_id)return respond({error:"NO_ACCOUNT"},400);
  const pending=await db.from("school_profiles").update({activation_pending:true,active:false}).eq("id",staff.auth_user_id).eq("role","teacher").select("id").maybeSingle();
  if(pending.error||!pending.data)return respond({error:"NOT_TEACHER"},403);
  const reset=await db.auth.admin.updateUserById(staff.auth_user_id,{password});
  if(reset.error)return respond({error:"RESET_FAILED"},500);
  return issueCode();
 }
 if(staff.auth_user_id)return respond({error:"LOGIN_EXISTS"},409);
 const {data:classes,error:classError}=await db.from("school_classes").select("id,grade").eq("active",true).order("grade").order("id");
 if(classError||!classes?.length)return respond({error:"CLASS_CONFIGURATION"},500);
 const {data:newUser,error:createError}=await db.auth.admin.createUser({email,password,email_confirm:true,app_metadata:{managed_by:"tatil_staff"}});
 if(createError||!newUser.user)return respond({error:"LOGIN_EXISTS_OR_CREATE_FAILED"},409);
 const uid=newUser.user.id;
 const created=await db.from("school_profiles").insert({id:uid,full_name:name,role:"teacher",class_id:classes[0].id,active:false,activation_pending:true});
 if(created.error){await db.auth.admin.deleteUser(uid);return respond({error:"PROFILE_CREATE_FAILED"},500)}
 const assigned=await db.from("school_teacher_classes").insert(classes.map(c=>({teacher_id:uid,class_id:c.id})));
 if(assigned.error){await db.auth.admin.deleteUser(uid);return respond({error:"CLASS_ASSIGNMENT_FAILED"},500)}
 const linked=await db.from("school_staff_directory").update({auth_user_id:uid}).eq("id",staff.id).is("auth_user_id",null).select("id").maybeSingle();
 if(linked.error||!linked.data){await db.auth.admin.deleteUser(uid);return respond({error:"DIRECTORY_LINK_FAILED"},500)}
 return issueCode();
});