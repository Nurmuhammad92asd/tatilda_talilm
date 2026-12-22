import './style.css';
import {i} from './icons';
import {supabase,configured,result,rpc,single,getProfile,getSchool,getQuestions,redirectURL,message,incomingRecovery} from './api';
import {demoProfile,demoSchool,demoSubmit,resetDemo} from './demo';
import {Chess} from 'chess.js';
import {studentProgress,classMonitoring,eligible} from './progress';

const root=document.querySelector('#app'),dialog=document.querySelector('#dialog'),toast=document.querySelector('#toast');
const e=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>n==null?'—':Number(n).toLocaleString('uz-UZ',{maximumFractionDigits:1});
const months=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
const date=v=>{if(!v)return 'Muddatsiz';const a=Object.fromEntries(new Intl.DateTimeFormat('en-US',{day:'numeric',month:'numeric',year:'numeric',timeZone:'Asia/Tashkent'}).formatToParts(new Date(v)).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));return a.day+'-'+months[Number(a.month)-1]+', '+a.year;};
const timeOf=v=>new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Asia/Tashkent'}).format(new Date(v));
const kindLabels={quiz:'Test',reading:'Mutolaa',assignment:'Vazifa'};
const kindIcons={quiz:'quiz',reading:'book',assignment:'task'};
const roles={student:'O‘quvchi',teacher:'O‘qituvchi',admin:'Administrator'};
const S={screen:'loading',authMode:'login',recoveryRequested:incomingRecovery,session:null,profile:null,data:null,demo:false,grade:5,page:'home',filter:'',status:'all',rankTab:'school',authError:'',authInfo:'',draftQuestions:[],invite:null,menu:false,busy:false};
let toastTimer,loadGeneration=0,quiz=null,chess=new Chess(),chessSelection=null,chessMoves=[],lastFocus=null;
const brand=(dark=false)=>'<a class="brand '+(dark?'dark':'')+'" href="#" data-action="brand"><img src="/mark.svg" alt="" /><span class="brand-word">Ta’til Online<small>54-MAKTAB · TA’LIM PLATFORMASI</small></span></a>';
const button=(label,action,cls='',extra='')=>'<button type="button" class="btn '+cls+'" data-action="'+action+'" '+extra+'>'+label+'</button>';
const badge=(label,cls='')=>'<span class="badge '+cls+'">'+e(label)+'</span>';
const empty=(title,body,icon='inbox')=>'<div class="empty">'+i(icon)+'<strong>'+e(title)+'</strong><p>'+e(body)+'</p></div>';
const field=(label,content,help='')=>'<div class="field"><label>'+e(label)+content+'</label>'+(help?'<small>'+e(help)+'</small>':'')+'</div>';
const head=(title,desc,kicker='54-MAKTAB')=>'<div class="page-head"><div class="kicker">'+e(kicker)+'</div><h1>'+e(title)+'</h1><p>'+e(desc)+'</p></div>';
function notify(msg,bad=false){toast.textContent=msg;toast.className='toast visible'+(bad?' bad':'');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.className='toast',4200)}
function errorIn(form,err){const el=form.querySelector('[data-feedback]');if(el){el.className='error-line';el.textContent=message(err)}else notify(message(err),true)}
function infoIn(form,msg){const el=form.querySelector('[data-feedback]');if(el){el.className='success-line';el.textContent=msg}else notify(msg)}
function setBusy(form,yes){form.querySelectorAll('button[type="submit"]').forEach(b=>{b.disabled=yes;b.dataset.previous??=b.textContent;b.textContent=yes?'Kutilmoqda…':b.dataset.previous})}
const pageListStudent=[['home','home','Bosh sahifa'],['assignment','task','Vazifalar'],['quiz','quiz','Testlar'],['reading','book','Kitobxonlik'],['progress','chart','Rivojlanishim'],['ranking','trophy','Reytinglar'],['notices','inbox','E’lonlar'],['chess','chess','Shaxmat'],['profile','user','Mening profilim']];
const pageListStaff=[['home','home','Boshqaruv'],['activities','task','Faoliyatlar'],['create','plus','Yangi topshiriq'],['review','check','Tekshirish'],['analytics','chart','Natijalar'],['people','people','A’zolar'],['invites','key','Taklif kodlari'],['ranking','trophy','Reytinglar'],['notices','inbox','E’lonlar'],['profile','user','Profil']];

function activeSub(a){return S.data?.submissions.find(s=>s.activity_id===a.id&&s.student_id===S.profile?.id)}
function activityStatus(a){if(activeSub(a))return activeSub(a).score===null?'pending':'done';if(a.due_at&&new Date(a.due_at)<new Date())return 'expired';return 'todo'}
function showLanding(){
 const signup=S.authMode==='signup',reset=S.authMode==='forgot',recovery=S.authMode==='recovery';
 let heading=signup?'Hisob yarating':reset?'Parolni tiklash':recovery?'Yangi parol':'Xush kelibsiz!';
 let desc=signup?'Emailingizni tasdiqlang. Keyin ustozingiz bergan bir martalik taklif kodi bilan sinfga qo‘shiling.':reset?'Hisobingiz emailiga tiklash havolasini yuboramiz.':recovery?'Hisobingiz uchun yangi, kuchli parol tanlang.':'Bilim olamiga kirish uchun hisobingizga kiring.';
 const authForm='<form id="auth-form">'+(recovery?'':field('Elektron pochta','<input type="email" name="email" autocomplete="email" required placeholder="email@example.com">'))+(reset?'':field('Parol','<input type="password" name="password" minlength="8" required autocomplete="'+(signup||recovery?'new-password':'current-password')+'" placeholder="Kamida 8 belgi">'))+
 ((signup||recovery)?field('Parolni takrorlang','<input name="confirm" type="password" minlength="8" required autocomplete="new-password" placeholder="Parolni takrorlang">'):'')+
 (!signup&&!reset&&!recovery?'<div class="auth-help"><span class="muted">Maxfiy kirish</span>'+button('Parolni unutdingizmi?','forgot','link-btn')+'</div>':'')+
 '<div data-feedback class="'+(S.authError?'error-line':'success-line')+'" role="status">'+e(S.authError||S.authInfo)+'</div><button class="btn full" type="submit" '+(!configured?'disabled':'')+'>'+e(signup?'Ro‘yxatdan o‘tish':reset?'Havola yuborish':recovery?'Parolni yangilash':'Hisobga kirish')+' '+i('arrow')+'</button></form>';
 root.innerHTML='<div class="landing"><header class="landing-nav">'+brand(true)+'<div class="nav-actions">'+button(i('star')+' Demo ko‘rish','demo','outline')+'</div></header><main id="main"><div class="landing-main"><section class="landing-hero"><div><div class="kicker">Namangan · 54-sonli maktab</div><h1>Har kun — <span>yangi bilim.</span></h1><p>Sinfingizga mos topshiriqlarni bajaring, kitob o‘qing, test ishlang va natijangizni kuzating. Maktabingiz bilan birga rivojlaning.</p></div><div class="hero-lower"><div class="hero-tile"><div class="tile-top">'+i('book','big')+'<small>1–11-sinflar</small></div><strong>Mutolaa va bilim</strong><span class="mini">O‘qi → tushun → tekshir</span></div><div class="hero-tile"><div class="tile-top">'+i('trophy','big')+'<small>Reyting</small></div><strong>Harakat natijaga aylanadi</strong><span class="mini">Sinf va maktab kesimida</span></div></div></section><section class="landing-auth"><div class="kicker">SHAXSIY KABINET</div><h2>'+e(heading)+'</h2><p>'+e(desc)+'</p>'+(!reset&&!recovery?'<div class="switch">'+button('Kirish','login',!signup?'active':'')+button('Ro‘yxatdan o‘tish','signup',signup?'active':'')+'</div>':button('← Kirishga qaytish','login','outline small'))+authForm+(!configured?'<p class="notice">Supabase sozlamalari kiritilmagan. Hozir demo mavjud.</p>':'')+'<button class="btn outline full" data-action="demo" style="margin-top:12px">Hisobsiz, xavfsiz demo '+i('arrow')+'</button></section></div><section class="landing-benefits"><div class="benefit">'+i('shield','circle')+'<div><h3>Bir martalik sinf kodi</h3><p>Hisob va sinf ustoz tomonidan bog‘lanadi.</p></div></div><div class="benefit">'+i('quiz','circle')+'<div><h3>Natija avtomatik hisoblanadi</h3><p>Test ballari serverda tekshiriladi.</p></div></div><div class="benefit">'+i('chart','circle')+'<div><h3>Rivojlanish nazorati</h3><p>O‘qituvchi va maktab uchun tahlil.</p></div></div></section></main><footer class="landing-foot"><span>© '+new Date().getFullYear()+' · 54-sonli umumiy o‘rta ta’lim maktabi</span><span>Muallif: Nurmuhammad Talatbekov</span></footer></div>';
}
function showPending(){
 root.innerHTML='<div class="landing"><header class="landing-nav">'+brand(true)+button(i('logout')+' Chiqish','logout','outline')+'</header><main id="main" class="landing-main"><section class="landing-hero"><div><div class="kicker">HISOB TASDIQLANDI</div><h1>Sinfingizga <span>qo‘shiling.</span></h1><p>Ustozingizdan bir martalik taklif kodini oling. Kod sizning sinfingiz va hisob turini avtomatik belgilaydi.</p></div><div class="hero-tile"><div class="tile-top">'+i('key','big')+'</div><strong>Har bir kod faqat bir marta ishlaydi</strong><span class="mini">Ismingiz ochiq reytingda ko‘rsatilmaydi.</span></div></section><section class="landing-auth"><h2>Profilni faollashtirish</h2><p>Faqat o‘zingizga tegishli kod va ismni kiriting.</p><form id="redeem-form">'+field('Ism va familiya','<input name="name" required minlength="2" maxlength="100" autocomplete="name" placeholder="Ism familiya">')+field('Taklif kodi','<input name="code" minlength="64" maxlength="64" required autocomplete="off" spellcheck="false" placeholder="Ustoz bergan kod">','Kod 7 kun amal qiladi.')+'<div data-feedback class="error-line"></div><button type="submit" class="btn full">Sinfga qo‘shilish '+i('arrow')+'</button></form><p class="notice">Administrator hisobini faollashtirish uchun baza egasi birinchi administrator rolini alohida belgilaydi.</p></section></main></div>';
}
function showBlocked(){
 root.innerHTML='<div class="landing"><header class="landing-nav">'+brand(true)+button('Chiqish','logout','outline')+'</header><main id="main" class="panel profile-panel">'+head('Hisob vaqtincha to‘xtatilgan','Administrator yoki sinf rahbariga murojaat qiling.')+button('Yangilash','reload','outline')+'</main></div>';
}
function render(){
 if(S.screen==='loading'){root.innerHTML='<main class="loading"><div class="loader"></div><p>Ta’til Online yuklanmoqda…</p></main>';return}
 if(S.screen==='landing'){showLanding();return}
 if(S.screen==='pending'){showPending();return}
 if(S.screen==='blocked'){showBlocked();return}
 if(S.screen==='error'){root.innerHTML='<main class="loading">'+empty('Aloqa o‘rnatilmadi','Internetni tekshirib, qayta urinib ko‘ring.')+button('Qayta urinish','reload','primary')+button('Demo ko‘rish','demo','outline')+'</main>';return}
 const {profile:p}=S,student=p.role==='student',pages=student?pageListStudent:pageListStaff;
 const initials=p.full_name.trim().split(/\s+/).slice(0,2).map(n=>n[0]?.toUpperCase()).join('');
 root.innerHTML='<div class="shell"><div class="mobile-scrim '+(S.menu?'open':'')+'" data-action="menu-close"></div><aside class="sidebar '+(S.menu?'open':'')+'">'+brand()+'<div class="nav-label">TA’LIM MAYDONI</div><nav class="nav" aria-label="Asosiy navigatsiya">'+pages.map(([k,icon,label])=>'<button type="button" data-action="navigate" data-page="'+k+'" '+(S.page===k?'aria-current="page" class="active"':'')+' aria-label="'+e(label)+'" title="'+e(label)+'">'+i(icon)+'<span class="nav-text">'+e(label)+'</span></button>').join('')+'</nav><div class="side-bottom"><div class="side-card">'+i(student?'star':'shield')+'<strong>'+(S.demo?'Namuna rejimi':student?'Bugun ham bir qadam!':'Sinfingiz bilan rivojlaning')+'</strong><p>'+(S.demo?'Demo natijalari ushbu brauzerda qoladi.':student?'Har bir yakunlangan vazifa rivojlanishingizga hissa qo‘shadi.':'Topshiriqlar va baholar bir tizimda.')+'</p></div><div class="side-profile"><span class="avatar">'+e(initials||'M')+'</span><div><strong>'+e(p.full_name)+'</strong><span>'+e(roles[p.role])+(p.class_id?' · '+e(p.class_id):'')+'</span></div></div></div></aside><main class="main" id="main" tabindex="-1"><header class="topbar"><div class="crumb">'+button(i('menu'),'menu','outline small mobile-toggle','aria-label="Menyu"')+'<span>'+e(pages.find(item=>item[0]===S.page)?.[2]||'Bosh sahifa')+'</span></div><div class="topbar-actions">'+badge(S.demo?'DEMO':p.class_id||'Maktab',S.demo?'amber':'')+button(i('refresh'),'reload','outline small','aria-label="Yangilash" title="Yangilash"')+button(i('logout')+'<span class="nav-text">Chiqish</span>','logout','outline small','aria-label="Chiqish"')+'</div></header>'+
 (S.demo?'<div class="banner">'+i('eye')+'<span><strong>Demo:</strong> namuna faoliyatlari. Natijalar maktab bazasi yoki haqiqiy reytingga yuborilmaydi.</span><select id="demo-grade" aria-label="Demo sinfi">'+Array.from({length:11},(_,j)=>'<option '+(S.grade===j+1?'selected':'')+' value="'+(j+1)+'">'+(j+1)+'-sinf</option>').join('')+'</select></div>':'')+
 pageContent()+'</main></div>';
}
function pageContent(){
 const p=S.profile,isStudent=p.role==='student';
 if(S.page==='home')return isStudent?studentHome():staffHome();
 if(['assignment','quiz','reading','activities'].includes(S.page))return activityPage();
 if(S.page==='ranking')return rankingPage();
 if(isStudent&&S.page==='progress')return progressPage();
 if(S.page==='profile')return profilePage();
 if(S.page==='notices')return noticesPage();
 if(isStudent&&S.page==='chess')return chessPage();
 if(!isStudent&&S.page==='create')return createPage();
 if(!isStudent&&S.page==='review')return reviewPage();
 if(!isStudent&&S.page==='people')return peoplePage();
 if(!isStudent&&S.page==='analytics')return analyticsPage();
 if(!isStudent&&S.page==='invites')return invitesPage();
 return empty('Bo‘lim topilmadi','Menyudan kerakli bo‘limni tanlang.');
}
function stat(label,value,description,icon){return '<article class="stat"><div class="stat-top"><span>'+e(label)+'</span>'+i(icon)+'</div><strong>'+e(value)+'</strong><small>'+e(description)+'</small></article>'}
function studentHome(){
 const r=S.data.ranking?.self||{},all=S.data.activities.filter(a=>eligible(a,S.profile)),done=all.filter(a=>activeSub(a)?.score!=null).length,reading=all.filter(a=>a.kind==='reading'&&activeSub(a)?.score>=60).length,pending=all.filter(a=>activityStatus(a)==='pending').length;
 const available=all.filter(a=>activityStatus(a)==='todo').sort((a,b)=>(a.due_at?Date.parse(a.due_at):Infinity)-(b.due_at?Date.parse(b.due_at):Infinity)), pct=all.length?Math.round(done/all.length*100):0;
 return '<section class="dash-hero"><div><div class="kicker">'+e(S.profile.class_id)+' SINF · SHAXSIY KABINET</div><h1>Salom, '+e(S.profile.full_name.split(' ')[0])+'!</h1><p>'+ (available.length?'Bugun bilim olish uchun '+available.length+' ta faoliyatingiz mavjud. Bitta kichik qadamdan boshlang.':'Topshiriqlarni kuzatib boring. Yangi faoliyat e’lon qilinganda shu yerda ko‘rinadi.')+'</p>'+button('Topshiriqlarni ko‘rish '+i('arrow'),'navigate','primary','data-page="assignment"')+'</div><div class="progress-orb" style="--pct:'+pct+'"><div><strong>'+pct+'%</strong><small>Yakunlangan</small></div></div></section><div class="stat-grid">'+stat('Umumiy natija',fmt(r.mastery)+(r.mastery==null?'':'%'),'Mavjud ballga nisbatan','chart')+stat('Bajarildi',done+'/'+all.length,'Baholangan faoliyatlar','check')+stat('Mutolaa',reading,'Testdan ≥60% olindi','book')+stat('Kutmoqda',pending,'Ustoz tekshiradi','clock')+'</div>'+
 '<section class="section"><div class="section-head"><div><h2>Davom ettiring</h2><p>Sinfingizga mos o‘quv faoliyatlari</p></div>'+button('Testlar '+i('arrow'),'navigate','outline small','data-page="quiz"')+'</div>'+(available.length?'<div class="cards">'+available.slice(0,6).map(card).join('')+'</div>':empty('Hozircha yangi faoliyat yo‘q','Yakunlangan faoliyatlarni natijalar bo‘limida ko‘rishingiz mumkin.'))+'</section>'+dashboardNotices()+progressPreview()+'<section class="section"><div class="section-head"><div><h2>So‘nggi natijalar</h2><p>Yakunlangan va tekshirilayotgan ishlaringiz</p></div>'+button('Reyting','navigate','outline small','data-page="ranking"')+'</div>'+recentResults()+'</section>';
}
function card(a){
 const student=S.profile.role==='student',sub=student?activeSub(a):null,status=student?activityStatus(a):'staff';
 const label=a.archived_at?'Arxivlangan':status==='done'?(sub.score+' ball'):status==='pending'?'Tekshirilmoqda':status==='expired'?'Muddati tugagan':status==='staff'?'E’lon qilingan':'Yangi';
 return '<article class="activity-card"><div class="activity-art '+e(a.kind)+'">'+i(kindIcons[a.kind],'big')+'<strong>'+e(kindLabels[a.kind])+'</strong></div><div class="activity-meta"><span>'+e(a.subject)+' · '+e(a.class_id||a.grade+'-sinf')+'</span>'+badge(label,status==='pending'?'amber':status==='expired'?'gray':status==='done'?'':'blue')+'</div><h3>'+e(a.title)+'</h3><p>'+e(a.description)+'</p><footer><span>'+i('clock')+' '+e(a.minutes)+' daq.</span><span>'+e(a.due_at?date(a.due_at):'Erkin muddat')+'</span></footer>'+button(status==='done'||status==='pending'?'Natijani ko‘rish':status==='expired'?'Batafsil':student?'Boshlash '+i('arrow'):'Batafsil '+i('arrow'),'open-activity',status==='todo'?'primary':'outline','data-id="'+e(a.id)+'"')+'</article>';
}
function activityPage(){
 const student=S.profile.role==='student',kind=S.page==='activities'?null:S.page,title=kind==='quiz'?'Testlar':kind==='reading'?'Mutolaa va kitobxonlik':kind==='assignment'?'Mustaqil vazifalar':'Barcha faoliyatlar';
 let all=S.data.activities.filter(a=>!kind||a.kind===kind);
 const query=S.filter.toLowerCase().trim();
 all=all.filter(a=>!query||[a.title,a.subject,a.description,a.class_id,a.grade].some(v=>String(v??'').toLowerCase().includes(query)));
 if(student&&S.status!=='all')all=all.filter(a=>activityStatus(a)===S.status);
 if(student)all=all.filter(a=>!a.archived_at||activeSub(a));
 return head(title,student?'Sinfingiz uchun e’lon qilingan faoliyatlarni tanlang.':'Vakolatingiz doirasidagi e’lon qilingan o‘quv materiallari.')+
 '<div class="filterbar"><div class="field search"><label class="sr-only" for="activity-search">Izlash</label><input id="activity-search" placeholder="Mavzu yoki fan bo‘yicha izlash…" value="'+e(S.filter)+'"></div>'+(student?'<div class="field"><label class="sr-only" for="status-filter">Holat</label><select id="status-filter">'+[['all','Barchasi'],['todo','Yangi'],['done','Yakunlangan'],['pending','Tekshirilmoqda'],['expired','Muddati tugagan']].map(([k,v])=>'<option value="'+k+'" '+(S.status===k?'selected':'')+'>'+v+'</option>').join('')+'</select></div>':button(i('plus')+' Yangi faoliyat','navigate','primary','data-page="create"'))+'</div>'+
 '<div id="activity-results">'+(all.length?'<div class="cards">'+all.map(card).join('')+'</div>':empty('Mos faoliyat topilmadi','Boshqa so‘z bilan izlang yoki filtrni o‘zgartiring.'))+'</div>';
}
function recentResults(){
 const rows=S.data.submissions.filter(x=>x.student_id===S.profile.id).slice(0,5);
 if(!rows.length)return empty('Birinchi natijangiz hali oldinda','Test ishlang yoki mustaqil vazifa topshiring.','chart');
 return '<div class="panel">'+rows.map(s=>{const a=S.data.activities.find(a=>a.id===s.activity_id);return '<div class="submission-row"><div><strong>'+e(a?.title||'Faoliyat')+'</strong><p>'+date(s.submitted_at)+'</p></div>'+badge(s.score===null?'Tekshirilmoqda':s.score+' ball',s.score===null?'amber':'')+'</div>'}).join('')+'</div>';
}
function staffHome(){
 const people=S.data.people.filter(p=>p.role==='student'&&p.active),review=S.data.submissions.filter(s=>s.score===null),classes=S.data.classes.filter(c=>c.active),score=S.data.submissions.filter(s=>s.score!==null),mean=score.length?score.reduce((sum,s)=>sum+s.score,0)/score.length:null;
 return '<section class="dash-hero"><div><div class="kicker">'+e(roles[S.profile.role])+' KABINETI</div><h1>Ta’lim jarayoni boshqaruvi</h1><p>O‘quv faoliyatlarini e’lon qiling, mustaqil ishlarni tekshiring va sinflarning rivojlanishini kuzating.</p>'+button(i('plus')+' Yangi topshiriq','navigate','primary','data-page="create"')+'</div><div class="progress-orb" style="--pct:'+(mean||0)+'"><div><strong>'+fmt(mean)+(mean==null?'':'%')+'</strong><small>Baholar o‘rtachasi</small></div></div></section><div class="stat-grid">'+stat('Faol o‘quvchilar',people.length,'Vakolat doirasida','people')+stat('Faoliyatlar',S.data.activities.filter(a=>!a.archived_at).length,'E’lon qilingan','task')+stat('Tekshirish kerak',review.length,'Yozma topshiriqlar','clock')+stat('Sinf soni',S.profile.role==='admin'?classes.length:teacherClassIds().size,'Boshqaruv doirasida','graduation')+'</div><div class="split"><section class="panel"><h2>Tekshiriladigan ishlar</h2>'+(review.length?review.slice(0,5).map(subRow).join(''):empty('Tekshiriladigan ish yo‘q','O‘quvchi topshiriq yuborganda shu yerda ko‘rinadi.'))+button('Barcha ishlar','navigate','outline small','data-page="review" style="margin-top:14px"')+'</section><section class="panel"><h2>Tezkor boshqaruv</h2><p>O‘quvchini xavfsiz taklif qiling yoki yangi sinf qo‘shing.</p><div class="chip-row">'+button(i('key')+' Taklif kodi','navigate','primary','data-page="invites"')+button(i('people')+' A’zolar','navigate','outline','data-page="people"')+'</div></section></div><section class="section"><div class="section-head"><h2>So‘nggi faoliyatlar</h2>'+button('Barchasi','navigate','outline small','data-page="activities"')+'</div>'+(S.data.activities.length?'<div class="cards">'+S.data.activities.slice(0,6).map(card).join('')+'</div>':empty('Faoliyatlar yo‘q','Birinchi topshiriqni yarating.'))+'</section>';
}
function weekChart(progress){
 const top=Math.max(1,...progress.days.map(d=>d.count));
 return '<div class="week-chart" role="group" aria-label="So‘nggi yetti kunlik topshiriqlar">'+progress.days.map(d=>'<div class="week-day"><strong>'+d.count+'</strong><div class="week-track"><span style="--day-height:'+Math.max(0,d.count/top*100)+'%" class="'+(d.count?'filled':'')+'"></span></div><small>'+e(d.label)+'</small></div>').join('')+'</div>';
}
function progressPreview(){
 const p=studentProgress(S.profile,S.data.activities,S.data.submissions);
 return '<section class="panel section progress-preview"><div><h2>O‘rganish odatingiz</h2><p>'+p.streak+' kun ketma-ket faollik · so‘nggi 7 kun</p>'+button('Rivojlanishim '+i('arrow'),'navigate','outline small','data-page="progress"')+'</div>'+weekChart(p)+'</section>';
}
function progressPage(){
 const p=studentProgress(S.profile,S.data.activities,S.data.submissions),v=p.stats;
 const awards=[['star','Birinchi qadam','Bitta faoliyatni topshiring',v.attempted>=1],['quiz','Test bilimdoni','Uchta testni yakunlang',v.quiz>=3],['book','Kitobsevar','Ikki mutolaa testidan kamida 60% oling',v.reading>=2],['trophy','A’lo natija','Bir faoliyatdan 100 ball oling',v.perfect>=1],['clock','O‘rganish odati','Uch kun ketma-ket faol bo‘ling',p.streak>=3],['task','Mustaqil tadqiqotchi','Bitta yozma ishni baholating',v.assignment>=1]];
 return head('Mening rivojlanishim','Faqat o‘zingizga ko‘rinadigan shaxsiy o‘quv natijalaringiz.')+
 '<div class="stat-grid">'+stat('Faoliyat topshirildi',v.attempted,'Test, mutolaa va vazifa','task')+stat('Baholangan',v.graded,'Yakuniy ball mavjud','check')+stat('100 ball',v.perfect,'A’lo natijalar','trophy')+stat('Faollik',p.streak+' kun','Ketma-ket faol kunlar','clock')+'</div>'+
 '<div class="split progress-detail"><section class="panel"><h2>So‘nggi 7 kun</h2><p>Har kuni topshirilgan faoliyatlar soni.</p>'+weekChart(p)+'<div class="week-summary"><div><strong>'+p.days.filter(d=>d.count>0).length+'/7</strong><small>Faol kun</small></div><div><strong>'+p.days.reduce((n,d)=>n+d.count,0)+'</strong><small>Topshirilgan faoliyat</small></div><div><strong>'+p.streak+'</strong><small>Ketma-ket faol kun</small></div></div><p class="notice">Bugun o‘zingiz uchun kichik o‘quv maqsadi tanlang: test, mutolaa yoki mustaqil vazifa.</p>'+button('Mavjud vazifalarni ko‘rish','navigate','outline','data-page="assignment"')+'</section><section class="panel"><h2>Shaxsiy maqsadlar</h2><p>Yutuqlar reyting balliga ta’sir qilmaydi.</p><div class="achievement-grid">'+awards.map(([icon,title,desc,done])=>'<div class="achievement '+(done?'earned':'locked')+'">'+i(icon,'circle')+'<div><strong>'+e(title)+'</strong><small>'+e(desc)+'</small></div>'+i(done?'check':'lock')+'</div>').join('')+'</div></section></div>'+
 '<section class="panel section"><h2>Fanlar bo‘yicha natijalar</h2><p>Baholangan ishlar o‘rtachasi va umumiy yakunlash darajasi.</p>'+(p.subjects.length?'<div class="subject-grid">'+p.subjects.map(s=>'<article class="subject-progress"><div class="section-head"><strong>'+e(s.subject)+'</strong>'+badge(s.average===null?'—':fmt(s.average)+' ball')+'</div><div class="bar-track" role="progressbar" aria-label="'+e(s.subject)+' yakunlash darajasi" aria-valuenow="'+(s.completion||0)+'" aria-valuemax="100"><span style="width:'+(s.completion||0)+'%"></span></div><small>'+s.graded+'/'+s.total+' baholangan · '+s.attempted+' topshirilgan</small></article>').join('')+'</div>':empty('Hali fanlar yo‘q','Yangi mashg‘ulotlar e’lon qilinganda paydo bo‘ladi.'))+'</section>';
}
function rankingPage(){
 const r=S.data.ranking||{},me=r.self,student=S.profile.role==='student';
 const tabs=student?[['school','Maktab o‘quvchilari'],['class','Mening sinfim'],['classes','Sinflar reytingi']]:[['school','O‘quvchilar'],['classes','Sinflar reytingi']];
 if(!tabs.some(t=>t[0]===S.rankTab))S.rankTab=tabs[0][0];
 const rows=r[S.rankTab]||[],classMode=S.rankTab==='classes';
 return head('Bilimlar reytingi','Sinf va maktab bo‘yicha taqqoslanadigan natijalar.')+
 (student?'<div class="ranking-top"><section class="panel"><small>Maktabdagi o‘rningiz</small><strong>'+fmt(me?.school_rank)+'</strong></section><section class="panel"><small>Sinfdagi o‘rningiz</small><strong>'+fmt(me?.class_rank)+'</strong></section><section class="panel"><small>Yig‘ilgan ball</small><strong>'+fmt(me?.points)+'</strong></section></div>':'')+
 '<section class="panel"><div class="section-head"><div><h2>'+e(tabs.find(t=>t[0]===S.rankTab)?.[1])+'</h2><p>O‘quvchilar taxallus bilan faqat rozilik berganda ko‘rinadi.</p></div>'+i('trophy','circle')+'</div><div class="chip-row">'+tabs.map(([id,label])=>'<button class="chip '+(S.rankTab===id?'active':'')+'" data-action="rank-tab" data-tab="'+id+'">'+e(label)+'</button>').join('')+'</div>'+
 (rows.length?'<div class="rank-table"><table><thead><tr><th>O‘rin</th><th>'+(classMode?'Sinf':'Taxallus')+'</th><th>'+(classMode?'O‘quvchilar':'Sinf')+'</th><th>Natija</th></tr></thead><tbody>'+rows.map(row=>'<tr><td><span class="rank-num">'+fmt(row.rank)+'</span></td><td><strong>'+e(classMode?row.class_id:row.alias)+'</strong></td><td>'+e(classMode?row.learners:row.class_id)+'</td><td>'+fmt(row.mastery)+'%</td></tr>').join('')+'</tbody></table></div>':empty(S.demo?'Demo rejimida haqiqiy reyting yo‘q':'Reyting hali shakllanmagan','Natijalar baholanib, o‘quvchilar rozilik bildirgandan so‘ng bu yerda ko‘rinadi. Sinflar ro‘yxati maxfiylik uchun 3 nafardan kam a’zoli sinflarni o‘quvchiga ko‘rsatmaydi.','trophy'))+'</section><section class="panel section"><h2>Reyting qanday hisoblanadi?</h2><p>Har bir faoliyat 100 ballgacha. O‘quvchining jami olgan bali o‘ziga tegishli mavjud faoliyatlar soniga bo‘linadi: bu 0–100% natijani beradi. Bajarilmagan va baholanishi kutilayotgan ishlar vaqtincha 0 hisoblanadi. Sinf reytingi faol o‘quvchilar natijalarining o‘rtachasidir; katta sinflar faqat ko‘pligi sabab ustunlik olmaydi. Bir xil natija — bir xil o‘rin. Mutolaa tasdiqlangan deb hisoblanishi uchun mutolaa testidan kamida 60% olish kerak.</p></section>';
}
function profilePage(){
 const p=S.profile;
 return head('Mening profilim','Hisobingiz va maxfiylik sozlamalari.')+'<section class="panel profile-panel"><div class="profile-line"><span>Ism familiya</span><strong>'+e(p.full_name)+'</strong></div><div class="profile-line"><span>Hisob turi</span><strong>'+e(roles[p.role])+'</strong></div><div class="profile-line"><span>Sinf</span><strong>'+e(p.class_id||'Maktab')+'</strong></div><div class="profile-line"><span>Elektron pochta</span><strong>'+e(S.demo?'Demo':S.session?.user?.email||'—')+'</strong></div>'+(p.role==='student'?'<div class="profile-line"><span>Reyting taxallusi</span><strong>'+e(p.alias)+'</strong></div><form id="ranking-preference"><label class="check-row"><input type="checkbox" name="opt" '+(p.leaderboard_opt_in?'checked':'')+' '+(S.demo?'disabled':'')+'><span>Natijamni sinf va maktab reytingida faqat taxallus bilan ko‘rsatishga roziman.</span></label><button type="submit" class="btn" '+(S.demo?'disabled':'')+'>Saqlash</button><div data-feedback></div></form>':'')+
 (S.demo?'<div class="notice">Demo ma’lumotlari faqat brauzeringizda. '+button('Demo natijalarini tozalash','reset-demo','outline small')+'</div>':'')+'<div class="section">'+button(i('logout')+' Hisobdan chiqish','logout','outline')+'</div></section>';
}
function teacherClassIds(){return new Set([S.profile.class_id,...(S.data.teacherClasses||[]).filter(tc=>tc.teacher_id===S.profile.id).map(tc=>tc.class_id)])}
function classOptions(first=true){
 const p=S.profile,classes=S.data.classes.filter(c=>c.active&&(p.role==='admin'||teacherClassIds().has(c.id)));
 return (first?'<option value="">Sinfni tanlang</option>':'')+classes.map(c=>'<option value="'+e(c.id)+'" '+(p.class_id===c.id?'selected':'')+'>'+e(c.id)+'</option>').join('');
}
function createPage(){
 const admin=S.profile.role==='admin';
 return head('Yangi o‘quv faoliyati','Sinf yoki sinf bosqichini tanlang, savollarni kiriting va e’lon qiling.','O‘QITUVCHI MAYDONI')+'<section class="panel"><form id="create-form">'+
 '<div class="form-grid">'+field('Faoliyat turi','<select name="kind" id="create-kind"><option value="quiz">Test</option><option value="reading">Mutolaa + test</option><option value="assignment">Mustaqil yozma vazifa</option></select>')+field('Fan','<input name="subject" maxlength="80" required placeholder="Masalan, Matematika">')+'</div>'+
 field('Sarlavha','<input name="title" minlength="3" maxlength="150" required placeholder="Mavzu yoki kitob nomi">')+field('Ko‘rsatma yoki mutolaa matni','<textarea name="description" required maxlength="16000" placeholder="Topshiriq sharti yoki o‘quvchiga beriladigan original / ruxsatli matn"></textarea>')+field('Kitob, PDF yoki video dars havolasi (ixtiyoriy)','<input type="url" name="resource" maxlength="2000" placeholder="https://…">','Faqat ishonchli, tarqatishga ruxsat etilgan manbani kiriting.')+
 '<div class="form-grid">'+field('Aniq sinf','<select name="class" '+(!admin?'required':'')+'>'+classOptions(admin)+'</select>')+(admin?field('Butun sinf bosqichi (aniq sinf bo‘lmasa)','<select name="grade">'+Array.from({length:11},(_,j)=>'<option value="'+(j+1)+'">'+(j+1)+'-sinf</option>').join('')+'</select>'):'')+field('Taxminiy vaqt (daq.)','<input name="minutes" type="number" min="1" max="120" value="10" required>')+field('Yakuniy muddat (ixtiyoriy)','<input name="due" type="datetime-local">')+'</div>'+
 '<div id="questions-editor"><div class="section-head"><div><h2>Test savollari</h2><p>To‘g‘ri javobni belgilang. Kalit bazada maxfiy saqlanadi.</p></div>'+button(i('plus')+' Savol','add-question','outline small')+'</div><div id="question-list">'+questionForm(0)+'</div></div><div class="notice">E’lon qilingach, savollar va ball hisoblash sharti o‘zgarmaydi. Xatoni oldindan tekshiring.</div><div data-feedback class="error-line"></div><button type="submit" class="btn">Faoliyatni e’lon qilish '+i('arrow')+'</button></form></section>';
}
function questionForm(n){return '<div class="question-builder" data-question><div class="question-title"><h3>Savol</h3>'+button('Olib tashlash','remove-question','outline small')+'</div>'+field('Savol matni','<input data-prompt required minlength="3" maxlength="1000" placeholder="Savol matni">')+'<div class="form-grid">'+[0,1,2,3].map(j=>field('Variant '+String.fromCharCode(65+j),'<input data-option maxlength="500" '+(j<2?'required':'')+' placeholder="Javob '+String.fromCharCode(65+j)+'">')).join('')+'</div>'+field('To‘g‘ri javob','<select data-correct><option value="0">A</option><option value="1">B</option><option value="2">C</option><option value="3">D</option></select>')+'</div>'}
function subRow(sub){
 const a=S.data.activities.find(v=>v.id===sub.activity_id),p=S.data.people.find(v=>v.id===sub.student_id);
 return '<div class="submission-row"><div><strong>'+e(p?.full_name||'O‘quvchi')+' · '+e(sub.class_id)+'</strong><p>'+e(a?.title||'Vazifa')+' · '+date(sub.submitted_at)+'</p></div>'+button(sub.score===null?'Tekshirish':fmt(sub.score)+' ball','review-one','outline small','data-id="'+e(sub.id)+'"')+'</div>';
}
function reviewPage(){
 const list=S.data.submissions.filter(s=>S.data.activities.find(a=>a.id===s.activity_id)?.kind==='assignment');
 return head('Mustaqil ishlarni tekshirish','O‘quvchilar yuborgan yozma ishlar va izohlar.')+'<div class="split"><section class="panel"><h2>Baholash kutilmoqda</h2>'+(list.filter(s=>s.score===null).length?list.filter(s=>s.score===null).map(subRow).join(''):empty('Hamma ish tekshirilgan','Yangi yozma topshiriqlar kutilmoqda.'))+'</section><section class="panel"><h2>Baholangan</h2>'+(list.filter(s=>s.score!==null).length?list.filter(s=>s.score!==null).map(subRow).join(''):empty('Hali baho qo‘yilmagan','Baholangan ishlar shu yerda.'))+'</section></div>';
}
function peoplePage(){
 const admin=S.profile.role==='admin',list=S.data.people;
 return head('Maktab a’zolari','O‘quvchi va o‘qituvchi hisoblari. Bu ro‘yxat oddiy o‘quvchiga ochilmaydi.')+
 (admin?'<section class="panel section"><h2>Sinf qo‘shish</h2><form id="class-form" class="form-grid">'+field('Sinf nomi','<input name="class" required pattern="([1-9]|1[01])-[A-Za-z]" placeholder="10-A">')+'<div class="field"><span>Amal</span><button type="submit" class="btn">Sinf qo‘shish</button></div><div data-feedback></div></form><p>'+e(S.data.classes.map(c=>c.id).join(', '))+'</p></section>':'')+
 (admin?teacherAssignmentPanel():'')+
 '<section class="panel"><div class="section-head"><h2>Hisoblar</h2>'+button(i('key')+' Taklif qilish','navigate','outline small','data-page="invites"')+'</div>'+(list.length?'<div class="field people-search"><label class="sr-only" for="people-search">Ism bo‘yicha izlash</label><input id="people-search" placeholder="Ism yoki sinf bo‘yicha izlash"></div><div class="rank-table"><table><thead><tr><th>Ism</th><th>Turi</th><th>Sinf</th><th>Holat</th><th></th></tr></thead><tbody id="people-rows">'+peopleRows(list)+'</tbody></table></div>':empty('Hisoblar yo‘q','Taklif kodlari bo‘limidan o‘quvchi yoki ustozni taklif qiling.'))+'</section>';
}
function peopleRows(list){return list.map(p=>'<tr><td><strong>'+e(p.full_name)+'</strong></td><td>'+e(roles[p.role])+'</td><td>'+e(p.class_id||'—')+'</td><td>'+badge(p.active?'Faol':'To‘xtatilgan',p.active?'':'gray')+'</td><td>'+(S.profile.role==='admin'&&p.role!=='admin'?button(p.active?'To‘xtatish':'Faollashtirish','member-toggle',p.active?'danger small':'subtle small','data-id="'+e(p.id)+'" data-active="'+(!p.active)+'"'):'')+'</td></tr>').join('')}
function invitesPage(){
 const admin=S.profile.role==='admin',codes=S.invite||[];
 return head('Taklif kodlari','Bitta kod — bitta tasdiqlangan hisob. Kod 7 kun amal qiladi.')+'<section class="panel profile-panel"><h2>Yangi taklif</h2><form id="invite-form">'+field('Sinf','<select name="class" required>'+classOptions(true)+'</select>')+field('Hisob turi','<select name="role"><option value="student">O‘quvchi</option>'+(admin?'<option value="teacher">O‘qituvchi</option>':'')+'</select>')+field('Ism va familiyalar','<textarea name="names" required maxlength="3100" rows="5" placeholder="Har bir o‘quvchi yoki o‘qituvchini yangi qatorga yozing"></textarea>','1–30 ta ism. Kod berilgan ismdan boshqacha ism bilan faollashtirilmaydi.')+'<div data-feedback class="error-line"></div><button type="submit" class="btn">'+i('key')+' Taklif kodlarini yaratish</button></form>'+(codes.length?'<div class="notice"><strong>Bu kodlar faqat hozir ko‘rsatiladi. Har birini o‘z egasiga yuboring.</strong>'+codes.map(v=>'<div class="section"><strong>'+e(v.name)+'</strong><code class="invite-code">'+e(v.code)+'</code></div>').join('')+button(i('copy')+' Hammasini nusxalash','copy-invite','outline small')+' '+button('Kod oynasini yopish','hide-invite','outline small')+'</div>':'')+'<p style="margin-top:15px">Taklif oluvchi avval emaili bilan ro‘yxatdan o‘tadi va tasdiqlaydi. Keyin aynan berilgan ism va kodni kiritadi. U avtomatik tarzda belgilangan sinfga biriktiriladi.</p></section>'+inviteHistory();
}
function inviteHistory(){
 const list=S.data.invites||[], statuses={pending:'Kutilmoqda',used:'Ishlatilgan',revoked:'Bekor qilingan',expired:'Muddati tugagan'};
 return '<section class="panel section"><div class="section-head"><div><h2>Takliflar tarixi</h2><p>Oxirgi 500 ta taklif. Maxfiy kodlar qayta ko‘rsatilmaydi.</p></div></div>'+(list.length?'<div class="rank-table"><table><thead><tr><th>Ism</th><th>Sinf</th><th>Hisob turi</th><th>Muddat</th><th>Holat</th><th></th></tr></thead><tbody>'+list.map(v=>'<tr><td>'+e(v.name||'—')+'</td><td>'+e(v.class_id)+'</td><td>'+e(roles[v.role])+'</td><td>'+date(v.expires_at)+'</td><td>'+badge(statuses[v.status]||v.status,v.status==='pending'?'':'gray')+'</td><td>'+(v.status==='pending'?button('Bekor qilish','revoke-invite','danger small','data-id="'+e(v.id)+'"'):'')+'</td></tr>').join('')+'</tbody></table></div>':empty('Takliflar yo‘q','Yangi kod yaratgach, uning holatini shu yerda kuzating.'))+'</section>';
}
function dialogOpen(title,content){
 if(!dialog.open)lastFocus=document.activeElement;
 dialog.innerHTML='<header class="dialog-head"><h2>'+e(title)+'</h2>'+button(i('x'),'close-dialog','outline small','aria-label="Oynani yopish"')+'</header><div class="dialog-body">'+content+'</div>';
 if(!dialog.open)dialog.showModal();
}
function closeDialog(){if(dialog.open)dialog.close();quiz=null}
dialog.addEventListener('close',()=>{quiz=null;dialog.innerHTML='';if(lastFocus?.isConnected)lastFocus.focus()});
function displayResult(a,sub){
 const pending=sub.score===null;
 dialogOpen(a.title,'<div class="result-box">'+i(pending?'clock':'check','circle')+'<strong>'+(pending?'Kutilmoqda':fmt(sub.score)+' / 100')+'</strong><p>'+(pending?(S.demo?'Demo ish yuborildi. Haqiqiy ustoz baholamaydi.':'Ishingiz ustozga yuborildi.'):(sub.total_questions?sub.correct_count+' / '+sub.total_questions+' to‘g‘ri javob':'Baholangan yozma ish'))+'</p>'+(a.kind==='reading'&&!pending?'<p>'+((sub.score>=60)?'Mutolaa testi muvaffaqiyatli yakunlandi!':'Mutolaa testi 60% dan past. Ustoz bilan matnni qayta muhokama qiling.')+'</p>':'')+'</div>'+(sub.feedback?'<div class="panel"><strong>Ustoz izohi</strong><p>'+e(sub.feedback)+'</p></div>':'')+(sub.answer_text?'<div class="panel section"><strong>Yuborilgan javob</strong><p style="white-space:pre-wrap">'+e(sub.answer_text)+'</p></div>':'')+'<div class="dialog-actions">'+button('Yopish','close-dialog','primary')+'</div>');
}
async function openActivity(id){
 const a=S.data.activities.find(a=>a.id===id);if(!a)return;
 const sub=activeSub(a),student=S.profile.role==='student';
 if(student&&sub){displayResult(a,sub);return}
 if(student&&a.archived_at){notify('Faoliyat arxivlangan.',true);return}
 const expired=student&&activityStatus(a)==='expired';
 dialogOpen(a.title,'<div class="activity-meta">'+badge(kindLabels[a.kind]||'Faoliyat')+'<span>'+e(a.subject)+' · '+e(a.class_id||a.grade+'-sinf')+' · '+a.minutes+' daq.</span></div><p class="section">'+e(a.description)+'</p>'+safeResource(a.resource_url)+
 (!student?'<div class="notice">O‘qituvchi ko‘rinishi. Javoblar kaliti ochilmaydi.</div>'+((S.profile.role==='admin'||a.author_id===S.profile.id)?'<div class="dialog-actions">'+button(a.archived_at?'Faollashtirish':'Faoliyatni arxivlash','archive-activity',a.archived_at?'primary':'danger','data-id="'+e(a.id)+'" data-archive="'+(!a.archived_at)+'"')+'</div>':''):expired?'<div class="notice">Topshirish muddati tugagan.</div>':a.kind==='assignment'?'<form id="assignment-form" data-id="'+e(a.id)+'">'+field('Javobingiz','<textarea name="answer" minlength="5" maxlength="6000" required rows="7" placeholder="Fikringizni bu yerga yozing…"></textarea>')+'<p class="muted">Yuborilgan javob faqat bir marta qabul qilinadi.</p><div data-feedback class="error-line"></div><button class="btn" type="submit">Ustozga yuborish '+i('arrow')+'</button></form>':'<div class="notice">Test bir marta topshiriladi. Barcha javoblarni tekshirgach yakunlang.</div><div class="dialog-actions">'+button(a.kind==='reading'?'Matnni o‘qidim, testni boshlash '+i('arrow'):'Testni boshlash '+i('arrow'),'start-test','primary','data-id="'+e(a.id)+'"')+'</div>'));
}
async function startQuiz(id,trigger){
 const a=S.data.activities.find(a=>a.id===id);if(!a||a.kind==='assignment'||S.profile.role!=='student')return;
 trigger.disabled=true;
 try{
  const qs=S.demo?a.questions:await getQuestions(id);
  if(!qs?.length){notify('Savollar hali mavjud emas.',true);return}
  if(!dialog.open)return;
  quiz={activity:a,questions:qs,answers:{},index:0};renderQuiz();
 }catch(err){notify(message(err),true)}finally{trigger.disabled=false}
}
function renderQuiz(){
 if(!quiz)return;const {activity,questions,answers,index}=quiz,q=questions[index],answered=Object.keys(answers).length;
 dialogOpen(activity.title,'<div class="quiz-nav"><p>Savol '+(index+1)+' / '+questions.length+'</p><div class="bar-track" role="progressbar" aria-label="Javoblar" aria-valuenow="'+answered+'" aria-valuemax="'+questions.length+'"><span style="width:'+answered/questions.length*100+'%"></span></div><p id="quiz-answer-count" aria-live="polite">'+answered+' javob</p></div><h3 class="quiz-prompt">'+e(q.prompt)+'</h3><form id="quiz-form">'+q.options.map((option,j)=>'<label class="option"><input type="radio" name="option" value="'+j+'" '+(answers[q.id]===j?'checked':'')+'><span>'+String.fromCharCode(65+j)+'. '+e(option)+'</span></label>').join('')+'<div data-feedback class="error-line"></div><div class="dialog-actions">'+button('Oldingi','quiz-prev','outline',''+(index===0?'disabled':''))+(index===questions.length-1?'<button type="submit" class="btn" '+(answered!==questions.length?'disabled':'')+'>Testni yakunlash '+i('check')+'</button>':button('Keyingi '+i('arrow'),'quiz-next','primary',''+(!Number.isInteger(answers[q.id])?'disabled':'')))+'</div></form>');
}
async function submit(a,answers,text){
 if(S.demo){const sub=demoSubmit(S.grade,a,answers,text);S.data=demoSchool(S.grade);render();return sub}
 const sub=single(await rpc('submit_activity',{p_activity:a.id,p_answers:answers,p_text:text}));
 await reloadData(false).catch(()=>{});
 return sub;
}
function reviewOne(id){
 const sub=S.data.submissions.find(s=>s.id===id);if(!sub||S.profile.role==='student')return;
 const p=S.data.people.find(p=>p.id===sub.student_id),a=S.data.activities.find(a=>a.id===sub.activity_id);
 dialogOpen(a?.title||'Mustaqil ish','<div class="activity-meta">'+e(p?.full_name||'O‘quvchi')+' · '+e(sub.class_id)+' · '+date(sub.submitted_at)+'</div><div class="panel section"><h3>Javob</h3><p style="white-space:pre-wrap;color:var(--ink)">'+e(sub.answer_text)+'</p></div>'+
 (sub.score!==null?'<div class="result-box"><strong>'+fmt(sub.score)+' ball</strong><p>'+e(sub.feedback||'Izoh yo‘q')+'</p></div>':'<form id="grade-form" data-id="'+e(id)+'">'+field('Ball (0–100)','<input name="score" type="number" min="0" max="100" required placeholder="80">')+field('O‘quvchiga izoh','<textarea name="feedback" maxlength="2000" placeholder="Yutuqlar va takomillashtirish bo‘yicha tavsiya"></textarea>')+'<div class="notice">Baho bir marta saqlanadi. Saqlashdan avval tekshiring.</div><div data-feedback class="error-line"></div><button type="submit" class="btn">Baho qo‘yish</button></form>'));
}
const pieces={p:'♟',n:'♞',b:'♝',r:'♜',q:'♛',k:'♚'};
function chessPage(){
 const board=chess.board(),turn=chess.turn()==='w'?'Oq':'Qora';
 let status=chess.isCheckmate()?(chess.turn()==='w'?'Qora':'Oq')+' g‘alaba qozondi — mot!':chess.isDraw()?'Durrang!':turn+' yuradi'+(chess.isCheck()?' · Shoh!':'');
 const legal=chessSelection?chess.moves({square:chessSelection,verbose:true}).map(m=>m.to):[];
 return head('Shaxmat maydoni','Bir qurilmada ikki kishi o‘ynashi mumkin. Yurishlar haqiqiy shaxmat qoidalariga ko‘ra tekshiriladi.')+
 '<div class="chess-layout"><div class="chess-board" role="group" aria-label="Shaxmat taxtasi">'+board.map((row,r)=>row.map((piece,c)=>{const sq='abcdefgh'[c]+(8-r);return '<button data-action="chess-square" data-square="'+sq+'" aria-label="'+sq+(piece?' '+(piece.color==='w'?'oq ':'qora ')+piece.type:'')+'" class="square '+((r+c)%2?'dark':'light')+(sq===chessSelection?' sel':'')+(legal.includes(sq)?' legal':'')+(piece?' occupied':'')+'">'+(piece?'<span class="piece '+(piece.color==='w'?'white':'black')+'">'+pieces[piece.type]+'</span>':'')+((r===7||c===0)?'<span class="square-label">'+e(sq)+'</span>':'')+'</button>'}).join('')).join('')+'</div><section class="panel"><div class="kicker">MAHALLIY MASHQ</div><h2 style="margin-top:8px" aria-live="polite">'+e(status)+'</h2><p>Dona ustiga bosing, so‘ng ruxsat etilgan katakni tanlang. O‘yin natijalari ta’lim reytingiga qo‘shilmaydi.</p><div class="chip-row">'+button('Yangi partiya','chess-reset','primary')+button('Yurishni qaytarish','chess-undo','outline small',chess.history().length?'':'disabled')+'</div>'+field('Piyoda oxirgi qatorga yetganda','<select id="promotion"><option value="q">Farzin</option><option value="r">Rux</option><option value="b">Fil</option><option value="n">Ot</option></select>')+'<h3>Yurishlar</h3><div class="move-list">'+(chess.history().map((m,j)=>'<span>'+ (j%2===0?Math.floor(j/2+1)+'. ':'')+e(m)+'</span>').join('')||'<small>Hali yurish qilinmagan.</small>')+'</div></section></div>';
}
function chessClick(sq){
 const p=chess.get(sq);
 if(chess.isGameOver())return;
 if(chessSelection===sq){chessSelection=null;render();return}
 if(p?.color===chess.turn()){chessSelection=sq;render();return}
 if(chessSelection){
  const choice=document.getElementById('promotion')?.value||'q';
  try{chess.move({from:chessSelection,to:sq,promotion:choice});chessSelection=null;render()}catch{notify('Bu yurish ruxsat etilmagan.',true)}
 }
}
function setPage(page){
 const list=S.profile?.role==='student'?pageListStudent:pageListStaff;
 if(!list.some(x=>x[0]===page))return;
 S.page=page;S.menu=false;S.filter='';S.status='all';S.invite=null;render();window.scrollTo({top:0,behavior:'instant'});document.querySelector('#main')?.focus({preventScroll:true});
}
function enterDemo(){
 loadGeneration++;S.demo=true;S.profile=demoProfile(S.grade);S.data=demoSchool(S.grade);S.screen='app';S.page='home';S.menu=false;render();
}
async function reloadData(show=true){
 if(S.demo){S.data=demoSchool(S.grade);render();return}
 if(!S.session?.user)return;
 const generation=++loadGeneration;
 try{
  const profile=await getProfile(S.session.user.id);
  if(generation!==loadGeneration)return;
  if(!profile){S.profile=null;S.screen='pending';render();return}
  S.profile=profile;
  if(!profile.active){S.screen='blocked';render();return}
  const data=await getSchool(profile);
  if(generation!==loadGeneration)return;
  S.data=data;S.screen='app';
  const list=profile.role==='student'?pageListStudent:pageListStaff;
  if(!list.some(x=>x[0]===S.page))S.page='home';
  render();
  if(show)notify('Ma’lumotlar yangilandi.');
 }catch(err){
  if(generation!==loadGeneration)return;
  if(String(err?.message).includes('FORBIDDEN')){S.screen='blocked';render();return}
  if(!S.data){S.screen='error';render()}else notify(message(err),true);
  throw err;
 }
}
async function handleSession(session,event){
 S.session=session;
 if(session&&(event==='PASSWORD_RECOVERY'||S.recoveryRequested)){loadGeneration++;S.recoveryRequested=true;S.demo=false;S.profile=null;S.data=null;S.screen='landing';S.authMode='recovery';render();return}
 if(S.demo)return;
 if(!session){if(S.recoveryRequested){S.recoveryRequested=false;S.authMode='login';S.authError='Tiklash havolasi yaroqsiz yoki muddati tugagan. Yangi havola so‘rang.'}loadGeneration++;S.profile=null;S.data=null;S.screen='landing';S.page='home';render();return}
 if(S.authMode==='recovery')return;
 if(S.profile?.id===session.user.id&&S.screen==='app'&&event!=='USER_UPDATED')return;
 S.screen='loading';render();await reloadData(false).catch(()=>{});
}
async function logout(){
 closeDialog();S.invite=null;loadGeneration++;const demo=S.demo;
 S.demo=false;S.recoveryRequested=false;S.profile=null;S.data=null;S.page='home';S.authMode='login';S.authError='';S.authInfo='';
 if(S.session&&!demo&&supabase){
  try{await result(supabase.auth.signOut())}catch(err){notify(message(err),true);await handleSession(S.session,'SIGNED_IN');return}
 }
 if(demo&&S.session){await handleSession(S.session,'SIGNED_IN');return}
 S.session=null;S.screen='landing';render();
}
async function authSubmit(form){
 if(!configured)return;
 const values=new FormData(form),email=String(values.get('email')||'').trim(),password=String(values.get('password')||''),mode=S.authMode;
 if((mode==='signup'||mode==='recovery')&&password!==values.get('confirm')){errorIn(form,new Error('password mismatch'));form.querySelector('[data-feedback]').textContent='Parollar bir xil emas.';return}
 setBusy(form,true);
 try{
  if(mode==='signup'){
   const data=await result(supabase.auth.signUp({email,password,options:{emailRedirectTo:redirectURL()}}));
   if(!data.session){S.authMode='login';S.authInfo='Tasdiqlash havolasi emailingizga yuborilishi so‘raldi. Pochtangizni tekshiring. Keyin kiring.';S.authError='';render()}
  }else if(mode==='forgot'){
    await result(supabase.auth.resetPasswordForEmail(email,{redirectTo:redirectURL()}));infoIn(form,'Agar hisob mavjud bo‘lsa, tiklash havolasi yuboriladi.');
  }else if(mode==='recovery'){
    await result(supabase.auth.updateUser({password}));S.recoveryRequested=false;S.authMode='login';S.authInfo='Parol yangilandi. Qayta kiring.';await result(supabase.auth.signOut());S.screen='landing';render();
  }else await result(supabase.auth.signInWithPassword({email,password}));
 }catch(err){errorIn(form,err)}finally{setBusy(form,false)}
}
async function createActivity(form){
 const v=new FormData(form),kind=v.get('kind'),pClass=v.get('class')||null;
 const questions=kind==='assignment'?[]:[...form.querySelectorAll('[data-question]')].map(box=>{
   const opts=[...box.querySelectorAll('[data-option]')].map(x=>x.value.trim());
   let end=opts.length;while(end>0&&!opts[end-1])end--;
   const options=opts.slice(0,end);const correct=Number(box.querySelector('[data-correct]').value);
   if(options.length<2||options.some(o=>!o)||new Set(options).size!==options.length||correct>=options.length)throw Error('INVALID_OPTIONS');
   return {prompt:box.querySelector('[data-prompt]').value.trim(),options,correct};
 });
 if(kind!=='assignment'&&!questions.length)throw Error('INVALID_QUESTIONS');
 const due=v.get('due')?new Date(v.get('due')).toISOString():null;if(due&&new Date(due)<=new Date())throw Error('DEADLINE_PASSED');
 const resource=validateResource(v.get('resource'));
 await rpc('publish_activity',{p_title:v.get('title'),p_description:v.get('description'),p_subject:v.get('subject'),p_kind:kind,p_grade:pClass?parseInt(pClass):Number(v.get('grade')),p_class:pClass,p_minutes:Number(v.get('minutes')),p_due:due,p_questions:questions,p_resource:resource});
 S.page='activities';await reloadData(false);notify('Faoliyat e’lon qilindi.');
}
document.addEventListener('submit',async event=>{
 const form=event.target;if(!(form instanceof HTMLFormElement))return;event.preventDefault();
 if(form.id==='auth-form'){await authSubmit(form);return}
 if(S.busy)return;S.busy=true;setBusy(form,true);
 try{
  const v=new FormData(form);
  if(form.id==='redeem-form'){
   await rpc('redeem_invite',{p_code:v.get('code'),p_name:v.get('name')});S.page='home';await reloadData(false);notify('Profil faollashtirildi!');
  }else if(form.id==='quiz-form'&&quiz){
   const {activity,answers,questions}=quiz;
   if(questions.some(q=>!Number.isInteger(answers[q.id])))throw Error('ANSWER_ALL_QUESTIONS');
   const sub=await submit(activity,answers,null);quiz=null;displayResult(activity,sub);notify('Test natijasi saqlandi.');
  }else if(form.id==='assignment-form'){
   const a=S.data.activities.find(a=>a.id===form.dataset.id);if(!a)throw Error('ACTIVITY_NOT_AVAILABLE');
   const sub=await submit(a,null,String(v.get('answer')));displayResult(a,sub);notify('Vazifa yuborildi.');
  }else if(form.id==='ranking-preference'&&!S.demo){
   await rpc('set_ranking',{p_opt_in:v.get('opt')==='on'});await reloadData(false);notify('Maxfiylik sozlamasi saqlandi.');
  }else if(form.id==='create-form'){
   await createActivity(form);
  }else if(form.id==='grade-form'){
   await rpc('grade_submission',{p_id:form.dataset.id,p_score:Number(v.get('score')),p_feedback:v.get('feedback')});closeDialog();await reloadData(false);notify('Baho saqlandi.');
  }else if(form.id==='invite-form'){
   const names=String(v.get('names')||'').split(/\r?\n/).map(n=>n.trim()).filter(Boolean);if(names.length<1||names.length>30||names.some(n=>n.length<2||n.length>100))throw Error('INVALID_NAMES');
   S.invite=await rpc('issue_named_invites',{p_class:v.get('class'),p_role:v.get('role'),p_names:names});await reloadData(false);notify('Taklif kodlari yaratildi.');
  }else if(form.id==='teacher-scope-form'){
   await rpc('set_teacher_class',{p_teacher:v.get('teacher'),p_class:v.get('class'),p_enabled:v.get('enabled')==='true'});await reloadData(false);notify('O‘qituvchi vakolati yangilandi.');
  }else if(form.id==='notice-form'){
   const resource=validateResource(v.get('resource'));await rpc('publish_notice',{p_title:v.get('title'),p_body:v.get('body'),p_class:v.get('class')||null,p_resource:resource,p_event:v.get('event')?new Date(v.get('event')).toISOString():null});await reloadData(false);notify('E’lon joylandi.');
  }else if(form.id==='class-form'){
   await rpc('add_class',{p_id:v.get('class')});await reloadData(false);notify('Sinf ro‘yxatga qo‘shildi.');
  }
 }catch(err){errorIn(form,err)}finally{S.busy=false;setBusy(form,false)}
});
document.addEventListener('click',async event=>{
 const el=event.target.closest('[data-action]');if(!el)return;
 if(el.tagName==='A')event.preventDefault();
 const action=el.dataset.action;
 if(action==='brand'){if(S.authMode==='recovery'){await logout();return}if(S.screen==='app')setPage('home');else if(S.screen==='landing'){S.authMode='login';render()}return}
 if(['login','signup','forgot'].includes(action)){if(S.authMode==='recovery'){await logout();return}S.authMode=action;S.authError='';S.authInfo='';render();return}
 if(action==='demo'){if(S.authMode==='recovery')await logout();enterDemo();return}
 if(action==='logout'){await logout();return}
 if(action==='reload'){if(S.screen==='error'&&!S.session){await init();return}await reloadData(true).catch(()=>{});return}
 if(action==='menu'||action==='menu-close'){S.menu=action==='menu';document.querySelector('.sidebar')?.classList.toggle('open',S.menu);document.querySelector('.mobile-scrim')?.classList.toggle('open',S.menu);return}
 if(action==='navigate'){setPage(el.dataset.page);return}
 if(action==='open-activity'){await openActivity(el.dataset.id);return}
 if(action==='start-test'){await startQuiz(el.dataset.id,el);return}
 if(action==='close-dialog'){closeDialog();return}
 if(action==='quiz-prev'||action==='quiz-next'){if(!quiz)return;quiz.index=Math.max(0,Math.min(quiz.questions.length-1,quiz.index+(action==='quiz-next'?1:-1)));renderQuiz();return}
 if(action==='rank-tab'){S.rankTab=el.dataset.tab;render();return}
 if(action==='reset-demo'){if(confirm('Demo natijalari tozalansinmi?')){resetDemo();S.data=demoSchool(S.grade);render();notify('Demo natijalari tozalandi.')}return}
 if(action==='add-question'){const list=document.querySelector('#question-list');if(list.children.length>=30){notify('Ko‘pi bilan 30 savol.',true);return}list.insertAdjacentHTML('beforeend',questionForm(list.children.length));return}
 if(action==='remove-question'){el.closest('[data-question]')?.remove();return}
 if(action==='review-one'){reviewOne(el.dataset.id);return}
 if(action==='copy-invite'){try{await navigator.clipboard.writeText((S.invite||[]).map(v=>v.name+'\n'+v.code).join('\n\n'));notify('Kod nusxalandi.')}catch{notify('Kodni qo‘lda belgilab nusxalang.',true)}return}
 if(action==='revoke-invite'){if(!confirm('Ushbu taklif kodini bekor qilasizmi? U bilan ro‘yxatdan o‘tib bo‘lmaydi.'))return;el.disabled=true;try{await rpc('revoke_invite',{p_id:el.dataset.id});S.invite=null;await reloadData(false);notify('Taklif bekor qilindi.')}catch(err){notify(message(err),true)}finally{el.disabled=false}return}
 if(action==='hide-invite'){S.invite=null;render();return}
 if(action==='archive-activity'){const archive=el.dataset.archive==='true';if(!confirm(archive?'Faoliyat arxivlansa, uning ballari reytingdan chiqariladi. Avvalgi natijalar o‘chmaydi. Davom etasizmi?':'Faoliyatni va uning reyting ballarini qayta faollashtirasizmi?'))return;el.disabled=true;try{await rpc('set_activity_archived',{p_id:el.dataset.id,p_archived:archive});closeDialog();await reloadData(false);notify(archive?'Faoliyat arxivlandi.':'Faoliyat faollashtirildi.')}catch(err){notify(message(err),true)}finally{el.disabled=false}return}
 if(action==='archive-notice'){if(!confirm('E’lon arxivlansinmi?'))return;el.disabled=true;try{await rpc('archive_notice',{p_id:el.dataset.id});await reloadData(false);notify('E’lon arxivlandi.')}catch(err){notify(message(err),true)}finally{el.disabled=false}return}
 if(action==='export-results'){exportResults();return}
 if(action==='member-toggle'){
  if(!confirm(el.dataset.active==='true'?'Hisobga yana kirishga ruxsat berilsinmi?':'Bu hisobni vaqtincha to‘xtatasizmi? Natijalar saqlanadi.'))return;
  el.disabled=true;try{await rpc('set_member_active',{p_id:el.dataset.id,p_active:el.dataset.active==='true'});await reloadData(false);notify('Hisob holati yangilandi.')}catch(err){notify(message(err),true)}finally{el.disabled=false}return;
 }
 if(action==='chess-square'){chessClick(el.dataset.square);return}
 if(action==='chess-reset'){if(chess.history().length&&!chess.isGameOver()&&!confirm('Yangi partiya boshlaysizmi?'))return;chess.reset();chessSelection=null;render();return}
 if(action==='chess-undo'){chess.undo();chessSelection=null;render()}
});
function redrawResults(){
 const template=document.createElement('template');template.innerHTML=activityPage();
 const contents=template.content.querySelector('#activity-results'),target=document.querySelector('#activity-results');
 if(target&&contents)target.innerHTML=contents.innerHTML;
}
document.addEventListener('input',event=>{
 const el=event.target;
 if(el.id==='activity-search'){S.filter=el.value;redrawResults()}
 if(el.id==='analytics-search'){redrawAnalytics();return}
 if(el.id==='people-search'){const q=el.value.trim().toLowerCase();document.querySelector('#people-rows').innerHTML=peopleRows(S.data.people.filter(p=>[p.full_name,p.class_id,roles[p.role]].some(v=>String(v||'').toLowerCase().includes(q))))}
});
document.addEventListener('change',event=>{
 const el=event.target;
 if(el.id==='analytics-class'||el.id==='analytics-kind'){redrawAnalytics();return}
 if(el.id==='status-filter'){S.status=el.value;redrawResults()}
 if(el.id==='demo-grade'){S.grade=Number(el.value);S.profile=demoProfile(S.grade);S.data=demoSchool(S.grade);render()}
 if(el.name==='option'&&quiz){
  quiz.answers[quiz.questions[quiz.index].id]=Number(el.value);
  const answered=Object.keys(quiz.answers).length, total=quiz.questions.length;
  const bar=dialog.querySelector('[role=progressbar]');if(bar){bar.setAttribute('aria-valuenow',String(answered));bar.querySelector('span').style.width=(answered/total*100)+'%'}
  const count=document.querySelector('#quiz-answer-count')||dialog.querySelector('.quiz-nav p:last-child');if(count)count.textContent=answered+' javob';
  const next=dialog.querySelector('[data-action=quiz-next]');if(next)next.disabled=false;
  const finish=dialog.querySelector('#quiz-form button[type=submit]');if(finish)finish.disabled=answered!==total;
 }
 if(el.id==='create-kind'){const editor=document.querySelector('#questions-editor'),assignment=el.value==='assignment';editor.hidden=assignment;editor.querySelectorAll('input,select,button').forEach(x=>x.disabled=assignment)}
});
async function init(){
 // Only retire the old service worker on this site. Never cache authenticated content.
 if('serviceWorker' in navigator){navigator.serviceWorker.getRegistrations().then(regs=>regs.filter(r=>r.scope.startsWith(location.origin+'/')).forEach(r=>r.update().catch(()=>{}))).catch(()=>{})}
 if(!configured){S.screen='landing';render();return}
 try{
  // Listener callback not async: avoid lock contention with Supabase's auth callbacks.
  supabase.auth.onAuthStateChange((event,session)=>setTimeout(()=>handleSession(session,event),0));
  const session=await result(supabase.auth.getSession());if(S.recoveryRequested&&session.session){await handleSession(session.session,'PASSWORD_RECOVERY')}else if(!session.session&&S.screen==='loading'){S.screen='landing';render()}
 }catch{S.screen='landing';render();notify('Supabase bilan aloqa tekshirilmadi. Demo mavjud.',true)}
}
render();init();

function safeResource(value){
 if(!value)return '';
 try{const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password)return '';return '<div class="section"><a class="btn outline" href="'+e(u.href)+'" target="_blank" rel="noopener noreferrer">'+i('book')+' O‘quv manbasini ochish '+i('arrow')+'</a><small style="display:block;margin-top:5px">'+e(u.hostname)+' · tashqi manba</small></div>'}catch{return ''}
}
function teacherAssignmentPanel(){
 const teachers=S.data.people.filter(p=>p.role==='teacher'&&p.active);
 if(!teachers.length)return '<section class="panel section"><h2>Ustozlarni sinflarga biriktirish</h2><p>Avval o‘qituvchi taklif kodini ishlatib, hisobini faollashtirsin.</p></section>';
 return '<section class="panel section"><h2>Ustozlarni qo‘shimcha sinflarga biriktirish</h2><p>O‘qituvchi faqat o‘ziga biriktirilgan sinflarni boshqaradi. Asosiy sinf taklif kodi orqali belgilanadi.</p><form id="teacher-scope-form" style="margin-top:14px"><div class="form-grid">'+field('O‘qituvchi','<select name="teacher" required>'+teachers.map(p=>'<option value="'+e(p.id)+'">'+e(p.full_name)+'</option>').join('')+'</select>')+field('Qo‘shimcha sinf','<select name="class" required>'+classOptions(true)+'</select>')+field('Amal','<select name="enabled"><option value="true">Biriktirish</option><option value="false">Biriktirishni bekor qilish</option></select>')+'<div class="field"><span>Saqlash</span><button class="btn" type="submit">Vakolatni yangilash</button></div></div><div data-feedback class="error-line"></div></form><div class="rank-table"><table><thead><tr><th>O‘qituvchi</th><th>Asosiy sinf</th><th>Qo‘shimcha sinflar</th></tr></thead><tbody>'+teachers.map(p=>'<tr><td>'+e(p.full_name)+'</td><td>'+e(p.class_id)+'</td><td>'+e((S.data.teacherClasses||[]).filter(tc=>tc.teacher_id===p.id&&tc.class_id!==p.class_id).map(tc=>tc.class_id).join(', ')||'—')+'</td></tr>').join('')+'</tbody></table></div></section>';
}
function analyticsRows(){
 const c=document.querySelector('#analytics-class')?.value||'',kind=document.querySelector('#analytics-kind')?.value||'',query=(document.querySelector('#analytics-search')?.value||'').trim().toLowerCase();
 return S.data.submissions.map(s=>({s,a:S.data.activities.find(a=>a.id===s.activity_id),p:S.data.people.find(p=>p.id===s.student_id)})).filter(({s,a,p})=>(!c||s.class_id===c)&&(!kind||a?.kind===kind)&&(!query||[p?.full_name,a?.title,a?.subject,s.class_id].some(v=>String(v||'').toLowerCase().includes(query))));
}
function analyticsMarkup(rows){
 const graded=rows.filter(({s})=>s.score!=null),avg=graded.length?graded.reduce((v,{s})=>v+s.score,0)/graded.length:null;
 return '<div class="stat-grid">'+stat('Topshirilgan',rows.length,'Filtrlangan ishlar','task')+stat('Baholangan',graded.length,'Ball qo‘yilgan','check')+stat('O‘rtacha ball',fmt(avg),'Faqat baholangan ishlar','chart')+stat('Kutmoqda',rows.length-graded.length,'Ustoz baholaydi','clock')+'</div>'+(rows.length?'<div class="panel"><div class="rank-table result-scroll"><table><thead><tr><th>O‘quvchi</th><th>Sinf</th><th>Faoliyat</th><th>Fan</th><th>Sana</th><th>Ball</th></tr></thead><tbody>'+rows.map(({s,a,p})=>'<tr><td><strong>'+e(p?.full_name||'O‘quvchi')+'</strong></td><td>'+e(s.class_id)+'</td><td>'+e(a?.title||'Faoliyat')+'</td><td>'+e(a?.subject||'—')+'</td><td>'+date(s.submitted_at)+'</td><td>'+badge(s.score==null?'Kutilmoqda':fmt(s.score),s.score==null?'amber':'')+'</td></tr>').join('')+'</tbody></table></div></div>':empty('Natijalar topilmadi','O‘quvchilar faoliyatni topshirgach natijalar shu bo‘limda ko‘rinadi.','chart'));
}
function analyticsPage(){
 const classes=S.data.classes.filter(c=>c.active&&(S.profile.role==='admin'||teacherClassIds().has(c.id)));
 return head('Ta’lim natijalari','Sinf, faoliyat turi, o‘quvchi yoki fan kesimida kuzatish va yuklab olish.')+
 '<div class="filterbar"><div class="field search"><label class="sr-only" for="analytics-search">Izlash</label><input id="analytics-search" placeholder="Ism, fan yoki topshiriq bo‘yicha izlash"></div><div class="field"><label class="sr-only" for="analytics-class">Sinf</label><select id="analytics-class"><option value="">Barcha vakolatli sinflar</option>'+classes.map(c=>'<option value="'+e(c.id)+'">'+e(c.id)+'</option>').join('')+'</select></div><div class="field"><label class="sr-only" for="analytics-kind">Faoliyat turi</label><select id="analytics-kind"><option value="">Barcha faoliyatlar</option><option value="quiz">Test</option><option value="reading">Mutolaa</option><option value="assignment">Mustaqil ish</option></select></div>'+button('CSV yuklash','export-results','outline')+'</div><div id="analytics-results">'+analyticsMarkup(S.data.submissions.map(s=>({s,a:S.data.activities.find(a=>a.id===s.activity_id),p:S.data.people.find(p=>p.id===s.student_id)})))+'</div>'+monitoringPanel(classes)+'<p class="notice">CSV shaxsiy ta’lim ma’lumotlarini o‘z ichiga oladi. Uni faqat maktabdagi vakolatli shaxs bilan himoyalangan usulda ulashing.</p>';
}
function monitoringPanel(classes){
 const rows=classMonitoring(classes,S.data.people,S.data.activities,S.data.submissions);
 return '<section class="panel section"><h2>Sinflar bo‘yicha bajarilish nazorati</h2><p>Faol o‘quvchilar uchun tegishli topshiriqlarni hisoblaydi. Topshirilmagan ishlar ham ko‘rinadi.</p>'+(rows.length?'<div class="rank-table result-scroll"><table><thead><tr><th>Sinf</th><th>Faol o‘quvchi</th><th>Jami topshiriq</th><th>Topshirildi</th><th>Baholanadi</th><th>Topshirilmagan</th><th>Yakunlandi</th></tr></thead><tbody>'+rows.map(r=>'<tr><td><strong>'+e(r.id)+'</strong></td><td>'+r.learners+'</td><td>'+r.expected+'</td><td>'+r.submitted+'</td><td>'+r.pending+'</td><td>'+r.missing+'</td><td><div class="bar-track" style="min-width:80px"><span style="width:'+(r.completion||0)+'%"></span></div><small>'+(r.completion===null?'—':r.completion+'%')+'</small></td></tr>').join('')+'</tbody></table></div>':empty('Sinflar yo‘q','Vakolatli sinflarni administrator belgilaydi.'))+'</section>';
}
function redrawAnalytics(){const target=document.querySelector('#analytics-results');if(target)target.innerHTML=analyticsMarkup(analyticsRows())}
function exportResults(){
 if(S.profile.role==='student')return;
 if(!confirm('Bu jadval o‘quvchilar ismlarini va natijalarini o‘z ichiga oladi. Uni faqat vakolatli maqsadda saqlaysizmi?'))return;
 const rows=analyticsRows();if(!rows.length){notify('Yuklanadigan natijalar yo‘q.',true);return}
 function safeCell(v){let s=String(v??'');if(/^[\s]*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
 const csv=[['O‘quvchi','Sinf','Faoliyat','Fan','Sana','Ball'],...rows.map(({s,a,p})=>[p?.full_name||'O‘quvchi',s.class_id,a?.title,a?.subject,date(s.submitted_at),s.score??'Kutilmoqda'])].map(row=>row.map(safeCell).join(',')).join('\r\n');
 const url=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='tatil-online-natijalar.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function validateResource(value){
 if(!value)return null;
 try{const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password)throw Error();return u.href}catch{throw Error('INVALID_RESOURCE_URL')}
}
function noticeCard(n){
 const canArchive=S.profile.role==='admin'||(S.profile.role==='teacher'&&n.author_id===S.profile.id);
 return '<article class="panel notice-card"><div class="activity-meta">'+badge(n.class_id||'Maktab',n.active?'':'gray')+'<small>'+date(n.created_at)+'</small></div><h3>'+e(n.title)+'</h3><p style="white-space:pre-wrap">'+e(n.body)+'</p>'+(n.event_at?'<div class="banner info">'+i('clock')+'<strong>'+e(date(n.event_at)+' · '+timeOf(n.event_at))+'</strong></div>':'')+safeResource(n.resource_url)+(canArchive&&n.active?button('Arxivlash','archive-notice','outline small','data-id="'+e(n.id)+'"'):n.active?'':badge('Arxivlangan','gray'))+'</article>';
}
function dashboardNotices(){
 const notices=(S.data.notices||[]).filter(n=>n.active).slice(0,2);
 return notices.length?'<section class="section"><div class="section-head"><div><h2>Maktab e’lonlari</h2><p>Sinf va maktab yangiliklari</p></div>'+button('Barchasi','navigate','outline small','data-page="notices"')+'</div><div class="split">'+notices.map(noticeCard).join('')+'</div></section>':'';
}
function noticesPage(){
 const staff=S.profile.role!=='student',admin=S.profile.role==='admin';
 const list=(S.data.notices||[]).filter(n=>staff||n.active);
 return head('E’lonlar va onlayn darslar','Maktab va sinf yangiliklari, uchrashuv va dars havolalari.')+
 (staff?'<section class="panel section"><h2>Yangi e’lon yoki dars</h2><form id="notice-form">'+field('Sarlavha','<input name="title" required minlength="3" maxlength="150" placeholder="Masalan, Juma kuni onlayn dars">')+field('Xabar matni','<textarea name="body" required minlength="3" maxlength="4000" placeholder="Dars haqida aniq ma’lumot"></textarea>')+'<div class="form-grid">'+field('Sinf','<select name="class" '+(!admin?'required':'')+'>'+(admin?'<option value="">Butun maktab</option>':'')+classOptions(false)+'</select>')+field('Uchrashuv vaqti (ixtiyoriy)','<input type="datetime-local" name="event">')+'</div>'+field('Onlayn dars / material havolasi','<input type="url" name="resource" maxlength="2000" placeholder="https://…">','Faqat maktab tasdiqlagan platforma yoki manba havolasini kiriting.')+'<div data-feedback class="error-line"></div><button type="submit" class="btn">E’lon qilish</button></form></section>':'')+
 (list.length?'<div class="cards notices-list">'+list.map(noticeCard).join('')+'</div>':empty('E’lonlar hali yo‘q','Yangi maktab yoki sinf xabarlari shu yerda ko‘rinadi.'));
}
