// Yangi o‘quvchini qo‘lda qo‘shish (ushbu brauzerda saqlanadi).
function addStudent(e) {
  e.preventDefault();
  const name = document.getElementById('studentName').value.trim().replace(/\s+/g, ' ');
  const cls = document.getElementById('studentClass').value.trim().toUpperCase();
  const gender = document.getElementById('studentGender').value;
  const region = document.getElementById('studentRegion').value.trim();
  const district = document.getElementById('studentDistrict').value.trim();
  const message = document.getElementById('studentFormMessage');
  if (!name || !/^\d{1,2}-[A-Z]$/.test(cls) || !gender) {
    message.textContent = 'F.I.Sh., sinf (masalan 5-A) va jinsni to‘g‘ri kiriting.';
    message.style.color = '#b91c1c';
    return;
  }
  const duplicate = STUDENTS.some(s => s.name.trim().toLocaleLowerCase() === name.toLocaleLowerCase() && s.class === cls);
  if (duplicate) {
    message.textContent = 'Bu o‘quvchi ushbu sinf ro‘yxatida bor.';
    message.style.color = '#b91c1c';
    return;
  }
  const student = { id: Date.now(), name, gender, class: cls, region, district, doc: '', score: 0, booksRead: 0, onlineHours: 0 };
  STUDENTS.push(student);
  try {
    const added = JSON.parse(localStorage.getItem('tt_added_students') || '[]');
    added.push(student);
    localStorage.setItem('tt_added_students', JSON.stringify(added));
    localStorage.setItem('tt_students', JSON.stringify(STUDENTS));
  } catch (error) {
    STUDENTS.pop();
    message.textContent = 'Brauzer xotirasiga saqlab bo‘lmadi. Xotira sozlamalarini tekshiring.';
    message.style.color = '#b91c1c';
    return;
  }
  e.target.reset();
  renderAdminStudents();
  message.textContent = name + ' ro‘yxatga qo‘shildi.';
  message.style.color = '#15803d';
}

// Login holati
let isLogged = localStorage.getItem('tt_admin') === '1';

function initAdmin() {
  const loginBox = document.getElementById('loginBox');
  const panel = document.getElementById('adminPanel');
  if (!loginBox) return;

  if (isLogged) {
    loginBox.style.display = 'none';
    panel.style.display = 'block';
    renderAdminClasses();
    renderAdminTasks();
    renderAdminNews();
    renderAdminStudents();
  } else {
    loginBox.style.display = 'block';
    panel.style.display = 'none';
  }

  document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const pass = document.getElementById('adminPass').value;
    if (pass === ADMIN_PASSWORD) {
      localStorage.setItem('tt_admin', '1');
      isLogged = true;
      location.reload();
    } else {
      document.getElementById('loginError').textContent = "Parol noto'g'ri!";
    }
  });
}

function logout() {
  localStorage.removeItem('tt_admin');
  isLogged = false;
  location.reload();
}

// Tablar
function initTabs() {
  document.querySelectorAll('.admin-tabs button').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.admin-tabs button').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.tab).classList.add('active');
    });
  });
}

// O'quvchi ballini tahrirlash
function renderAdminStudents() {
  const tbody = document.getElementById('adminStudents');
  const clsSelect = document.getElementById('adminClassFilter');
  if (!tbody) return;
  const classes = getClasses();
  clsSelect.innerHTML = `<option value="">Barcha sinflar</option>` +
    classes.map(c => `<option value="${c}">${c}</option>`).join('');

  function draw() {
    const cls = clsSelect.value;
    let arr = [...STUDENTS];
    if (cls) arr = arr.filter(s => s.class === cls);
    arr.sort((a,b) => a.name.localeCompare(b.name));
    tbody.innerHTML = arr.map(s => `
      <tr>
        <td>${s.name}</td>
        <td>${s.class}</td>
        <td><input type="number" min="0" max="100" value="${s.score}" data-id="${s.id}" class="score-input" style="width:70px;padding:6px;border:1px solid #cbd5e1;border-radius:6px"></td>
        <td><input type="number" min="0" max="100" value="${s.booksRead}" data-id="${s.id}" class="book-input" style="width:70px;padding:6px;border:1px solid #cbd5e1;border-radius:6px"></td>
        <td><input type="number" min="0" max="500" value="${s.onlineHours}" data-id="${s.id}" class="hour-input" style="width:70px;padding:6px;border:1px solid #cbd5e1;border-radius:6px"></td>
        <td><button onclick="saveStudent(${s.id})" style="padding:6px 12px;background:#16a34a;color:#fff;border:none;border-radius:6px;cursor:pointer;font-size:13px">Saqlash</button></td>
      </tr>
    `).join('');
  }
  clsSelect.addEventListener('change', draw);
  draw();
}

function saveStudent(id) {
  const s = STUDENTS.find(x => x.id === id);
  if (!s) return;
  s.score = +document.querySelector(`.score-input[data-id="${id}"]`).value;
  s.booksRead = +document.querySelector(`.book-input[data-id="${id}"]`).value;
  s.onlineHours = +document.querySelector(`.hour-input[data-id="${id}"]`).value;
  localStorage.setItem('tt_students', JSON.stringify(STUDENTS));
  alert(`${s.name} — saqlandi!`);
}

// Vazifa qo'shish
function renderAdminTasks() {
  const tbody = document.getElementById('adminTasks');
  const clsSelect = document.getElementById('taskClassSelect');
  if (!tbody) return;
  const classes = getClasses();
  clsSelect.innerHTML = classes.map(c => `<option value="${c}">${c}</option>`).join('');

  tbody.innerHTML = TASKS.map(t => `
    <tr>
      <td>${t.subject}</td>
      <td>${t.class}</td>
      <td>${t.title}</td>
      <td>${t.deadline}</td>
      <td><button onclick="deleteTask(${t.id})" class="danger" style="padding:6px 12px;background:#dc2626;color:#fff;border:none;border-radius:6px;cursor:pointer;font-size:13px">O'chirish</button></td>
    </tr>
  `).join('');
}

function addTask(e) {
  e.preventDefault();
  const subject = document.getElementById('taskSubject').value.trim();
  const cls = document.getElementById('taskClassSelect').value;
  const title = document.getElementById('taskTitle').value.trim();
  const desc = document.getElementById('taskDesc').value.trim();
  const deadline = document.getElementById('taskDeadline').value;
  if (!subject || !title) { alert("Fan va sarlavhani kiriting!"); return; }
  const id = Math.max(0, ...TASKS.map(t => t.id)) + 1;
  TASKS.push({ id, subject, class: cls, title, desc, deadline });
  saveTasks();
  renderAdminTasks();
  e.target.reset();
  alert("Vazifa qo'shildi!");
}

function deleteTask(id) {
  if (!confirm("O'chirishni tasdiqlaysizmi?")) return;
  TASKS = TASKS.filter(t => t.id !== id);
  saveTasks();
  renderAdminTasks();
}

// E'lon qo'shish
function renderAdminNews() {
  const tbody = document.getElementById('adminNews');
  if (!tbody) return;
  tbody.innerHTML = NEWS.map(n => `
    <tr>
      <td>${n.date}</td>
      <td>${n.title}</td>
      <td>${n.text.slice(0, 50)}...</td>
      <td><button onclick="deleteNews(${n.id})" class="danger" style="padding:6px 12px;background:#dc2626;color:#fff;border:none;border-radius:6px;cursor:pointer;font-size:13px">O'chirish</button></td>
    </tr>
  `).join('');
}

function addNews(e) {
  e.preventDefault();
  const date = document.getElementById('newsDate').value;
  const title = document.getElementById('newsTitle').value.trim();
  const text = document.getElementById('newsText').value.trim();
  if (!title || !text) { alert("Sarlavha va matnni kiriting!"); return; }
  const id = Math.max(0, ...NEWS.map(n => n.id)) + 1;
  NEWS.push({ id, date, title, text });
  saveNews();
  renderAdminNews();
  e.target.reset();
  alert("E'lon qo'shildi!");
}

function deleteNews(id) {
  if (!confirm("O'chirishni tasdiqlaysizmi?")) return;
  NEWS = NEWS.filter(n => n.id !== id);
  saveNews();
  renderAdminNews();
}

// ===== SAQLANGAN O'QUVCHILARNI QAYTA YUKLASH =====
(function loadSavedStudents() {
  const saved = JSON.parse(localStorage.getItem('tt_students') || 'null');
  if (saved) {
    saved.forEach(s => {
      const found = STUDENTS.find(x => x.id === s.id);
      if (found) { found.score = s.score; found.booksRead = s.booksRead; found.onlineHours = s.onlineHours; }
    });
  }
})();

document.addEventListener('DOMContentLoaded', () => {
  initAdmin();
  initTabs();
  const studentForm = document.getElementById('studentForm');
  if (studentForm) studentForm.addEventListener('submit', addStudent);
  const taskForm = document.getElementById('taskForm');
  if (taskForm) taskForm.addEventListener('submit', addTask);
  const newsForm = document.getElementById('newsForm');
  if (newsForm) newsForm.addEventListener('submit', addNews);
});
