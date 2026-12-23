const TATIL_PUBLIC_API = new URL('supabase-client.js', document.currentScript.src).href;
let liveStaff=null,liveClassRows=null,liveLeaders=new Map();
const CLASS_COUNTS = {"1-D":[16,11,5],"1-A":[18,8,10],"2-A":[20,12,8],"2-D":[25,12,13],"3-A":[26,16,10],"4-A":[16,9,7],"4-D":[17,10,7],"5-A":[19,8,11],"5-D":[14,6,8],"6-A":[21,7,14],"7-A":[25,12,13],"9-A":[25,13,12],"8-A":[18,10,8],"11-A":[13,5,8]};
function renderStats(){
 const el=document.getElementById('stats');if(!el)return;
 const total=liveClassRows?liveClassRows.reduce((n,c)=>n+Number(c.learners),0):Object.values(CLASS_COUNTS).reduce((n,c)=>n+c[0],0);
 const stats=[[total,"Jami o‘quvchi"],[getClasses().length,"Sinflar soni"],[(liveStaff||TEACHERS).length,"Ustozlar"],[liveClassRows?liveClassRows.reduce((n,c)=>n+Number(c.points),0):"—","Jami ball"],[liveClassRows?liveClassRows.filter(c=>Number(c.points)>0).length:"—","Ball olgan sinflar"]];
 el.replaceChildren();for(const [value,label] of stats){const card=document.createElement('div');card.className='stat-box';const h=document.createElement('h2'),p=document.createElement('p');h.textContent=value;p.textContent=label;card.append(h,p);el.append(card)}
}

function getClasses(){return (liveClassRows?liveClassRows.map(c=>c.class_id):Object.keys(CLASS_COUNTS)).sort((a,b)=>parseInt(a)-parseInt(b)||a.localeCompare(b))}

function classStats(cls){const current=liveClassRows?.find(c=>c.class_id===cls),[total,boys,girls]=CLASS_COUNTS[cls]||[0,0,0];return current?{total:Number(current.learners),boys:'—',girls:'—',avgScore:Number(current.average)}:{total,boys,girls,avgScore:0}}

function classRanking() {
  const arr = getClasses().map(c => ({ cls: c, ...classStats(c) }));
  arr.sort((a,b) => b.avgScore - a.avgScore);
  return arr;
}

function studentRanking(cls) {
  let arr = [...STUDENTS].filter(s=>s.score>0);
  if (cls) arr = arr.filter(s => s.class === cls);
  arr.sort((a,b) => b.score - a.score);
  return arr;
}

function renderReyting() {
  const clsSelect = document.getElementById('reytingClass');
  const podiumEl = document.getElementById('podium');
  const tableBody = document.getElementById('reytingBody');
  if (!clsSelect || !podiumEl) return;

  const classes = getClasses();
  clsSelect.innerHTML = `<option value="">Barcha sinflar</option>` +
    classes.map(c => `<option value="${c}">${c}</option>`).join('');

  function draw() {
    const cls = clsSelect.value;
    const list = studentRanking(cls).slice(0, 10);
    const top3 = list.slice(0,3);
    podiumEl.innerHTML = top3.length === 3 ? `
      <div class="place silver">
        <div class="num">🥈</div>
        <div class="name">${top3[1].name.split(' ').slice(0,2).join(' ')}</div>
        <div class="score">${top3[1].score} ball</div>
      </div>
      <div class="place gold">
        <div class="num">🥇</div>
        <div class="name">${top3[0].name.split(' ').slice(0,2).join(' ')}</div>
        <div class="score">${top3[0].score} ball</div>
      </div>
      <div class="place bronze">
        <div class="num">🥉</div>
        <div class="name">${top3[2].name.split(' ').slice(0,2).join(' ')}</div>
        <div class="score">${top3[2].score} ball</div>
      </div>
    ` : '';
    tableBody.innerHTML = !list.length ? '<tr><td colspan="7">Hali reyting natijalari mavjud emas.</td></tr>' : list.map((s,i) => `
      <tr>
        <td><strong>#${i+1}</strong></td>
        <td>${s.name}</td>
        <td>${s.class}</td>
        <td>${s.gender === 'Erkak' ? '<span class="badge boy">O\'g\'il</span>' : '<span class="badge girl">Qiz</span>'}</td>
        <td>${s.score} ball</td>
        <td>${s.booksRead} kitob</td>
        <td>${s.onlineHours} soat</td>
      </tr>
    `).join('');
  }
  clsSelect.addEventListener('change', draw);
  draw();
}

function renderClassRanking() {
  const tbody = document.getElementById('classRankBody');
  if (!tbody) return;
  tbody.innerHTML = classRanking().map((c,i) => `
    <tr>
      <td><strong>—</strong></td>
      <td>${c.cls}</td>
      <td>${c.total}</td>
      <td>${c.boys}</td>
      <td>${c.girls}</td>
      <td>${c.avgScore} ball</td>
    </tr>
  `).join('');
}

function renderClasses(){
 const grid=document.getElementById('classGrid');if(!grid)return;grid.replaceChildren();
 for(const c of getClasses()){const st=classStats(c),card=document.createElement('div');card.className='class-card';const h=document.createElement('h3');h.textContent=c+' sinf';const info=document.createElement('div');info.className='meta';for(const line of ['👥 Jami: '+st.total+' o‘quvchi','📊 O‘rtacha ball: '+st.avgScore,'Sinf rahbari: '+(liveLeaders.get(c)||'Ma’lumot yuklanmagan')]){const p=document.createElement('p');p.textContent=line;info.append(p)}const a=document.createElement('a');a.href='sinf.html?cls='+encodeURIComponent(c);a.textContent='Sinfni ko‘rish →';card.append(h,info,a);grid.append(card)}
}

function renderOneClass(){
 const cls=new URLSearchParams(location.search).get('cls'),title=document.getElementById('classTitle'),list=document.getElementById('classStudents'),stats=document.getElementById('classStats');if(!title||!cls||!stats||!list)return;
 const s=classStats(cls);title.textContent=cls+' sinf · '+(liveLeaders.get(cls)||'Sinf rahbari');stats.replaceChildren();
 for(const [value,label] of [[s.total,'Jami o‘quvchi'],[s.avgScore,'O‘rtacha ball']]){const card=document.createElement('div');card.className='stat-box';const h=document.createElement('h2'),p=document.createElement('p');h.textContent=value;p.textContent=label;card.append(h,p);stats.append(card)}
 const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=8;td.textContent='Shaxsiy ro‘yxat himoyalangan. Ustoz yoki o‘quvchi kirish bo‘limidan foydalaning.';tr.append(td);list.replaceChildren(tr);
}

function renderTeachers(){
 const grid=document.getElementById('teacherGrid');if(!grid)return;grid.replaceChildren();
 const items=liveStaff||TEACHERS.map(t=>({full_name:t.name,subject:t.subject}));for(const t of items){const card=document.createElement('div');card.className='teacher-card';const avatar=document.createElement('div');avatar.className='avatar';avatar.textContent=t.full_name.charAt(0);const h=document.createElement('h3');h.textContent=t.full_name;const subject=document.createElement('div');subject.className='subject';subject.textContent=t.subject;card.append(avatar,h,subject);const leads=[...liveLeaders].filter(([c,name])=>name===t.full_name).map(([c])=>c);if(leads.length){const meta=document.createElement('p');meta.className='info';meta.textContent='Sinf rahbari: '+leads.join(', ');card.append(meta)}grid.append(card)}
}
async function refreshSchoolPublic(){
 if(!['stats','classGrid','classStats','teacherGrid'].some(id=>document.getElementById(id)))return;
 try{const {supabase}=await import(TATIL_PUBLIC_API);const [t,c,l]=await Promise.all([supabase.rpc('school_teachers_public'),supabase.rpc('school_class_points',{p_period:'all'}),supabase.rpc('school_class_leaders_public')]);if(!t.error)liveStaff=t.data;if(!c.error)liveClassRows=c.data;if(!l.error)liveLeaders=new Map(l.data.map(x=>[x.class_id,x.full_name]));renderStats();renderTeachers();renderClasses();renderOneClass();}catch{}
}

function renderKitobxonlik() {
  const tbody = document.getElementById('bookRankBody');
  if (!tbody) return;
  const arr = [...STUDENTS].filter(s=>s.booksRead>0).sort((a,b) => b.booksRead - a.booksRead).slice(0, 20);
  tbody.innerHTML = !arr.length ? '<tr><td colspan="5">Hozircha tasdiqlangan kitobxonlik natijalari mavjud emas.</td></tr>' : arr.map((s,i) => `
    <tr>
      <td><strong>#${i+1}</strong></td>
      <td>${s.name}</td>
      <td>${s.class}</td>
      <td>${s.booksRead} kitob</td>
      <td>${s.onlineHours} soat</td>
    </tr>
  `).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  renderStats();
  renderReyting();
  renderClassRanking();
  renderClasses();
  renderOneClass();
  renderTeachers();
  renderKitobxonlik();
  refreshSchoolPublic();
});
// ===== YANGI: VAZIFALAR =====
function renderTasks() {
  const list = document.getElementById('taskList');
  const clsSelect = document.getElementById('taskClass');
  if (!list) return;

  const classes = getClasses();
  if (clsSelect) {
    clsSelect.innerHTML = `<option value="">Barcha sinflar</option>` +
      classes.map(c => `<option value="${c}">${c}</option>`).join('');
  }

  function draw() {
    const cls = clsSelect ? clsSelect.value : '';
    let arr = [...TASKS];
    if (cls) arr = arr.filter(t => t.class === cls);
    arr.sort((a,b) => new Date(a.deadline) - new Date(b.deadline));
    list.innerHTML = arr.length ? arr.map(t => `
      <div class="task-card">
        <span class="subject">${t.subject}</span>
        <h3>${t.title}</h3>
        <div class="meta">🏫 ${t.class} sinf</div>
        <div class="desc">${t.desc}</div>
        <div class="deadline">⏰ Muddat: ${t.deadline}</div>
      </div>
    `).join('') : '<p style="color:#64748b">Bu sinf uchun vazifalar yo\'q.</p>';
  }
  if (clsSelect) clsSelect.addEventListener('change', draw);
  draw();
}

// ===== YANGI: E'LONLAR =====
function renderNews() {
  const list = document.getElementById('newsList');
  if (!list) return;
  const arr = [...NEWS].sort((a,b) => new Date(b.date) - new Date(a.date));
  list.innerHTML = arr.map(n => `
    <div class="news-card">
      <div class="date">📅 ${n.date}</div>
      <h3>${n.title}</h3>
      <p>${n.text}</p>
    </div>
  `).join('');
}

// ===== YANGI: PWA =====
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  const btn = document.getElementById('installBtn');
  if (btn) btn.classList.add('show');
});

document.addEventListener('click', (e) => {
  if (e.target.id === 'installBtn' && deferredPrompt) {
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then(() => { deferredPrompt = null; });
  }
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(new URL('../sw.js', document.querySelector('script[src$="js/app.js"]').src).href).catch(console.error);
  });
}

// Sahifa yuklanganda — avvalgi funksiyalarga qo'shib
document.addEventListener('DOMContentLoaded', () => {
  renderTasks();
  renderNews();
});
