# 🏫 Tatil Online — 54-sonli Umumiy O'rta Ta'lim Maktabi

To'liq funksional onlayn ta'lim platformasi — tatil davrida.

## 📌 Bo'limlar

| Bo'lim | Tavsif |
|---|---|
| 🏠 **Bosh sahifa** | Statistika va tezkor havolalar |
| 🏫 **Sinflar** | Har bir sinf alohida (1-A … 11-A) |
| 👨‍🏫 **O'qituvchilar** | Fan o'qituvchilari |
| 🏆 **Reyting** | O'quvchi · sinf · maktab reytingi |
| 📚 **Kitobxonlik** | TOP-20 kitobxon |
| 📝 **Vazifalar** | Uy vazifalari (sinf bo'yicha filter) |
| 💬 **E'lonlar** | Maktab yangiliklari |
| 🔐 **Admin panel** | Ball, vazifa, e'lon boshqaruvi |
| 📱 **PWA** | Telefonga o'rnatiladi, offline ishlaydi |

## 🔐 Admin panel

Manzil: `admin.html`
Demo parol: **admin123**

Admin panelda:
- O'quvchilarning balli, kitob soni, onlayn soatini tahrirlash
- Yangi vazifa qo'shish / o'chirish
- Yangi e'lon qo'shish / o'chirish

Barcha o'zgarishlar `localStorage`da saqlanadi.

⚠️ **Diqqat!** `js/data.js` faylidagi `ADMIN_PASSWORD` ni haqiqiy parolga o'zgartiring.

## 📱 PWA (Progressive Web App)

Sayt telefonga o'rnatiladi:
- Chrome/Edge: "Ilovani o'rnatish" tugmasi paydo bo'ladi
- iOS Safari: **Share → Add to Home Screen**
- Offline rejimda ham ishlaydi (Service Worker cache)

## 🚀 GitHub Pages'ga joylash

```bash
cd tatil-online
git init
git add .
git commit -m "Tatil Online — to'liq versiya"
git branch -M main
git remote add origin https://github.com/USERNAME/tatil-online.git
git push -u origin main
