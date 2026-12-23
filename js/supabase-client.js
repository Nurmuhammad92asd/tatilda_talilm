import { createClient } from
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm';

const SUPABASE_URL =
  'https://fdrlnyszjbzyqrskiqbr.supabase.co';

const SUPABASE_KEY =
  'sb_publishable_pp5j-3_C6tVOXnKnYdufmg_nc5phera';

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

export async function guestLogin() {
  const { data, error } =
    await supabase.auth.getSession();

  if (error) throw error;

  if (data.session) {
    return data.session.user;
  }

  const result =
    await supabase.auth.signInAnonymously();

  if (result.error) throw result.error;

  return result.data.user;
}

export async function getClasses() {
  await guestLogin();

  const { data, error } = await supabase
    .from('school_classes')
    .select('id, grade')
    .eq('active', true)
    .order('grade')
    .order('id');

  if (error) throw error;

  return data;
}

const teacherVisits=new Map();
export async function trackTeacherVisit(user=null){
 try{
  if(!user){const {data}=await supabase.auth.getSession();user=data.session?.user}
  if(!user||user.is_anonymous)return false;
  const day=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tashkent',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const key='teacher-visit:'+user.id+':'+day;
  try{if(localStorage.getItem(key))return true}catch{}
  if(teacherVisits.has(key))return teacherVisits.get(key);
  const task=(async()=>{const {data,error}=await supabase.rpc('school_teacher_rating_activity');if(!error){try{localStorage.setItem(key,'1')}catch{}return !!data}return false})();
  teacherVisits.set(key,task);
  try{return await task}finally{teacherVisits.delete(key)}
 }catch{return false}
}
supabase.auth.onAuthStateChange((event,session)=>{if(session?.user&&!session.user.is_anonymous)setTimeout(()=>trackTeacherVisit(session.user),0)});
