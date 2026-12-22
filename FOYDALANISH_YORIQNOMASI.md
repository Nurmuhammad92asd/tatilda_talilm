# Ta’til Online V2 — 54-maktab uchun foydalanish yo‘riqnomasi

> Bu tayyorlov versiyasi. Vercel’ga joylash uchun maktab egasining alohida ruxsati shart.

## 1. Administrator hisobini tayyorlash

1. [Supabase loyihasi](https://supabase.com/dashboard/project/fdrlnyszjbzyqrskiqbr) ga loyiha egasi sifatida kiring.
2. [URL Configuration](https://supabase.com/dashboard/project/fdrlnyszjbzyqrskiqbr/auth/url-configuration) da kelajakdagi Site URL va ruxsat etilgan redirect URL sifatida `https://tatildatalilm.vercel.app/` ni belgilash kerak. Faqat tasdiqlangan lokal test manzillarini alohida qo‘shing.
3. [SMTP sozlamalari](https://supabase.com/dashboard/project/fdrlnyszjbzyqrskiqbr/auth/smtp) orqali maktab uchun ma’qullangan email yuborish xizmatini ulang. Supabase’ning odatiy email xizmati maktab miqyosida barcha foydalanuvchilarga xat yuborishga mo‘ljallanmagan. Pulli xizmatni ruxsatsiz faollashtirmang.
4. Yangi versiya tasdiqlangan lokal test yoki ruxsat berilgan sayt orqali ochilganda, egasi o‘z tasdiqlangan emaili va noyob paroli bilan ro‘yxatdan o‘tadi.
5. Emailini tasdiqlagach, loyiha egasi Supabase SQL Editor’da [birinchi administrator SQL yo‘riqnomasi](tatil-online-v2/supabase/README.md#first-administrator-owner-only-action) dagi amalni bajaradi. Email va ismni mustaqil tekshiring. Parol, SMTP siri yoki service-role kalitini hech kimga yubormang.
6. Saytni yangilang. Admin panelida **A’zolar**, **Taklif kodlari**, **Faoliyatlar**, **Natijalar** va **E’lonlar** chiqadi.

## 2. O‘quvchi va o‘qituvchini biriktirish

- Administrator **A’zolar** bo‘limida sinflarni tekshiradi yoki yetishmagan sinfni qo‘shadi.
- **Taklif kodlari** bo‘limida sinf va hisob turini tanlaydi. Ism-familiyalarni har birini yangi qatorda teradi (bir safar 1–30 ta). Natijadagi kodlarni faqat tegishli shaxsga alohida yuboradi.
- O‘quvchi emaili orqali ro‘yxatdan o‘tib emailini tasdiqlaydi, taklif kodini va aynan biriktirilgan ismni kiritadi. Sinf avtomatik aniqlanadi. Ochiq o‘quvchilar ro‘yxatidan boshqa bolaning ismini tanlash imkoniyati atay qo‘shilmagan.
- Kodlar bir martalik, 7 kunlik va maxfiy. Administrator yoki vakolatli ustoz ishlatilmagan kodni bekor qila oladi.
- O‘qituvchining asosiy sinfi taklif orqali tayinlanadi; admin qo‘shimcha sinflarga vakolat bera oladi. Hisobni to‘xtatish tarixiy natijalarni o‘chirmaydi.
- Haqiqiy o‘quvchilarning ismlari, emaili va natijalari maktab roziligi va tegishli maxfiylik tartibi asosida saqlanadi. Shaxsiy hujjatlar, JSHSHIR, tug‘ilgan sana singari ma’lumotlar bu jarayon uchun kerak emas.

## 3. Sinflarning o‘quv rejasi

Hozir yangi bazada 14 sinf-guruh yorlig‘i bor. 1–11 bosqichlarning har biriga oltitadan boshlang‘ich faoliyat tayyorlandi:

| Faoliyat | Turi |
| --- | --- |
| Matematika | Test |
| Ona tili va savodxonlik | Test |
| Tabiiy fanlar | Test |
| Raqamli savodxonlik | Test |
| Kitobxonlik | Mutolaa matni va test |
| Mustaqil ish | Yozma topshiriq |

Jami 66 faoliyat va 165 savol. Materiallar namuna sifatida yozilgan; rasmiy darslik/imtihon emas. Fan o‘qituvchilari sinf darajasi, terminlar, murakkablik va javoblarni tasdiqlashlari kerak. 10-sinf bosqichi uchun material ham bor, ammo amaldagi sinf-guruhlar ro‘yxatini administrator tekshirishi zarur.

## 4. Ustoz vazifa va kitobni qanday beradi?

**Yangi topshiriq** → faoliyat turi → fan → mavzu → sinf → muddat → savollar.

- Test: savol va variantlarni kiriting, to‘g‘ri javobni belgilang. Kalit serverda yopiq qoladi.
- Mutolaa: kitob nomi yoki original/ruxsatli matn, o‘qish ko‘rsatmasi, kerak bo‘lsa qonuniy HTTPS manba va matnga mos savollar.
- Mustaqil ish: vazifa sharti; o‘quvchi yozma javob yuboradi. Ustoz **Tekshirish** bo‘limidan 0–100 ball va izoh qo‘yadi.
- Oldin e’lon qilingan faoliyat xato bo‘lsa, **Batafsil** → **Arxivlash**. Tarixiy topshiriqlar o‘chirilmaydi, lekin reytingda hisoblanmaydi. Faollashtirish orqali qayta tiklash mumkin.
- **E’lonlar** bo‘limida sinf xabari va tashqi onlayn dars havolasini, vaqtini joylashtirish mumkin. Videokonferensiya sayt ichida uzatilmaydi; tasdiqlangan tashqi havola orqali ochiladi.

## 5. Reyting va monitoring

Faoliyat uchun 100 ballgacha beriladi. O‘quvchi sinfiga mos amaldagi faoliyatlar soniga nisbatan hisoblanadi. Masalan, 6 ta faoliyatdan uchta baho 100, 80, 60 bo‘lsa, jami 240 / 6 = 40%. Yuborilmagan yoki ustoz hali baholamagan ish vaqtincha 0 hisoblanadi.

- Sinf reytingi: faol o‘quvchilarning normalizatsiya qilingan natijalari o‘rtachasi. Katta sinf faqat o‘quvchilar soni sabab ustun bo‘lmaydi.
- Maktab reytingi: bir xil mezon bilan solishtirilgan shaxsiy natijalar va sinflar o‘rtachasi.
- Mutolaa kamida 60 ball olganda bajarilgan hisoblanadi.
- Bir xil natijalar — bir xil o‘rin. Taxallus bilan ko‘rinish faqat o‘quvchining opt-in sozlamasidan so‘ng.
- Administrator sinf kesimida topshirilgan, baholangan, kutilayotgan va umuman topshirilmagan ishlarni ko‘radi. CSV faylini faqat vakolatli shaxslar bilan xavfsiz ulashish kerak.
- O‘quvchi o‘z kabinetida fanlar bo‘yicha natija, haftalik faollik, shaxsiy yutuqlar va o‘z ballarini ko‘radi. Shaxmat natijasi o‘quv balliga ta’sir qilmaydi.

## 6. Ishga tushirishdan oldingi nazorat

- Sinflar ro‘yxati va savollar maktab tomonidan tasdiqlangan.
- Maktab uchun email, maxfiylik va hisoblar siyosati kelishilgan.
- Haqiqiy email tasdiqlash, login va parol tiklash maktab tasdiqlagan test manzilida sinalgan.
- Eski public Git tarixidagi o‘quvchilarga oid shaxsiy ma’lumotlarni himoyalash va zarur tozalash bo‘yicha egasi qaror qilgan.
- Lokal build, sun’iy ro‘yxatdan o‘tish, ma’lumotlar bazasi ruxsatlari va mobil testlar bajarilgan.
- Vercel avtomatik deploy o‘chirilgan holatda qoladi; egasi alohida ruxsat berganidan keyingina qo‘lda chiqariladi.

Hozirgi cheklovlar: haqiqiy ro‘yxat import qilinmagan; birinchi admin hali faollashtirilmagan; SMTP sozlanishi lozim; shaxmat mahalliy ikki kishilik rejimda.
