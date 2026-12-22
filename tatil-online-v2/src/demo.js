// Separate fictional pack. Never import the live assessment answer keys into the browser.
const demoClasses=['1-A','1-D','2-A','2-D','3-A','4-A','4-D','5-A','5-D','6-A','7-A','8-A','9-A','10-A','11-A'];
export const demoProfile=grade=>({id:'demo-student',full_name:'Mehmon',alias:'Demo-Bilimdon',role:'student',class_id:grade+'-A',active:true,leaderboard_opt_in:false});
export function demoActivities(grade){
 const a=grade*2+3,b=grade+4,c=a+b;
 return [
 {id:'demo-math-'+grade,title:'Sonlar ustaxonasi',kind:'quiz',subject:'Matematika',description:'Namuna testi: uchta mantiqiy hisobni yeching.',grade,minutes:5,questions:[
 {id:'m1',prompt:a+' + '+b+' = ?',options:[String(c-2),String(c),String(c+3)],correct:1},
 {id:'m2',prompt:'Qaysi biri eng katta son?',options:[String(a),String(a+9),String(a+4)],correct:1},
 {id:'m3',prompt:c+' − '+a+' = ?',options:[String(b),String(b+1),String(b-1)],correct:0}]},
 {id:'demo-reading-'+grade,title:'Qaldirg‘och va bog‘',kind:'reading',subject:'Kitobxonlik',description:'Bahor kuni maktab bog‘ida qaldirg‘och paydo bo‘ldi. Bolalar uning eski uyasini ko‘rib, shovqin qilmaslikka kelishib oldi. Bog‘da kichik idishga suv qo‘yishdi. Bir necha kundan so‘ng qaldirg‘och yana uchib keldi. Bolalar tabiatni kuzatish va unga ehtiyotkorlik bilan munosabatda bo‘lishni o‘rgandilar.',grade,minutes:8,questions:[
 {id:'r1',prompt:'Qaldirg‘och qayerda paydo bo‘ldi?',options:['Bozorda','Maktab bog‘ida','Uyda'],correct:1},
 {id:'r2',prompt:'Bolalar nimaga kelishib oldilar?',options:['Shovqin qilmaslikka','Uya buzishga','Qushni ushlashga'],correct:0},
 {id:'r3',prompt:'Hikoyaning asosiy fikri?',options:['Tez yugurish','Ko‘proq shovqin','Tabiatga ehtiyotkor munosabat'],correct:2}]},
 {id:'demo-assignment-'+grade,title:'Mening yangi g‘oyam',kind:'assignment',subject:'Mustaqil ish',description:'Maktabni yanada qiziqarli qilish uchun bitta g‘oya yozing. Maqsad va bajarish usulini 5–8 gapda tushuntiring.',grade,minutes:15,questions:[]},
 {id:'demo-digital-'+grade,title:'Xavfsiz raqamli hayot',kind:'quiz',subject:'Raqamli savodxonlik',description:'Internetdagi odob va xavfsizlikka doir namuna.',grade,minutes:6,questions:[
 {id:'d1',prompt:'Notanish havolani ko‘rsang?',options:['Tekshirmasdan ochaman','Manbani tekshiraman','Hammaga yuboraman'],correct:1},
 {id:'d2',prompt:'Hisobingiz paroli qanday bo‘lishi kerak?',options:['Noyob va maxfiy','123456','Ismim'],correct:0}]}
 ];
}
function read(){try{return JSON.parse(localStorage.getItem('tatil-demo-v2')||'{}')}catch{return {}}}
export function demoStore(grade,submission){const data=read();const list=Array.isArray(data[grade])?data[grade]:[];if(list.some(s=>s.activity_id===submission.activity_id))throw Error('ALREADY_SUBMITTED');data[grade]=[submission,...list];localStorage.setItem('tatil-demo-v2',JSON.stringify(data))}
export function resetDemo(){localStorage.removeItem('tatil-demo-v2')}
export function demoSchool(grade){
 const activities=demoActivities(grade), submissions=(read()[grade]||[]).filter(s=>activities.some(a=>a.id===s.activity_id)),points=submissions.reduce((sum,s)=>sum+(s.score||0),0),mastery=points/activities.length,completed=submissions.filter(s=>s.score!==null).length;
 return {classes:demoClasses.map(id=>({id,grade:parseInt(id),active:true})),activities,submissions,people:[],notices:[{id:'demo-notice',title:'Mutolaa haftaligi (namuna)',body:'O‘qigan hikoyangiz haqida qisqacha fikr yozing va mutolaa testini sinab ko‘ring.',class_id:null,active:true,created_at:new Date().toISOString()}],ranking:{self:{alias:'Demo-Bilimdon',mastery,points,opportunities:activities.length,completed,pending:submissions.filter(s=>s.score===null).length,class_rank:null,school_rank:null},class:[],school:[],classes:[]}};
}
export function demoSubmit(grade,activity,answers,text){
 const q=activity.questions;let score=null,correct_count=null,total_questions=null;
 if(activity.kind==='assignment'){if(text.trim().length<5)throw Error('INVALID_ANSWER')}else{if(q.some(item=>!Number.isInteger(answers[item.id])))throw Error('ANSWER_ALL_QUESTIONS');total_questions=q.length;correct_count=q.filter(item=>answers[item.id]===item.correct).length;score=Math.round(correct_count*100/total_questions)}
 const sub={id:crypto.randomUUID(),activity_id:activity.id,student_id:'demo-student',class_id:grade+'-A',answer_text:text||null,score,correct_count,total_questions,submitted_at:new Date().toISOString(),feedback:null};
 demoStore(grade,sub);return sub;
}
