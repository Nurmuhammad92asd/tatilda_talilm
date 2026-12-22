// Progress is calculated from the authorized rows received from Supabase.
// These display-only summaries never modify or determine the server's leaderboard.
const dayKey=value=>new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Asia/Tashkent'}).format(new Date(value));
const weekdayLabels={Mon:'Dush',Tue:'Sesh',Wed:'Chor',Thu:'Pay',Fri:'Jum',Sat:'Shan',Sun:'Yak'};
const percent=(n,d)=>d?Math.round(n/d*100):null;
const average=values=>values.length?Math.round(values.reduce((a,b)=>a+b,0)/values.length*10)/10:null;
export const eligible=(activity,profile,now=Date.now())=>
 !activity.archived_at&&Number(activity.grade)===Number(String(profile.class_id).split('-')[0])&&
 (!activity.class_id||activity.class_id===profile.class_id)&&
 (!activity.published_at||new Date(activity.published_at).getTime()<=now)&&
 (!activity.due_at||!profile.created_at||new Date(activity.due_at)>=new Date(profile.created_at));

export function studentProgress(profile,activities,submissions,now=Date.now()){
 const mine=submissions.filter(s=>s.student_id===profile.id), byActivity=new Map(mine.map(s=>[s.activity_id,s]));
 const subjects=new Map(),stats={attempted:0,graded:0,perfect:0,reading:0,quiz:0,assignment:0};
 for(const a of activities.filter(a=>eligible(a,profile,now))){
   const sub=byActivity.get(a.id),item=subjects.get(a.subject)||{subject:a.subject,total:0,attempted:0,graded:0,scores:[]};
   item.total++;
   if(sub){item.attempted++;stats.attempted++;if(sub.score!=null){item.graded++;item.scores.push(Number(sub.score));stats.graded++;if(sub.score===100)stats.perfect++;
    if(a.kind==='quiz')stats.quiz++;if(a.kind==='reading'&&sub.score>=60)stats.reading++;if(a.kind==='assignment')stats.assignment++;
   }}
   subjects.set(a.subject,item);
 }
 const dateCounts=new Map();
 for(const s of mine){const key=dayKey(s.submitted_at);dateCounts.set(key,(dateCounts.get(key)||0)+1)}
 const days=Array.from({length:7},(_,j)=>{
   const d=new Date(now-(6-j)*86400000), key=dayKey(d);
   return {key,label:weekdayLabels[new Intl.DateTimeFormat('en-US',{weekday:'short',timeZone:'Asia/Tashkent'}).format(d)],count:dateCounts.get(key)||0};
 });
 // Current learning streak: today if active, otherwise through yesterday.
 let streak=0, cursor=now;
 if(!dateCounts.has(dayKey(cursor)))cursor-=86400000;
 while(dateCounts.has(dayKey(cursor))&&streak<dateCounts.size){streak++;cursor-=86400000}
 return {stats,days,streak,subjects:[...subjects.values()].map(x=>({...x,average:average(x.scores),completion:percent(x.graded,x.total)})).sort((a,b)=>a.subject.localeCompare(b.subject,'uz'))};
}
export function classMonitoring(classes,people,activities,submissions,now=Date.now()){
 const active=people.filter(p=>p.active&&p.role==='student'), byClass=new Map(), byStudent=new Map();
 for(const p of active){const arr=byClass.get(p.class_id)||[];arr.push(p);byClass.set(p.class_id,arr)}
 for(const s of submissions){let m=byStudent.get(s.student_id);if(!m){m=new Map();byStudent.set(s.student_id,m)}m.set(s.activity_id,s)}
 const byGrade=new Map();for(const a of activities){const arr=byGrade.get(a.grade)||[];arr.push(a);byGrade.set(a.grade,arr)}
 return classes.filter(c=>c.active).map(c=>{
   const learners=byClass.get(c.id)||[],possible=byGrade.get(c.grade)||[];
   let expected=0,submitted=0,graded=0,pending=0;const scores=[];
   for(const p of learners){const mine=byStudent.get(p.id)||new Map();for(const a of possible){
    if(!eligible(a,p,now))continue;expected++;
    const s=mine.get(a.id);if(!s)continue;submitted++;if(s.score==null)pending++;else{graded++;scores.push(Number(s.score))}
   }}
   return {id:c.id,learners:learners.length,expected,submitted,graded,pending,missing:expected-submitted,completion:percent(graded,expected),average:average(scores)};
 });
}
