# Ta’til Online · 54-maktab — V2 tayyorlov branchi

**DIQQAT: deploy qilishga ruxsat berilmagan.** Bu branch asosiy branch yoki eski saytni o‘zgartirmaydi. Git orqali avtomatik deploy o‘chirilgan.

## Tarkib
- `tatil-online-v2/`: Vite manba kodi, Supabase sxemasi, testlar va texnik yo‘riqnoma.
- `tatil-online/`: joriy Vercel static root uchun sinovdan o‘tgan tayyor frontend.

## O‘quv platformasi
1–11-sinfga mos 66 faoliyat, 165 test savoli; haqiqiy Supabase hisoblari va bir martalik taklif kodlari; fanlar bo‘yicha shaxsiy rivojlanish; sinf/maktab reytingi; yozma vazifalarni baholash; sinflar monitoringi; maktab e’lonlari; tashqi dars/video havolalari; mahalliy shaxmat.

## 2026-12-23: tekshirilgan holat

- Vercel production hozir `main` branchidan ishlaydi; V2 branch avtomatik deploy qilinmaydi. Ikkalasini bitta release deb qabul qilmang.
- Supabase: 14 sinf, 273 ta ro‘yxat yozuvi, 66 faoliyat, 165 test savoli va 1 profil mavjud. Ro‘yxat yozuvi faol login hisobi degani emas.
- `tatil-online-v2/index.html` va tayyor `tatil-online/index.html` maktab nomi hamda muallif yozuvini bir xil saqlashi kerak.
- Production almashtirishdan oldin ma’lumotlar maxfiyligi, autentifikatsiya va amaldagi funksiyalar mosligini tekshiring. Eski branch/tarixni avtomatik birlashtirmang.

## Ishga tushirishdan oldin
1. Supabase'da email tasdiqlash va SMTP sozlang, aniq ishlab chiqarish URLini ruxsat eting. Birinchi administratorni tasdiqlangan hisobi bilan yaratish: [yo‘riqnoma](tatil-online-v2/supabase/README.md).
2. Sinflar va original boshlang‘ich savollarni maktab mutaxassislari bilan ko‘rib chiqing.
3. Eski public Git tarixidagi shaxsga oid ma’lumotlarni himoyalash va tozalash masalasini hal qiling. Bu yangi daraxtda haqiqiy o‘quvchi ma’lumotlari hamda amaldagi test javoblari yo‘q; eski Git tarixi alohida tekshirilishi kerak.
4. Haqiqiy test email manzili orqali login va parol tiklashni to‘liq tekshiring.
5. **Faqat egasining alohida og‘zaki/yozma ruxsatidan keyin** qo‘lda deploy qiling. Avtomatik deployni qayta yoqmang.

Backend [Supabase](https://supabase.com/dashboard/project/fdrlnyszjbzyqrskiqbr) ichida. Hozirgi branchda server kalitlari, real shaxsiy ma’lumotlar va amaldagi test javoblari yo‘q. Frontendda faqat ommaviy publishable key mavjud. Batafsil [manba README](tatil-online-v2/README.md).
