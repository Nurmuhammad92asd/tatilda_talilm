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
 const name=String(body?.name||"").trim(),login=String(body?.login||"").trim().toLowerCase();
 if(name.length<2||name.length>100||!/^[a-z][a-z0-9.]{3,45}$/.test(login))return respond({error:"INVALID_NAME_OR_LOGIN"},400);
 const email=login+suffix;
 const {data:classes,error:classError}=await db.from("school_classes").select("id,grade").eq("active",true).order("grade").order("id");
 if(classError||!classes?.length)return respond({error:"CLASS_CONFIGURATION"},500);
 const bytes=crypto.getRandomValues(new Uint8Array(18));
 const password="T54!"+Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
 const {data:newUser,error:createError}=await db.auth.admin.createUser({email,password,email_confirm:true,app_metadata:{managed_by:"tatil_staff"}});
 if(createError||!newUser.user)return respond({error:"LOGIN_EXISTS_OR_CREATE_FAILED"},409);
 const uid=newUser.user.id;
 const created=await db.from("school_profiles").insert({id:uid,full_name:name,role:"teacher",class_id:classes[0].id,active:true});
 if(created.error){await db.auth.admin.deleteUser(uid);return respond({error:"PROFILE_CREATE_FAILED"},500)}
 const assigned=await db.from("school_teacher_classes").insert(classes.map(c=>({teacher_id:uid,class_id:c.id})));
 if(assigned.error){await db.auth.admin.deleteUser(uid);return respond({error:"CLASS_ASSIGNMENT_FAILED"},500)}
 return respond({name,login,password,classes:classes.length});
});