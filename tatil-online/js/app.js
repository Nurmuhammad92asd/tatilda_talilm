const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[ch]));

const yearOf = student => {
  const year = Number(student.birthYear);
  return Number.isInteger(year) && year >= 1900 && year <= new Date().getFullYear() ? String(year) : "—";
};
const scoreOf = student => Math.max(0, Math.min(100, Number(student.score) || 0));
const booksOf = student => Math.max(0, Number(student.booksRead) || 0);
const hoursOf = student => Math.max(0, Number(student.onlineHours) || 0);

function getClasses() {
  return [...new Set(STUDENTS.map(s => String(s.class || "").trim().toUpperCase()).filter(Boolean))]
    .sort((a, b) => {
      const [an, al] = a.split("-"), [bn, bl] = b.split("-");
      return Number(an) - Number(bn) || al.localeCompare(bl);
    });
}

function classStats(cls) {
  const list = STUDENTS.filter(s => s.class === cls);
  const totalScore = list.reduce((sum, student) => sum + scoreOf(student), 0);
  return { total: list.length, avgScore: list.length ? Math.round(totalScore / list.length) : 0 };
}

function renderStats() {
  const el = document.getElementById("stats");
  if (!el) return;
  el.innerHTML =
    '<div class="stat-box"><h2>' + STUDENTS.length + '</h2><p>Jami o‘quvchi</p></div>' +
    '<div class="stat-box"><h2>' + getClasses().length + '</h2><p>Sinflar soni</p></div>' +
    '<div class="stat-box"><h2>' + TEACHERS.length + '</h2><p>O‘qituvchilar</p></div>';
}

function studentRanking(cls) {
  return STUDENTS.filter(s => !cls || s.class === cls)
    .slice()
    .sort((a, b) => scoreOf(b) - scoreOf(a) || a.name.localeCompare(b.name, "uz"));
}

function renderReyting() {
  const clsSelect = document.getElementById("reytingClass");
  const podiumEl = document.getElementById("podium");
  const tableBody = document.getElementById("reytingBody");
  if (!clsSelect || !podiumEl || !tableBody) return;

  clsSelect.innerHTML = '<option value="">Barcha sinflar</option>' +
    getClasses().map(c => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join("");

  function draw() {
    const list = studentRanking(clsSelect.value).slice(0, 10);
    const top3 = list.slice(0, 3);
    const hasScores = list.some(s => scoreOf(s) > 0);
    podiumEl.innerHTML = hasScores && top3.length === 3 ? (
      '<div class="place silver"><div class="num">🥈</div><div class="name">' + esc(top3[1].name) +
      '</div><div class="score">' + scoreOf(top3[1]) + ' ball</div></div>' +
      '<div class="place gold"><div class="num">🥇</div><div class="name">' + esc(top3[0].name) +
      '</div><div class="score">' + scoreOf(top3[0]) + ' ball</div></div>' +
      '<div class="place bronze"><div class="num">🥉</div><div class="name">' + esc(top3[2].name) +
      '</div><div class="score">' + scoreOf(top3[2]) + ' ball</div></div>'
    ) : '<p class="empty-state">Reyting natijalari hali kiritilmagan.</p>';

    tableBody.innerHTML = list.map((s, i) =>
      '<tr><td><strong>#' + (i + 1) + '</strong></td><td>' + esc(s.name) + '</td><td>' +
      esc(s.class) + '</td><td>' + yearOf(s) + '</td><td>' + scoreOf(s) + ' ball</td><td>' +
      booksOf(s) + ' kitob</td><td>' + hoursOf(s) + ' soat</td></tr>'
    ).join("") || '<tr><td colspan="7">O‘quvchilar topilmadi.</td></tr>';
  }
  clsSelect.addEventListener("change", draw);
  draw();
}

function renderClassRanking() {
  const tbody = document.getElementById("classRankBody");
  if (!tbody) return;
  const rows = getClasses().map(c => ({ cls: c, ...classStats(c) }))
    .sort((a, b) => b.avgScore - a.avgScore || a.cls.localeCompare(b.cls, "uz"));
  tbody.innerHTML = rows.map((c, i) =>
    '<tr><td><strong>#' + (i + 1) + '</strong></td><td>' + esc(c.cls) +
    '</td><td>' + c.total + '</td><td>' + c.avgScore + ' ball</td></tr>'
  ).join("") || '<tr><td colspan="4">Sinf ma’lumotlari mavjud emas.</td></tr>';
}

function renderClasses() {
  const grid = document.getElementById("classGrid");
  if (!grid) return;
  grid.innerHTML = getClasses().map(c => {
    const stats = classStats(c);
    return '<article class="class-card"><h3>' + esc(c) + ' sinf</h3><div class="meta">' +
      '👥 Jami: <strong>' + stats.total + '</strong> o‘quvchi<br>' +
      '📊 O‘rtacha ball: <strong>' + stats.avgScore + '</strong></div><div class="links">' +
      '<a href="sinf.html?cls=' + encodeURIComponent(c) + '">O‘quvchilar →</a></div></article>';
  }).join("") || '<p class="empty-state">Sinflar ro‘yxati mavjud emas.</p>';
}

function renderOneClass() {
  const params = new URLSearchParams(location.search);
  const cls = params.get("cls");
  const title = document.getElementById("classTitle");
  const list = document.getElementById("classStudents");
  const statsBox = document.getElementById("classStats");
  if (!title || !list) return;
  const students = STUDENTS.filter(s => s.class === cls)
    .slice().sort((a, b) => a.name.localeCompare(b.name, "uz"));
  const stats = classStats(cls);
  title.textContent = cls ? cls + " sinf o‘quvchilari" : "Sinf tanlanmagan";
  if (statsBox) {
    statsBox.innerHTML = '<div class="stat-box"><h2>' + stats.total + '</h2><p>Jami o‘quvchi</p></div>';
  }
  list.innerHTML = students.map((s, i) =>
    '<tr><td>' + (i + 1) + '</td><td>' + esc(s.name) + '</td><td>' +
    esc(s.class) + '</td><td>' + yearOf(s) + '</td></tr>'
  ).join("") || '<tr><td colspan="4">Bu sinf bo‘yicha o‘quvchilar topilmadi.</td></tr>';
}

function renderTeachers() {
  const grid = document.getElementById("teacherGrid");
  if (!grid) return;
  grid.innerHTML = TEACHERS.map(t =>
    '<article class="teacher-card"><div class="avatar">' + esc(String(t.name || "?").trim().charAt(0)) +
    '</div><h3>' + esc(t.name) + '</h3><div class="subject">' + esc(t.subject) +
    '</div><div class="info">' + esc(t.position || "Fan o‘qituvchisi") + '</div></article>'
  ).join("") || '<p class="empty-state">O‘qituvchilar ro‘yxati mavjud emas.</p>';
}

function renderKitobxonlik() {
  const tbody = document.getElementById("bookRankBody");
  if (!tbody) return;
  const rows = STUDENTS.slice().sort((a, b) =>
    booksOf(b) - booksOf(a) || a.name.localeCompare(b.name, "uz")
  ).slice(0, 20);
  tbody.innerHTML = rows.map((s, i) =>
    '<tr><td><strong>#' + (i + 1) + '</strong></td><td>' + esc(s.name) + '</td><td>' +
    esc(s.class) + '</td><td>' + yearOf(s) + '</td><td>' + booksOf(s) +
    ' kitob</td><td>' + hoursOf(s) + ' soat</td></tr>'
  ).join("") || '<tr><td colspan="6">Kitobxonlik ma’lumotlari mavjud emas.</td></tr>';
}

function renderTasks() {
  const list = document.getElementById("taskList");
  const clsSelect = document.getElementById("taskClass");
  if (!list) return;
  if (clsSelect) {
    const current = clsSelect.value;
    clsSelect.innerHTML = '<option value="">Barcha sinflar</option>' +
      getClasses().map(c => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join("");
    clsSelect.value = current;
  }
  const selected = clsSelect ? clsSelect.value : "";
  const rows = (Array.isArray(TASKS) ? TASKS : [])
    .filter(t => !selected || t.class === selected)
    .slice().sort((a, b) => String(a.deadline || "").localeCompare(String(b.deadline || "")));
  list.innerHTML = rows.length ? rows.map(t =>
    '<article class="task-card"><span class="subject">' + esc(t.subject) + '</span><h3>' +
    esc(t.title) + '</h3><div class="meta">🏫 ' + esc(t.class) + ' sinf</div><div class="desc">' +
    esc(t.desc) + '</div><div class="deadline">⏰ Muddat: ' + esc(t.deadline) + '</div></article>'
  ).join("") : '<p class="empty-state">Hozircha vazifalar joylanmagan.</p>';
  if (clsSelect && !clsSelect.dataset.bound) {
    clsSelect.addEventListener("change", renderTasks);
    clsSelect.dataset.bound = "1";
  }
}

function renderNews() {
  const list = document.getElementById("newsList");
  if (!list) return;
  const rows = (Array.isArray(NEWS) ? NEWS : [])
    .slice().sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  list.innerHTML = rows.length ? rows.map(n =>
    '<article class="news-card"><div class="date">📅 ' + esc(n.date) + '</div><h3>' +
    esc(n.title) + '</h3><p>' + esc(n.text) + '</p></article>'
  ).join("") : '<p class="empty-state">Hozircha e’lonlar joylanmagan.</p>';
}

function renderAll() {
  renderStats();
  renderReyting();
  renderClassRanking();
  renderClasses();
  renderOneClass();
  renderTeachers();
  renderKitobxonlik();
  renderTasks();
  renderNews();
}

function studentKey(student) {
  return String(student.name || "").trim().toLocaleLowerCase() + "|" +
    String(student.class || "").trim().toUpperCase();
}

async function syncSchoolData() {
  const defaultApi = "https://54-maktab-live-chess.nurmuhammadtalatbekov.workers.dev";
  const apiBase = (localStorage.getItem("tt_api_base") || defaultApi).replace(/\/+$/, "");
  try {
    const response = await fetch(apiBase + "/api/public/data", { headers: { "accept": "application/json" } });
    if (!response.ok) return;
    const remote = await response.json();
    if (!remote.initialized) return;

    const localStudents = STUDENTS.slice();
    const localByKey = new Map(localStudents.map(s => [studentKey(s), s]));
    const remoteStudents = Array.isArray(remote.students) ? remote.students.filter(s =>
      s && s.name && s.class && !/^o['‘]?quvchi\s+\d+$/i.test(String(s.name).trim())
    ) : [];
    const overlap = remoteStudents.filter(s => localByKey.has(studentKey(s))).length;
    const requiredOverlap = Math.max(5, Math.min(10, Math.ceil(Math.min(remoteStudents.length, localStudents.length) * 0.5)));

    // Eski serverdagi 273 ta namuna ism haqiqiy 231 nafar o‘quvchini almashtirib yubormasin.
    if (remoteStudents.length && overlap >= requiredOverlap) {
      const merged = remoteStudents.map((s, i) => {
        const local = localByKey.get(studentKey(s)) || {};
        const year = Number(s.birthYear || local.birthYear);
        return {
          id: Number(s.id) || local.id || (i + 1),
          name: String(s.name || local.name || "").trim(),
          class: String(s.class || local.class || "").trim().toUpperCase(),
          birthYear: Number.isInteger(year) && year >= 1900 && year <= new Date().getFullYear() ? year : null,
          score: Number.isFinite(Number(s.score)) ? Math.max(0, Math.min(100, Number(s.score))) : scoreOf(local),
          booksRead: Number.isFinite(Number(s.booksRead)) ? Math.max(0, Number(s.booksRead)) : booksOf(local),
          onlineHours: Number.isFinite(Number(s.onlineHours)) ? Math.max(0, Number(s.onlineHours)) : hoursOf(local)
        };
      }).filter(s => s.name && /^\d{1,2}-[A-Z]$/.test(s.class));
      if (merged.length) STUDENTS.splice(0, STUDENTS.length, ...merged);
    } else if (remoteStudents.length) {
      console.warn("Serverdagi ro‘yxat mahalliy haqiqiy ro‘yxat bilan mos kelmadi; mahalliy ro‘yxat saqlandi.");
    }

    if (Array.isArray(remote.teachers) && remote.teachers.length) {
      const genericTeacherRows = remote.teachers.filter(t => /^[A-Z]\.\s/.test(String(t.name || ""))).length;
      if (genericTeacherRows < remote.teachers.length / 2) {
        TEACHERS.splice(0, TEACHERS.length, ...remote.teachers.filter(t => t && t.name && t.subject));
      }
    }
    if (Array.isArray(remote.tasks)) TASKS.splice(0, TASKS.length, ...remote.tasks);
    if (Array.isArray(remote.news)) NEWS.splice(0, NEWS.length, ...remote.news);
    renderAll();
  } catch (error) {
    console.warn("Umumiy maktab ma’lumotlarini yuklash imkoni bo‘lmadi:", error);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderAll();
  syncSchoolData();
});

let deferredPrompt = null;
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  deferredPrompt = event;
  const button = document.getElementById("installBtn");
  if (button) button.classList.add("show");
});
document.addEventListener("click", event => {
  if (event.target && event.target.id === "installBtn" && deferredPrompt) {
    deferredPrompt.prompt();
    deferredPrompt.userChoice.finally(() => { deferredPrompt = null; });
  }
});
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(error => console.warn("Service Worker:", error));
  });
}
