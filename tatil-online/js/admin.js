(() => {
"use strict";
const DEFAULT_API="https://tatilda-talilm.nurmuhammadtalatbekov.workers.dev";
let apiBase=(localStorage.getItem("tt_api_base")||DEFAULT_API).replace(/\/+$/,"");
let token=sessionStorage.getItem("tt_admin_token")||"";
let school={students:[],teachers:[],tasks:[],books:[],tests:[],news:[],attempts:[],readingRecords:[]};
const $=id=>document.getElementById(id);
const esc=value=>String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const status=(id,message,kind="")=>{const el=$(id);if(el){el.textContent=message;el.className="status "+kind;}};
const uid=()=>crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2);
const api=async(path,options={})=>{
  const headers={"content-type":"application/json",...(options.headers||{})};
  if(token)headers.authorization="Bearer "+token;
  let response;
  try{response=await fetch(apiBase+path,{...options,headers});}
  catch(error){throw new Error("Serverga ulanib bo‘lmadi. Cloudflare Worker manzilini va deploy holatini tekshiring.");}
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||("Server xatosi: "+response.status));
  return data;
};
const normStudent=s=>({
  id:Number(s.id)||uid(),name:String(s.name||"").trim().replace(/\s+/g," "),
  class:String(s.class||"").trim().toUpperCase(),
  birthYear:Number.isInteger(Number(s.birthYear))?Number(s.birthYear):null,
  score:Math.max(0,Number(s.score)||0),booksRead:Math.max(0,Number(s.booksRead)||0),
  onlineHours:Math.max(0,Number(s.onlineHours)||0)
});
const normTeacher=t=>({
  id:String(t.id||uid()),name:String(t.name||"").trim().replace(/\s+/g," "),
  subject:String(t.subject||"").trim(),position:String(t.position||"Fan o‘qituvchisi").trim()
});
const studentKey=s=>String(s.name||"").trim().toLocaleLowerCase()+"|"+String(s.class||"").trim().toUpperCase();
const isPlaceholder=s=>/^o['‘]?quvchi\s+\d+$/i.test(String(s.name||"").trim());
const safeSchool=value=>({
  students:Array.isArray(value.students)?value.students.map(normStudent):[],
  teachers:Array.isArray(value.teachers)?value.teachers.map(normTeacher):[],
  tasks:Array.isArray(value.tasks)?value.tasks:[],books:Array.isArray(value.books)?value.books:[],
  tests:Array.isArray(value.tests)?value.tests:[],news:Array.isArray(value.news)?value.news:[],
  attempts:Array.isArray(value.attempts)?value.attempts:[],
  readingRecords:Array.isArray(value.readingRecords)?value.readingRecords:[]
});
function seedLocalRoster(remote){
  const localStudents=(window.STUDENTS||[]).map(normStudent);
  const remoteGood=(remote.students||[]).filter(s=>s&&s.name&&s.class&&!isPlaceholder(s));
  const remoteByKey=new Map(remoteGood.map(s=>[studentKey(s),s]));
  const merged=localStudents.map(local=>{
    const saved=remoteByKey.get(studentKey(local));
    if(!saved)return local;
    remoteByKey.delete(studentKey(local));
    return normStudent({...local,...saved,birthYear:saved.birthYear||local.birthYear});
  });
  // Serverdagi qo‘lda qo‘shilgan haqiqiy o‘quvchilar yo‘qolmasin.
  for(const extra of remoteByKey.values())merged.push(normStudent(extra));
  return merged;
}
function normalizeLoaded(remote){
  const data=safeSchool(remote.data||{});
  const localTeachers=(window.TEACHERS||[]).map(normTeacher);
  const genericTeachers=data.teachers.filter(t=>/^[A-Z]\.\s/.test(t.name));
  if(!data.students.length||data.students.some(isPlaceholder)||data.students.filter(s=>s.birthYear).length===0){
    data.students=seedLocalRoster(data);
  }else{
    // Tug‘ilgan yili serverda saqlanmagan eski yozuvlar mahalliy xavfsiz ro‘yxatdan to‘ldiriladi.
    const localMap=new Map((window.STUDENTS||[]).map(s=>[studentKey(s),s]));
    data.students=data.students.map(s=>normStudent({...s,birthYear:s.birthYear||(localMap.get(studentKey(s))||{}).birthYear}));
  }
  if(!data.teachers.length||genericTeachers.length>=data.teachers.length/2){
    const names=new Set(data.teachers.map(t=>studentKey({name:t.name,class:t.subject})));
    data.teachers=[...localTeachers,...data.teachers.filter(t=>!names.has(studentKey({name:t.name,class:t.subject})))];
  }
  return data;
}
async function save(){
  status("syncStatus","Saqlanmoqda…");
  const payload={students:school.students,teachers:school.teachers,tasks:school.tasks,books:school.books,tests:school.tests,news:school.news};
  const result=await api("/api/admin/data",{method:"PUT",body:JSON.stringify(payload)});
  status("syncStatus","✓ Serverga saqlandi","ok");
  return result;
}
function classes(){
  const list=[...new Set(school.students.map(s=>s.class).filter(Boolean))];
  return list.sort((a,b)=>{const [an,al]=a.split("-"),[bn,bl]=b.split("-");return Number(an)-Number(bn)||al.localeCompare(bl);});
}
function fillClassSelect(id,allowAll=true){
  const el=$(id);if(!el)return;
  const current=el.value;
  el.innerHTML=(allowAll?'<option value="">Barcha sinflar</option>':'')+
    classes().map(c=>'<option value="'+esc(c)+'">'+esc(c)+'</option>').join("");
  if([...el.options].some(o=>o.value===current))el.value=current;
}
function drawStudents(){
  const query=$("studentSearch").value.trim().toLocaleLowerCase();
  const list=school.students.filter(s=>(s.name+" "+s.class).toLocaleLowerCase().includes(query))
    .sort((a,b)=>a.class.localeCompare(b.class,"uz")||a.name.localeCompare(b.name,"uz"));
  $("studentCount").textContent=school.students.length+" nafar";
  $("studentsTable").innerHTML=list.map(s=>'<tr><td>'+esc(s.name)+'</td><td>'+esc(s.class)+'</td><td>'+esc(s.birthYear||"—")+'</td><td><button class="btn" data-edit-s="'+esc(s.id)+'">Tahrir</button> <button class="btn danger" data-del-s="'+esc(s.id)+'">O‘chirish</button></td></tr>').join("")||'<tr><td colspan="4">O‘quvchilar topilmadi.</td></tr>';
}
function drawTeachers(){
  const query=$("teacherSearch").value.trim().toLocaleLowerCase();
  const list=school.teachers.filter(t=>(t.name+" "+t.subject).toLocaleLowerCase().includes(query)).sort((a,b)=>a.name.localeCompare(b.name,"uz"));
  $("teacherCount").textContent=school.teachers.length+" nafar";
  $("teachersTable").innerHTML=list.map(t=>'<tr><td>'+esc(t.name)+'</td><td>'+esc(t.subject)+'</td><td>'+esc(t.position)+'</td><td><button class="btn" data-edit-t="'+esc(t.id)+'">Tahrir</button> <button class="btn danger" data-del-t="'+esc(t.id)+'">O‘chirish</button></td></tr>').join("")||'<tr><td colspan="4">O‘qituvchilar topilmadi.</td></tr>';
}
function drawTasks(){
  $("tasksTable").innerHTML=school.tasks.map(t=>'<tr><td>'+esc(t.class||"Barcha")+'</td><td>'+esc(t.subject)+'</td><td><strong>'+esc(t.title)+'</strong><br>'+esc(t.desc)+'</td><td>'+esc(t.deadline||"—")+'</td><td><button class="btn danger" data-del-task="'+esc(t.id)+'">O‘chirish</button></td></tr>').join("")||'<tr><td colspan="5">Hozircha vazifalar yo‘q.</td></tr>';
}
function drawBooks(){
  $("booksTable").innerHTML=school.books.map(b=>'<tr><td>'+esc(b.class||"Barcha")+'</td><td><strong>'+esc(b.title)+'</strong><br>'+esc(b.description)+'</td><td>'+esc(b.author||"—")+'</td><td><button class="btn danger" data-del-book="'+esc(b.id)+'">O‘chirish</button></td></tr>').join("")||'<tr><td colspan="4">Hozircha kitoblar yo‘q.</td></tr>';
  const select=$("testBook"),current=select.value;
  select.innerHTML='<option value="">Kitobga bog‘lanmagan</option>'+school.books.map(b=>'<option value="'+esc(b.id)+'">'+esc(b.title)+' ('+esc(b.class||"Barcha")+' )</option>').join("");
  if([...select.options].some(o=>o.value===current))select.value=current;
}
function drawTests(){
  $("testsTable").innerHTML=school.tests.map(t=>{
    const book=school.books.find(b=>b.id===t.bookId);
    return '<tr><td>'+esc(t.class||"Barcha")+'</td><td><strong>'+esc(t.title)+'</strong><br>'+esc(t.description||"")+'</td><td>'+((t.questions||[]).length)+'</td><td>'+esc(book?book.title:"—")+'</td><td><button class="btn danger" data-del-test="'+esc(t.id)+'">O‘chirish</button></td></tr>';
  }).join("")||'<tr><td colspan="5">Hozircha testlar yo‘q.</td></tr>';
}
function drawNews(){
  $("newsTable").innerHTML=school.news.map(n=>'<tr><td>'+esc(n.date)+'</td><td>'+esc(n.title)+'</td><td>'+esc(n.text)+'</td><td><button class="btn danger" data-del-news="'+esc(n.id)+'">O‘chirish</button></td></tr>').join("")||'<tr><td colspan="4">Hozircha e’lonlar yo‘q.</td></tr>';
}
function drawResults(){
  const attempts=school.attempts||[];
  const list=school.students.slice().sort((a,b)=>Number(b.score||0)-Number(a.score||0)||a.name.localeCompare(b.name,"uz"));
  $("resultsTable").innerHTML=list.map((s,i)=>{
    const count=attempts.filter(a=>String(a.studentId)===String(s.id)).length;
    return '<tr><td>#'+(i+1)+'</td><td>'+esc(s.name)+'</td><td>'+esc(s.class)+'</td><td>'+Number(s.score||0)+'</td><td>'+Number(s.booksRead||0)+'</td><td>'+count+'</td></tr>';
  }).join("")||'<tr><td colspan="6">Natijalar mavjud emas.</td></tr>';
}
function drawAll(){
  drawStudents();drawTeachers();drawTasks();drawBooks();drawTests();drawNews();drawResults();
  fillClassSelect("taskClass");fillClassSelect("bookClass");fillClassSelect("testClass");
}
function resetStudent(){
  $("studentForm").reset();$("studentId").value="";$("studentFormTitle").textContent="➕ O‘quvchi qo‘shish";
  $("studentSubmit").textContent="O‘quvchini saqlash";$("cancelStudentEdit").classList.add("hidden");
}
function resetTeacher(){
  $("teacherForm").reset();$("teacherId").value="";$("teacherFormTitle").textContent="➕ O‘qituvchi qo‘shish";
  $("teacherForm").querySelector("button[type=submit],button:not([type])").textContent="O‘qituvchini saqlash";$("cancelTeacherEdit").classList.add("hidden");
}
async function login(){
  apiBase=$("apiBase").value.trim().replace(/\/+$/,"");
  if(!/^https:\/\/[a-z0-9.-]+$/i.test(apiBase))throw new Error("Server manzilini https://...workers.dev ko‘rinishida kiriting.");
  const result=await api("/api/admin/login",{method:"POST",body:JSON.stringify({password:$("adminPassword").value})});
  token=result.token;sessionStorage.setItem("tt_admin_token",token);localStorage.setItem("tt_api_base",apiBase);
  $("apiBaseActive").value=apiBase;
  const response=await api("/api/admin/data");
  if(!response.initialized){
    school=safeSchool({students:window.STUDENTS||[],teachers:window.TEACHERS||[],tasks:[],books:[],tests:[],news:[]});
  }else school=normalizeLoaded(response);
  await save();
  $("loginView").classList.add("hidden");$("adminView").classList.remove("hidden");$("adminPassword").value="";
  drawAll();status("syncStatus","✓ Server bilan ulandi","ok");
}
async function restore(){
  if(!token)return;
  try{
    const response=await api("/api/admin/data");
    school=normalizeLoaded(response);$("apiBaseActive").value=apiBase;
    $("loginView").classList.add("hidden");$("adminView").classList.remove("hidden");
    drawAll();status("syncStatus","✓ Server bilan ulandi","ok");
    // Eski sxemadan o‘tishda tug‘ilgan yil va yangilangan ro‘yxatni bir marta yozib qo‘yish.
    await save();
  }catch(error){token="";sessionStorage.removeItem("tt_admin_token");$("loginMessage").textContent=error.message;}
}
$("loginBtn").addEventListener("click",async()=>{
  $("loginMessage").textContent="";$("loginBtn").disabled=true;$("loginBtn").textContent="Tekshirilmoqda…";
  try{await login();}catch(error){$("loginMessage").textContent=error.message;}
  finally{$("loginBtn").disabled=false;$("loginBtn").textContent="Kirish";}
});
$("adminPassword").addEventListener("keydown",event=>{if(event.key==="Enter")$("loginBtn").click();});
$("logoutBtn").addEventListener("click",()=>{token="";sessionStorage.removeItem("tt_admin_token");location.reload();});
$("saveApiBtn").addEventListener("click",()=>{
  const value=$("apiBaseActive").value.trim().replace(/\/+$/,"");
  if(!/^https:\/\/[a-z0-9.-]+$/i.test(value))return status("syncStatus","Server manzili noto‘g‘ri.","err");
  apiBase=value;localStorage.setItem("tt_api_base",value);status("syncStatus","Manzil saqlandi. Qayta kiring.","ok");
});
document.querySelectorAll(".tabs button").forEach(button=>button.addEventListener("click",()=>{
  document.querySelectorAll(".tabs button").forEach(item=>item.classList.toggle("active",item===button));
  document.querySelectorAll(".panel").forEach(panel=>panel.classList.toggle("active",panel.id===button.dataset.panel));
}));
$("studentForm").addEventListener("submit",async event=>{
  event.preventDefault();
  const id=$("studentId").value;
  const student=normStudent({id:id||Date.now(),name:$("studentName").value,class:$("studentClass").value,birthYear:$("studentBirthYear").value});
  if(!student.name||!/^\d{1,2}-[A-Z]$/.test(student.class))return status("studentStatus","F.I.Sh. va sinfni (5-A) to‘g‘ri kiriting.","err");
  if(school.students.some(s=>String(s.id)!==String(id)&&studentKey(s)===studentKey(student)))return status("studentStatus","Bu o‘quvchi shu sinfda mavjud.","err");
  const old=school.students.slice();
  if(id)school.students=school.students.map(s=>String(s.id)===String(id)?{...s,...student}:s);else school.students.push(student);
  try{await save();resetStudent();drawAll();status("studentStatus","O‘quvchi saqlandi.","ok");}
  catch(error){school.students=old;status("studentStatus",error.message,"err");}
});
$("cancelStudentEdit").addEventListener("click",resetStudent);
$("studentsTable").addEventListener("click",async event=>{
  const edit=event.target.closest("[data-edit-s]"),del=event.target.closest("[data-del-s]");
  if(edit){
    const s=school.students.find(x=>String(x.id)===edit.dataset.editS);if(!s)return;
    $("studentId").value=s.id;$("studentName").value=s.name;$("studentClass").value=s.class;$("studentBirthYear").value=s.birthYear||"";
    $("studentFormTitle").textContent="✏️ O‘quvchini tahrirlash";$("studentSubmit").textContent="O‘zgarishni saqlash";$("cancelStudentEdit").classList.remove("hidden");
    window.scrollTo({top:0,behavior:"smooth"});
  }
  if(del){
    const s=school.students.find(x=>String(x.id)===del.dataset.delS);if(!s||!confirm(s.name+" ("+s.class+") o‘chirilsinmi?"))return;
    const old=school.students.slice();school.students=school.students.filter(x=>String(x.id)!==String(s.id));
    try{await save();drawAll();}catch(error){school.students=old;status("syncStatus",error.message,"err");}
  }
});
$("teacherForm").addEventListener("submit",async event=>{
  event.preventDefault();const id=$("teacherId").value;
  const teacher=normTeacher({id:id||uid(),name:$("teacherName").value,subject:$("teacherSubject").value,position:$("teacherPosition").value});
  if(!teacher.name||!teacher.subject)return status("teacherStatus","F.I.Sh. va fanni kiriting.","err");
  const old=school.teachers.slice();
  if(id)school.teachers=school.teachers.map(t=>t.id===id?teacher:t);else school.teachers.push(teacher);
  try{await save();resetTeacher();drawAll();status("teacherStatus","O‘qituvchi saqlandi.","ok");}
  catch(error){school.teachers=old;status("teacherStatus",error.message,"err");}
});
$("cancelTeacherEdit").addEventListener("click",resetTeacher);
$("teachersTable").addEventListener("click",async event=>{
  const edit=event.target.closest("[data-edit-t]"),del=event.target.closest("[data-del-t]");
  if(edit){
    const t=school.teachers.find(x=>String(x.id)===edit.dataset.editT);if(!t)return;
    $("teacherId").value=t.id;$("teacherName").value=t.name;$("teacherSubject").value=t.subject;$("teacherPosition").value=t.position;
    $("teacherFormTitle").textContent="✏️ O‘qituvchini tahrirlash";$("teacherForm").querySelector("button[type=submit],button:not([type])").textContent="O‘zgarishni saqlash";$("cancelTeacherEdit").classList.remove("hidden");
    window.scrollTo({top:0,behavior:"smooth"});
  }
  if(del){
    const t=school.teachers.find(x=>String(x.id)===del.dataset.delT);if(!t||!confirm(t.name+" o‘chirilsinmi?"))return;
    const old=school.teachers.slice();school.teachers=school.teachers.filter(x=>String(x.id)!==String(t.id));
    try{await save();drawAll();}catch(error){school.teachers=old;status("syncStatus",error.message,"err");}
  }
});
$("taskForm").addEventListener("submit",async event=>{
  event.preventDefault();
  const task={id:uid(),class:$("taskClass").value,subject:$("taskSubject").value.trim(),title:$("taskTitle").value.trim(),desc:$("taskDesc").value.trim(),deadline:$("taskDeadline").value,createdAt:new Date().toISOString()};
  if(!task.title||!task.desc)return status("taskStatus","Vazifa nomi va mazmunini kiriting.","err");
  school.tasks.unshift(task);
  try{await save();$("taskForm").reset();fillClassSelect("taskClass");drawAll();status("taskStatus","Vazifa joylandi.","ok");}
  catch(error){school.tasks=school.tasks.filter(x=>x.id!==task.id);status("taskStatus",error.message,"err");}
});
$("tasksTable").addEventListener("click",async event=>{
  const button=event.target.closest("[data-del-task]");if(!button)return;
  const old=school.tasks.slice();school.tasks=school.tasks.filter(t=>t.id!==button.dataset.delTask);
  try{await save();drawAll();}catch(error){school.tasks=old;status("syncStatus",error.message,"err");}
});
$("bookForm").addEventListener("submit",async event=>{
  event.preventDefault();
  const book={id:uid(),class:$("bookClass").value,title:$("bookTitle").value.trim(),author:$("bookAuthor").value.trim(),description:$("bookDescription").value.trim(),createdAt:new Date().toISOString()};
  if(!book.title)return status("bookStatus","Kitob nomini kiriting.","err");
  school.books.unshift(book);
  try{await save();$("bookForm").reset();fillClassSelect("bookClass");drawAll();status("bookStatus","Kitob joylandi.","ok");}
  catch(error){school.books=school.books.filter(x=>x.id!==book.id);status("bookStatus",error.message,"err");}
});
$("booksTable").addEventListener("click",async event=>{
  const button=event.target.closest("[data-del-book]");if(!button)return;
  const book=school.books.find(b=>b.id===button.dataset.delBook);if(!book||!confirm("“"+book.title+"” kitobi o‘chirilsinmi? Bog‘langan testlar ham kitobdan uziladi."))return;
  const old=school.books.slice(),oldTests=school.tests.slice();
  school.books=school.books.filter(b=>b.id!==book.id);school.tests=school.tests.map(t=>t.bookId===book.id?{...t,bookId:""}:t);
  try{await save();drawAll();}catch(error){school.books=old;school.tests=oldTests;status("syncStatus",error.message,"err");}
});
$("testForm").addEventListener("submit",async event=>{
  event.preventDefault();
  const lines=$("testQuestions").value.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
  const questions=[];
  for(let i=0;i<lines.length;i++){
    const parts=lines[i].split("|").map(part=>part.trim());
    if(parts.length!==6||!parts[0]||parts.slice(1,5).some(x=>!x)){
      return status("testStatus",(i+1)+"-qator formati noto‘g‘ri. 6 ta ustun bo‘lishi kerak.","err");
    }
    const answer=Number(parts[5]);
    if(!Number.isInteger(answer)||answer<1||answer>4)return status("testStatus",(i+1)+"-qator: to‘g‘ri javob 1 dan 4 gacha bo‘lsin.","err");
    questions.push({question:parts[0],options:parts.slice(1,5),correctIndex:answer-1});
  }
  if(!questions.length)return status("testStatus","Kamida bitta savol kiriting.","err");
  const test={id:uid(),class:$("testClass").value,bookId:$("testBook").value,title:$("testTitle").value.trim(),description:$("testDescription").value.trim(),questions,createdAt:new Date().toISOString()};
  if(!test.title)return status("testStatus","Test nomini kiriting.","err");
  school.tests.unshift(test);
  try{await save();$("testForm").reset();fillClassSelect("testClass");drawAll();status("testStatus","Test joylandi.","ok");}
  catch(error){school.tests=school.tests.filter(x=>x.id!==test.id);status("testStatus",error.message,"err");}
});
$("testsTable").addEventListener("click",async event=>{
  const button=event.target.closest("[data-del-test]");if(!button)return;
  const old=school.tests.slice();school.tests=school.tests.filter(t=>t.id!==button.dataset.delTest);
  try{await save();drawAll();}catch(error){school.tests=old;status("syncStatus",error.message,"err");}
});
$("newsForm").addEventListener("submit",async event=>{
  event.preventDefault();
  const news={id:uid(),title:$("newsTitle").value.trim(),text:$("newsText").value.trim(),date:new Date().toISOString().slice(0,10)};
  school.news.unshift(news);
  try{await save();$("newsForm").reset();drawAll();status("newsStatus","E’lon joylandi.","ok");}
  catch(error){school.news=school.news.filter(x=>x.id!==news.id);status("newsStatus",error.message,"err");}
});
$("newsTable").addEventListener("click",async event=>{
  const button=event.target.closest("[data-del-news]");if(!button)return;
  const old=school.news.slice();school.news=school.news.filter(n=>n.id!==button.dataset.delNews);
  try{await save();drawAll();}catch(error){school.news=old;status("syncStatus",error.message,"err");}
});
$("studentSearch").addEventListener("input",drawStudents);
$("teacherSearch").addEventListener("input",drawTeachers);
$("apiBase").value=apiBase;
restore();
})();