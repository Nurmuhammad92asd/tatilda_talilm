import { createClient } from '@supabase/supabase-js';
// Capture the recovery intent before Supabase clears the URL fragment.
export const incomingRecovery=typeof window!=='undefined'&&(new URLSearchParams(window.location.hash.slice(1)).get('type')==='recovery'||new URLSearchParams(window.location.search).get('type')==='recovery');
const url=import.meta.env.VITE_SUPABASE_URL, key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const configured=Boolean(url?.startsWith('https://') && key?.startsWith('sb_publishable_'));
export const supabase=configured?createClient(url,key,{auth:{autoRefreshToken:true,persistSession:true,detectSessionInUrl:true,storageKey:'tatil-v2-session'}}):null;
export const redirectURL=()=>new URL('/',window.location.origin).href;
export async function result(promise){const {data,error}=await promise;if(error)throw error;return data}
export const rpc=async(name,args={})=>result(supabase.rpc(name,args));
export const single=value=>Array.isArray(value)?value[0]:value;
export async function fetchAll(table,selector='*',sort='id'){
 const out=[];const size=500;
 for(let start=0;start<10000;start+=size){
   let query=supabase.from(table).select(selector).order(sort);
   if(table==='school_teacher_classes')query=query.order('teacher_id').order('class_id');else if(sort!=='id')query=query.order('id');
   const data=await result(query.range(start,start+size-1));
   out.push(...data);
   if(data.length<size)return out;
 }
 throw new Error('LIMIT_EXCEEDED');
}
export const getProfile=async id=>result(supabase.from('school_profiles').select('*').eq('id',id).maybeSingle());
export const getQuestions=async id=>result(supabase.from('school_questions').select('id,position,prompt,options').eq('activity_id',id).order('position'));
export const getSchool=async(profile)=>{
 const [classes,activities,submissions,ranking,people,teacherClasses,notices,invites]=await Promise.all([
   fetchAll('school_classes'),fetchAll('school_activities','*','published_at'),
   fetchAll('school_submissions','*','submitted_at'),rpc('get_ranking'),
   profile.role==='student'?Promise.resolve([]):fetchAll('school_profiles','id,full_name,role,class_id,active,created_at','created_at'),
   profile.role==='student'?Promise.resolve([]):fetchAll('school_teacher_classes','teacher_id,class_id','assigned_at'),fetchAll('school_notices','*','created_at'),profile.role==='student'?Promise.resolve([]):rpc('list_invites')
 ]);
 return {classes:classes.sort((a,b)=>a.grade-b.grade||a.id.localeCompare(b.id)),activities:activities.reverse(),submissions:submissions.reverse(),ranking,people,teacherClasses,notices:notices.reverse(),invites};
};
const errorMap={
 SIGN_IN_REQUIRED:'Avval hisobingizga kiring.', EMAIL_NOT_VERIFIED:'Elektron pochtangizni tasdiqlang.', PROFILE_EXISTS:'Profil allaqachon faollashtirilgan.',INVALID_INVITE:'Taklif kodi noto‘g‘ri, muddati o‘tgan yoki ishlatilgan.',INVALID_NAME:'Ism 2–100 belgi bo‘lishi kerak.',INVALID_NAMES:'1–30 ta to‘liq ism kiriting (har biri 2–100 belgi).',NAME_MISMATCH:'Ism taklif kodiga biriktirilgan ismga mos kelmadi. Ustozingiz yozgan shaklda kiriting.',INVALID_RESOURCE_URL:'Faqat haqiqiy HTTPS havola kiriting.',
 INVITE_NOT_REVOKABLE:'Taklifni bekor qilib bo‘lmadi: u ishlatilgan, muddati o‘tgan yoki sizga tegishli emas.',FORBIDDEN:'Ushbu amal uchun ruxsatingiz yo‘q.',INVALID_CLASS:'Sinf nomini tekshiring. Masalan: 5-A.',INVALID_CLASS_OR_ROLE:'Sinf yoki foydalanuvchi turi noto‘g‘ri.',INVALID_QUESTIONS:'Savollar ro‘yxatini tekshiring.',INVALID_OPTIONS:'Har bir savolga 2–6 variant kiriting.',INVALID_CORRECT_OPTION:'To‘g‘ri javob raqami noto‘g‘ri.',INVALID_OPTION:'Javob variantini tekshiring.',INVALID_ANSWER:'Javobingizni tekshiring.',ANSWER_ALL_QUESTIONS:'Barcha savollarga javob bering.',INVALID_ANSWERS:'Javoblar to‘liq emas.',ALREADY_SUBMITTED:'Bu faoliyatni avval topshirgansiz.', ACTIVITY_NOT_AVAILABLE:'Faoliyat sinfingiz uchun mavjud emas.', DEADLINE_PASSED:'Topshirish muddati tugagan.', INVALID_SCORE:'Ball 0–100 oralig‘ida bo‘lishi kerak.',ALREADY_GRADED:'Bu ish allaqachon baholangan.',MEMBER_NOT_FOUND:'Foydalanuvchi topilmadi.',PRIMARY_CLASS:'O‘qituvchining asosiy sinfini bu yerdan olib tashlab bo‘lmaydi.',LIMIT_EXCEEDED:'Ma’lumotlar hajmi katta. Administrator bilan bog‘laning.'
};
export function message(error){const raw=String(error?.message||error||'');const code=Object.keys(errorMap).find(k=>raw.includes(k));if(code)return errorMap[code];if(/invalid login credentials|invalid credentials/i.test(raw))return 'Email yoki parol noto‘g‘ri.';if(/email not confirmed/i.test(raw))return 'Emailingizni tasdiqlang.';if(/rate limit|too many requests/i.test(raw))return 'Juda ko‘p urinish. Birozdan keyin qayta sinang.';if(/password/i.test(raw))return 'Parolni tekshiring. Kamida 8 belgi kiriting.';if(/fetch|network|connection/i.test(raw))return 'Server bilan aloqa o‘rnatilmadi. Internetni tekshiring.';return 'Amal bajarilmadi. Birozdan keyin qayta urinib ko‘ring.'}
