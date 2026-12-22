function renderStats() {
  const el = document.getElementById('stats');
  if (!el) return;
  const classes = [...new Set(STUDENTS.map(s => s.class))].sort((a,b)=>{
    const [an,al]=a.split('-'), [bn,bl]=b.split('-');
    return an-bn || al.localeCompare(bl);
  });
  el.innerHTML = `
    <div class="stat-box"><h2>${STUDENTS.length}</h2><p>Jami o'quvchi</p></div>
    <div class="stat-box"><h2>${classes.length}</h2><p>Sinflar soni</p></div>
    <div class="stat-box"><h2>${TEACHERS.length}</h2><p>O'qituvchilar</p></div>
  `;
}

function getClasses() {
  return [...new Set(STUDENTS.map(s => s.class))].sort((a,b)=>{
    const [an,al]=a.split('-'), [bn,bl]=b.split('-');
    return an-bn || al.localeCompare(bl);
  });
}

function classStats(cls) {
  const list = STUDENTS.filter(s => s.class === cls);
  const avg = list.length ? Math.round(list.reduce((a,s)=>a+s.score,0)/list.length) : 0;
  return {
    total: list.length,
    avgScore: avg
  };
}

function classRanking() {
  const arr = getClasses().map(c => ({ cls: c, ...classStats(c) }));
  arr.sort((a,b) => b.avgScore - a.avgScore);
  return arr;
}

function studentRanking(cls) {
  let arr = [...STUDENTS];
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
    tableBody.innerHTML = list.map((s,i) => `
      <tr>
        <td><strong>#${i+1}</strong></td>
        <td>${s.name}</td>
        <td>${s.class}</td>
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
      <td><strong>#${i+1}</strong></td>
      <td>${c.cls}</td>
      <td>${c.total}</td>
      <td>${c.avgScore} ball</td>
    </tr>
  `).join('');
}

function renderClasses() {
  const grid = document.getElementById('classGrid');
  if (!grid) return;
  grid.innerHTML = getClasses().map(c => {
    const st = classStats(c);
    return `
      <div class="class-card">
        <h3>${c} sinf</h3>
        <div class="meta">
          👥 Jami: <strong>${st.total}</strong> o'quvchi<br>
          📊 O'rtacha ball: <strong>${st.avgScore}</strong>
        </div>
        <div class="links">
          <a href="sinf.html?cls=${c}">O'quvchilar →</a>
        </div>
      </div>
    `;
  }).join('');
}

function renderOneClass() {
  const params = new URLSearchParams(location.search);
  const cls = params.get('cls');
  const title = document.getElementById('classTitle');
  const list = document.getElementById('classStudents');
  const statsBox = document.getElementById('classStats');
  if (!title || !cls) return;
  const students = STUDENTS.filter(s => s.class === cls).sort((a,b) => a.name.localeCompare(b.name));
  const st = classStats(cls);
  title.textContent = `${cls} sinf o'quvchilari`;
  statsBox.innerHTML = `
    <div class="stat-box"><h2>${st.total}</h2><p>Jami o'quvchi</p></div>
    <div class="stat-box"><h2>${st.avgScore}</h2><p>O'rtacha ball</p></div>
  `;
  list.innerHTML = students.map((s,i) => `
    <tr>
      <td>${i+1}</td>
      <td>${s.name}</td>
      <td>${s.score} ball</td>
      <td>${s.booksRead}</td>
    </tr>
  `).join('');
}

function renderTeachers() {
  const grid = document.getElementById('teacherGrid');
  if (!grid) return;
  grid.innerHTML = TEACHERS.map(t => `
    <div class="teacher-card">
      <div class="avatar">${t.name.trim().charAt(0)}</div>
      <h3>${t.name}</h3>
      <div class="subject">${t.subject}</div>
      <div class="info">${t.position || 'Fan o‘qituvchisi'}</div>
    </div>
  `).join('');
}

function renderKitobxonlik() {
  const tbody = document.getElementById('bookRankBody');
  if (!tbody) return;
  const arr = [...STUDENTS].sort((a,b) => b.booksRead - a.booksRead).slice(0, 20);
  tbody.innerHTML = arr.map((s,i) => `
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
    navigator.serviceWorker.register('sw.js').catch(console.error);
  });
}

// Sahifa yuklanganda — avvalgi funksiyalarga qo'shib
document.addEventListener('DOMContentLoaded', () => {
  renderTasks();
  renderNews();
});


// Serverdagi umumiy ro‘yxatlarni yuklash: admin o‘zgartirishlari barcha qurilmalarda aks etadi.
async function syncSchoolData() {
  const apiBase = (localStorage.getItem('tt_api_base') || 'https://54-maktab-live-chess.nurmuhammadtalatbekov.workers.dev').replace(/\/+$/, '');
  try {
    const response = await fetch(apiBase + '/api/public/data');
    if (!response.ok) return;
    const remote = await response.json();
    if (!remote.initialized) return;
    // Serverdagi bo‘sh/yaroqsiz ro‘yxat mahalliy asosiy o‘quvchilar bazasini yashirib qo‘ymasligi kerak.
    if (Array.isArray(remote.students) && remote.students.length > 0) {
      STUDENTS.splice(0, STUDENTS.length, ...remote.students);
    } else if (STUDENTS.length === 0 && Array.isArray(remote.students)) {
      console.warn('Serverda o‘quvchilar ro‘yxati bo‘sh; mahalliy ro‘yxat saqlab qolindi.');
    }
    if (Array.isArray(remote.teachers) && remote.teachers.length > 0) {
      TEACHERS.splice(0, TEACHERS.length, ...remote.teachers);
    }
    renderStats(); renderReyting(); renderClassRanking(); renderClasses();
    renderOneClass(); renderTeachers(); renderKitobxonlik();
  } catch (error) {
    console.warn('Umumiy maktab ma’lumotlarini yuklash imkoni bo‘lmadi:', error);
  }
}
document.addEventListener('DOMContentLoaded', syncSchoolData);
