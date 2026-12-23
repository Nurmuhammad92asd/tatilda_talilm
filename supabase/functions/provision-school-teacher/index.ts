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
 const token=req.headers.get("Authorization")?.replace(/^Bearer\s+/i,"");
 if(!token)return respond({error:"SIGN_IN_REQUIRED"},401);
 const url=Deno.env.get("SUPABASE_URL"),key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!key)return respond({error:"SERVER_CONFIGURATION"},503);
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:who,error:authError}=await db.auth.getUser(token);
 if(authError||!who.user||who.user.is_anonymous)return respond({error:"SIGN_IN_REQUIRED"},401);
 const {data:profile,error:profileError}=await db.from("school_profiles").select("role,active").eq("id",who.user.id).maybeSingle();
 if(profileError||profile?.role!=="admin"||!profile.active)return respond({error:"FORBIDDEN"},403);
 let body;try{body=await req.json()}catch{return respond({error:"INVALID_REQUEST"},400)}
 const requestedId=String(body?.directory_id||"");const requestedLogin=String(body?.login||"").trim().toLowerCase();
 let lookup=db.from("school_staff_directory").select("id,full_name,subject,login,active,auth_user_id");
 lookup=requestedId?lookup.eq("id",requestedId):lookup.eq("login",requestedLogin);
 const {data:staff,error:staffError}=await lookup.maybeSingle();
 if(staffError||!staff||!staff.active)return respond({error:"DIRECTORY_ENTRY_REQUIRED"},400);
 const name=staff.full_name,login=staff.login,email=login+suffix;
 // Temporary, easy-to-type eight-character password; every account gets its own random value.
 const randomIndex=(n:number)=>{const buf=new Uint32Array(1);const limit=Math.floor(0x100000000/n)*n;do{crypto.getRandomValues(buf)}while(buf[0]>=limit);return buf[0]%n;};
 const consonants="bdfghjklmnprstvz",vowels="aeiou";
 const syllable=()=>consonants[randomIndex(consonants.length)]+vowels[randomIndex(vowels.length)];
 const password=syllable()+syllable()+String(randomIndex(10000)).padStart(4,"0");
 if(body?.action==="reset"){
  if(!staff.auth_user_id)return respond({error:"NO_ACCOUNT"},400);
  const {data:target}=await db.from("school_profiles").select("role").eq("id",staff.auth_user_id).maybeSingle();
  if(target?.role!=="teacher")return respond({error:"NOT_TEACHER"},403);
  const reset=await db.auth.admin.updateUserById(staff.auth_user_id,{password});
  if(reset.error)return respond({error:"RESET_FAILED"},500);
  const activated=await db.from("school_profiles").update({activation_pending:false,active:true}).eq("id",staff.auth_user_id).eq("role","teacher").select("id").maybeSingle();
  if(activated.error||!activated.data)return respond({error:"PROFILE_ACTIVATION_FAILED"},500);
  await db.from("school_teacher_activation_codes").delete().eq("directory_id",staff.id);
  return respond({name,login,password,reset:true});
 }
 if(staff.auth_user_id)return respond({error:"LOGIN_EXISTS"},409);
 const {data:classes,error:classError}=await db.from("school_classes").select("id,grade").eq("active",true).order("grade").order("id");
 if(classError||!classes?.length)return respond({error:"CLASS_CONFIGURATION"},500);
 const {data:newUser,error:createError}=await db.auth.admin.createUser({email,password,email_confirm:true,app_metadata:{managed_by:"tatil_staff"}});
 if(createError||!newUser.user)return respond({error:"LOGIN_EXISTS_OR_CREATE_FAILED"},409);
 const uid=newUser.user.id;
 const created=await db.from("school_profiles").insert({id:uid,full_name:name,role:"teacher",class_id:classes[0].id,active:true});
 if(created.error){await db.auth.admin.deleteUser(uid);return respond({error:"PROFILE_CREATE_FAILED"},500)}
 const assigned=await db.from("school_teacher_classes").insert(classes.map(c=>({teacher_id:uid,class_id:c.id})));
 if(assigned.error){await db.auth.admin.deleteUser(uid);return respond({error:"CLASS_ASSIGNMENT_FAILED"},500)}
 const linked=await db.from("school_staff_directory").update({auth_user_id:uid}).eq("id",staff.id).is("auth_user_id",null).select("id").maybeSingle();
 if(linked.error||!linked.data){await db.auth.admin.deleteUser(uid);return respond({error:"DIRECTORY_LINK_FAILED"},500)}
 return respond({name,login,password,classes:classes.length});
});