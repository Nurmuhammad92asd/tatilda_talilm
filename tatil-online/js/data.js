// 54-maktab o‘quvchilari: ommaviy ko‘rinadigan maydonlar F.I.Sh., sinf va tug‘ilgan yil.
// Pasport, PINFL, jins, hudud, tuman, hujjat raqami va aniq tug‘ilgan sana saqlanmaydi.
const STUDENTS = [
  { id: 1, name: "MAHAMMADALIYEV IMRONBEK MAHMUDJON O'G'LI", class: "1-D", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 2, name: "DADAXONOV NURMUHAMMAD JAVLONBEK O'G'LI", class: "1-A", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 3, name: "ORIFJONOV ZUBAYR ULUG'BEK O'G'LI", class: "1-D", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 4, name: "ABDULLAYEVA HADICHAOY SARDORBEK QIZI", class: "1-A", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 5, name: "AKMALOV MUHAMMADYUSUF ABDULAZIZ O'G'LI", class: "1-A", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 6, name: "KAMOLIDDINOVA ZEBINISO NURIDDIN QIZI", class: "1-A", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 7, name: "XABIBULLOYEVA RAHIMAXON BILOLXON QIZI", class: "1-D", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 8, name: "NE'MATJONOVA DURDONA NOZIMJON QIZI", class: "1-A", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 9, name: "YUSUFJONOV YOSINXON SHARIFJON O'G'LI", class: "1-D", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 10, name: "OLIXANOVA OMINAXON A'ZAMBOY QIZI", class: "1-A", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 11, name: "NASIMDJANOVA SA'DIYA SHAMSIDDIN QIZI", class: "1-D", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 12, name: "JAMOLIDDINOV IBROHIM SALOHIDDIN O'G'LI", class: "1-D", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 13, name: "XUSANOVA ZIYODA RAXMATILLO QIZI", class: "1-D", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 14, name: "XAMDAMOV BARKAMOLBEK BAXODIR O'G'LI", class: "1-D", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 15, name: "SIROJIDDINOVA GULBAHOR KAMOLIDDIN QIZI", class: "1-A", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 16, name: "SHUXRATBEKOVA BAHORA SARDORBEK QIZI", class: "1-A", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 17, name: "FAXRIDDINOV SHERMUHAMMAD AZIZBEK O'G'LI", class: "1-D", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 18, name: "ABDULLOYEV MUHAMMADSODIQ ABDUMALIK O'G'LI", class: "1-D", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 19, name: "MUMINJONOV IBROHIM YUSUBJON O'G'LI", class: "1-A", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 20, name: "MASHRABBOYEVA MOHINUR MAXMUDJON QIZI", class: "1-A", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 21, name: "NISHANBOYEV MUHAMMADSODIQ TO'LQIN O'G'LI", class: "1-D", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 22, name: "OLIMJONOV MUHAMMADYUSUF VOHIDJON O'G'LI", class: "1-A", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 23, name: "RAXIMDJANOV AZIZBEK BAXTIYOR O'G'LI", class: "1-D", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 24, name: "MUTALLIYEV MUHAMMADQODIR BAHTIYOR O'G'LI", class: "1-D", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 25, name: "ISMOILJONOV SAIDAKBAR RUSTAMJON O'G'LI", class: "1-A", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 26, name: "SHUKRULLOYEV OQILJON UMIDJON O'G'LI", class: "1-A", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 27, name: "MUXTORBOYEVA OLIMA ABDUMAJID QIZI", class: "1-A", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 28, name: "ALIMOV MUHAMMADSALOH AVAZBEK O'G'LI", class: "1-D", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 29, name: "XAMIDULLAYEVA SHUKRONA ALISHER QIZI", class: "1-A", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 30, name: "G'ULOMJONOVA ZILOLAXON ERKINJON QIZI", class: "1-D", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 31, name: "KAMALOV MUSTAFO RAVSHAN O'G'LI", class: "1-A", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 32, name: "SAYFULLAYEVA MUBIYNA MUZAFFAR QIZI", class: "1-A", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 33, name: "XUSANOVA SOJIDA SARDORBEK QIZI", class: "1-D", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 34, name: "MIRZATULLAYEV YAHYOBEK ODILBEK O'G'LI", class: "1-A", birthYear: 2019, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 35, name: "ALOYIDDINOV JAMOLIDDIN KAMOLIDDIN O'G'LI", class: "2-A", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 36, name: "ORIFJONOVA MURSHIDABONU ULUG'BEK QIZI", class: "2-A", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 37, name: "XUSANOVA ZAYNABXON RAXMATILLO QIZI", class: "2-D", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 38, name: "BEKMIRZAYEVA MUSLIMA ABDULAXATXON QIZI", class: "2-D", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 39, name: "YAXYOYEVA IYMONAXON ISLOMBEK QIZI", class: "2-A", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 40, name: "BOQIYEV ABUBAKIR RUSTAMJON O'G'LI", class: "2-A", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 41, name: "ABDUVOXIDOVA MOHINUR ABDUVOSIT QIZI", class: "2-D", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 42, name: "ABDULBOKIYEV QOBILXON ABDUQODIR O'G'LI", class: "2-A", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 43, name: "OLIMJONOV ABDULAZIZ OKIB O'G'LI", class: "2-A", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 44, name: "DADAXONOVA BAHRINISO SHAVKAT QIZI", class: "2-D", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 45, name: "YAKUBOV HASANBOY AZIM O'G'LI", class: "2-A", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 46, name: "TURABBAYEVA MUSHTARIYBONU G'ULOMJON QIZI", class: "2-A", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 47, name: "USMONOVA ZUHRAXON INOM QIZI", class: "2-A", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 48, name: "TURG'UNBOYEVA SARVINOZ ORIFJON QIZI", class: "2-A", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 49, name: "ABDUQAXXOROV MUHAMMADSODIQ AKRAM O'G'LI", class: "2-A", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 50, name: "YAKUBOV HUSANBOY AZIM O'G'LI", class: "2-A", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 51, name: "ABDUXAKIMOVA AZIZAXON ABDUBOQI QIZI", class: "2-D", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 52, name: "JAMOLIDDINOV AZIZBEK XUSNIDDIN O'G'LI", class: "2-D", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 53, name: "MUXAMADZOKIROV BILOLXON MURODJON O'G'LI", class: "2-D", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 54, name: "USMONOV HASANBOY INOM O'G'LI", class: "2-A", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 55, name: "MAXMUDJONOVA IYMONA OYBEK QIZI", class: "2-A", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 56, name: "ISAKBAYEVA HILOLA KAMOL QIZI", class: "2-A", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 57, name: "NISHONBOYEVA MADINA EXSONBOY QIZI", class: "2-D", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 58, name: "KARIMJANOVA MUATTAR ADXAM QIZI", class: "2-A", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 59, name: "RAVSHANOV MUSTAFO MUZAFFAR O'G'LI", class: "2-D", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 60, name: "MAXAMMADOV ASADBEK MANSURJON O'G'LI", class: "2-A", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 61, name: "SHUKRULLOYEV FOZILJON UMIDJON O'G'LI", class: "2-D", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 62, name: "PAZILJANOVA AZIZA MIRSULTAN QIZI", class: "2-D", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 63, name: "XABIBULLAYEV IBROHIMJON BAXODIR O'G'LI", class: "2-D", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 64, name: "MUSOXONOVA MUSLIMAXON YAXYOXON QIZI", class: "2-D", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 65, name: "AXMADJONOV MUSTAFO MUZAFFAR O'G'LI", class: "2-D", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 66, name: "IBRAGIMOV ODILJON OLIMJON O'G'LI", class: "2-A", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 67, name: "UMARALIYEV MUHAMMADYUSUF ISMOIL O'G'LI", class: "2-D", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 68, name: "AXMADJONOVA MUXTARAM A'ZAMJON QIZI", class: "2-D", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 69, name: "BAXTIYOROV AHMADJON ABDULAZIZ O'G'LI", class: "2-D", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 70, name: "XABIBULLAYEV SAIDAKBAR XAMIDXON O'G'LI", class: "2-D", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 71, name: "NOSIRBAYEV MUBASHSHIR BAXTIYOR O'G'LI", class: "2-D", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 72, name: "NEMATJONOVA ROBIYAXON BAXROMJON QIZI", class: "2-D", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 73, name: "MAXAMMADINOV JAVOHIR MAQSUDJON O'G'LI", class: "2-A", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 74, name: "MUSOXANOV FOZILJON DOVUD O'G'LI", class: "2-D", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 75, name: "SOBIRJONOVA ROBIYAXON TURSUNBOY QIZI", class: "2-D", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 76, name: "ASLONOVA OSIYOXON ZARIBJON QIZI", class: "2-D", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 77, name: "ABDUXAKIMOVA MAHFUZAXON ABDUXALIM QIZI", class: "2-D", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 78, name: "SIROJITDINOV JAHONGIR JAMOLIDDIN O'G'LI", class: "2-A", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 79, name: "ABDILLOYEV ABDUMUTALLIB AZIMJON O'G'LI", class: "2-D", birthYear: 2018, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 80, name: "ZOKIROV BEHRUZ DILSHOD O'G'LI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 81, name: "AKBARALIYEVA MUHAYYO XASANBOY QIZI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 82, name: "JAMOLIDDINOV ZAKRIYO SALOXIDDIN O'G'LI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 83, name: "ISMOILJONOV ODILBEK OBIDJON O'G'LI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 84, name: "KAMOLIDDINOV MUHAMMADJON SHOKIRJON O'G'LI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 85, name: "NEMATJONOV AKRAMJON BAXTIYOR O'G'LI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 86, name: "NISHANBOYEVA OYDINXON TO'LQIN QIZI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 87, name: "MUXTORBOYYEV BILOLXON ABDUMAJID O'G'LI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 88, name: "MUTALLIYEV MAHMUDJON BAHTIYOR O'G'LI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 89, name: "ABDUSAMATOVA IMONABEGIM LATIFJON QIZI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 90, name: "KAMALOVA IMONA RAVSHAN QIZI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 91, name: "ABDUXAMIDOV RAHMATULLO XABIBULLO O'G'LI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 92, name: "ABDUKAYUMOVA ROBIYAXON ODILJON QIZI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 93, name: "BAHODIROV FAYZULLO BAHROMJON O'G'LI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 94, name: "KARIMJANOVA MAHLIYO ADXAM QIZI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 95, name: "UBAYDULLAYEV ZUHRIDDIN SAYDULLO O'G'LI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 96, name: "MUXRIDDINOV VALIXON ULUG'BEK O'G'LI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 97, name: "NABIYEV ISLOMJON DILSHODBEK O'G'LI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 98, name: "TURABBOYEVA IBODATXON ILXOM QIZI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 99, name: "ILXOMOVA MUNISAXON MUBOSHSHERMIRZO QIZI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 100, name: "MAMATXANOV DIYORBEK DILMUROD O'G'LI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 101, name: "OLIMJONOV MIRZOHID ADHAMJON O'G'LI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 102, name: "SHUXRATBEKOV TEMURBEK SARDORBEK O'G'LI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 103, name: "ABDUQOXXOROVA MAVLUDAXON AKMALJON QIZI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 104, name: "MUTALLIYEV MUHAMMADALI IBROXIM O'G'LI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 105, name: "AXMADJONOVA ANORXON FARXOD QIZI", class: "3-A", birthYear: 2017, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 106, name: "QAZAQOV ELYORBEK RAVSHAN O'G'LI", class: "4-A", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 107, name: "ABDULAHADOV NURIDDIN ABDULLO O'G'LI", class: "4-D", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 108, name: "AKMALOVA E'ZOZA ABDULAZIZ QIZI", class: "4-D", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 109, name: "BOQIYEVA MUSLIMA RUSTAMJON QIZI", class: "4-D", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 110, name: "DADAXONOV ABDULLO JAVLONBEK O'G'LI", class: "4-D", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 111, name: "KAMBARALIYEV ISOXON KODIR O'G'LI", class: "4-D", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 112, name: "RUSTAMOVA SOLIHA SARDORBEK QIZI", class: "4-D", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 113, name: "NASRULLAYEVA TURSUNXON ABDULLA QIZI", class: "4-D", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 114, name: "ASLONOV MUHAMMADJON ZARIBJON O'G'LI", class: "4-A", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 115, name: "MO'YDINXONOV JOBIRXON MUXIDDINXON O'G'LI", class: "4-A", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 116, name: "G'ULOMJONOV ELYORBEK ERKINJON O'G'LI", class: "4-A", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 117, name: "KORIYEVA YASINA DONIYOROVNA", class: "4-D", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 118, name: "KORIYEVA AYSHA DONIYOROVNA", class: "4-D", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 119, name: "ALOYITDINOVA RUXSHONA FAXRIDDIN QIZI", class: "4-A", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 120, name: "SHUXRATBEKOV BOTIRJON SARDORBEK O'G'LI", class: "4-D", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 121, name: "AKBARJONOVA ROKAXON ALISHER QIZI", class: "4-A", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 122, name: "ABDUKARIMOVA FOTIMA ALISHER QIZI", class: "4-A", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 123, name: "TURGUNMIRZAYEV ULUG'BEK ISMOILJON O'G'LI", class: "4-D", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 124, name: "ABDUKARIMOVA ZUHRA ALISHER QIZI", class: "4-A", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 125, name: "ABDUXAKIMOV BOTIRJON ABDUBOQI O'G'LI", class: "4-D", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 126, name: "QUTBIDDINOV SHERZODBEK SHAVKATALI O'G'LI", class: "4-D", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 127, name: "XASANBOYEVA MUBIYNAXON ILXOMJON QIZI", class: "4-A", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 128, name: "ABDUBANNOYEVA IRODA QAXRAMON QIZI", class: "4-A", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 129, name: "ABDULXODIYEV FARHODJON BUNYOD O'G'LI", class: "4-A", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 130, name: "XABIBULLOYEVA RAYYONA BILOLXON QIZI", class: "4-D", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 131, name: "AKBAROV AKBARJON JAXONGIR O'G'LI", class: "4-D", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 132, name: "PAZILJANOV TEMUR MIRSULTAN O'G'LI", class: "4-D", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 133, name: "RAVSHANOV MUHRIDDIN MUZAFFAR O'G'LI", class: "4-A", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 134, name: "MAXKAMOV MUSAVVIR ABDULBOSIT O'G'LI", class: "4-A", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 135, name: "RAXMATILLAYEV AZIZBEK RUSTAMJON O'G'LI", class: "4-A", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 136, name: "ERGASHEV SAIDBEK MIRZOXID O'G'LI", class: "4-A", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 137, name: "AXMADJONOVA MAHBUBA A'ZAMJON QIZI", class: "4-A", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 138, name: "AXMADJONOV MUHAMMADYUSUF MUZAFFAR O'G'LI", class: "4-D", birthYear: 2016, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 139, name: "ISOKJANOV MUBOSHIR AKRAM O'G'LI", class: "5-A", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 140, name: "AXMADJONOVA MARHABO FARXOD QIZI", class: "5-D", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 141, name: "USMANOVA BIBISUMAYYAXON INOM QIZI", class: "5-A", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 142, name: "BEKMIRZAYEV BEKZODJON ABDULAXATXON O'G'LI", class: "5-A", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 143, name: "UBAYDULLAYEVA SHOXISTAXON SAYDULLO QIZI", class: "5-A", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 144, name: "XABIBULLAYEVA DILAFRUZ FAXRITDIN QIZI", class: "5-A", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 145, name: "OLIMJONOV ABDULAHAD OKIB O'G'LI", class: "5-A", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 146, name: "XABIBULLAYEV SAIDUMAR XAMIDXON O'G'LI", class: "5-D", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 147, name: "ABDULBOQIYEVA MUSLIMA ABDUQODIR QIZI", class: "5-D", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 148, name: "TURABBOYEVA OYSHAXON ILXOM QIZI", class: "5-A", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 149, name: "DURUSBEKOVA SABINA ALIMARDON QIZI", class: "5-A", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 150, name: "ALIMOVA NAZOKAT AVAZBEK QIZI", class: "5-A", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 151, name: "ABDULBORIYEV BOBURJON ABDULXAPIZ O'G'LI", class: "5-A", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 152, name: "UMARALIYEVA MAFTUNA G'ULOMJON QIZI", class: "5-A", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 153, name: "BAXTIYOROVA SAIDAXON ABDULAZIZ QIZI", class: "5-D", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 154, name: "MUXITDINOV BOBURMIRZO OZODBEK O'G'LI", class: "5-D", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 155, name: "MASHRABBOYEVA MUSLIMA ANVARJON QIZI", class: "5-A", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 156, name: "SIROJIDDINOVA ROBIYAXON KAMOLIDDIN QIZI", class: "5-A", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 157, name: "QODIRJONOVA NASIBAXON QOSIMJON QIZI", class: "5-D", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 158, name: "XASHIMDJANOV ABDULQODIR JAMOLIDDIN O'G'LI", class: "5-D", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 159, name: "NEMATJONOVA XALIMAXON SOBIT QIZI", class: "5-D", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 160, name: "ABDUKAXAROVA ROBIYA TOXIR QIZI", class: "5-A", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 161, name: "UMARALIYEV MUHAMMADALI ISMOIL O'G'LI", class: "5-A", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 162, name: "AZIZOV MUHAMMADSODIQ ISMOIL O'G'LI", class: "5-D", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 163, name: "ABDULBORIYEVA HILOLAXON ABDULAZIZ QIZI", class: "5-D", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 164, name: "ABDULBOQIYEVA SAIDAXON O'KTAMJON QIZI", class: "5-D", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 165, name: "MUSOXANOVA MAHLIYO BAXTIYOR QIZI", class: "5-A", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 166, name: "ABDULXODIYEVA MUNIRAXON JAHONGIR QIZI", class: "5-D", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 167, name: "MASHRABBOYEV ABDUMALIK MAXMUDJON O'G'LI", class: "5-A", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 168, name: "DADAXONOV ILHOMJON SHAVKAT O'G'LI", class: "5-D", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 169, name: "MAXAMMADINOV ABDULLOH MAQSUDJON O'G'LI", class: "5-A", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 170, name: "JAMOLIDDINOV OTABEK XUSNIDDIN O'G'LI", class: "5-A", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 171, name: "SOLIJONOV XUSHNUDBEK G'OFURJON O'G'LI", class: "5-D", birthYear: 2015, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 172, name: "ISAKBAYEVA ZILOLA KAMOL QIZI", class: "6-A", birthYear: 2014, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 173, name: "TULKUNOVA ROZIYA KOBIL QIZI", class: "6-A", birthYear: 2014, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 174, name: "ABDULLAYEV HUSNIDDIN ISMOIL O'G'LI", class: "6-A", birthYear: 2014, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 175, name: "TURAYEV ANASXON GULOM O'G'LI", class: "6-A", birthYear: 2014, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 176, name: "ABDUXAKIMOVA NAIMA ABDUBOQI QIZI", class: "6-A", birthYear: 2014, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 177, name: "ORIPOV SHOXJAXON YODGOR O'G'LI", class: "6-A", birthYear: 2013, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 178, name: "OLIXANOVA FOTIMA A'ZAMBOY QIZI", class: "6-A", birthYear: 2014, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 179, name: "XUSANOVA OMINA RAXMATILLO QIZI", class: "6-A", birthYear: 2014, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 180, name: "ABDUVALIYEV DILSHODBEK ABDUNABI O'G'LI", class: "6-A", birthYear: 2014, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 181, name: "ABDUXALILOVA FOTIMAXON AZIMJON QIZI", class: "6-A", birthYear: 2014, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 182, name: "NORBUTAYEV ASADBEK DOSTONBEK O'G'LI", class: "6-A", birthYear: 2014, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 183, name: "XABIBULLAYEVA MUXLISAXON MUBOSHSHERMIRZO QIZI", class: "6-A", birthYear: 2014, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 184, name: "RAXIMDJANOVA DILRABO BAXTIYOR QIZI", class: "6-A", birthYear: 2014, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 185, name: "MAXMUDJONOVA MUHLISAXON OYBEK QIZI", class: "6-A", birthYear: 2014, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 186, name: "MUXIDDINOVA SHOHISTAXON SHERXON QIZI", class: "6-A", birthYear: 2014, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 187, name: "YAKUBOVA OYDINAXON AZIM QIZI", class: "6-A", birthYear: 2014, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 188, name: "ABDULBOKIYEVA ROBIYA SOXIB QIZI", class: "6-A", birthYear: 2014, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 189, name: "ABDUQAXXOROV ADXAMJON AKRAM O'G'LI", class: "6-A", birthYear: 2014, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 190, name: "MAMATXANOVA NAIMAXON DILMUROD QIZI", class: "6-A", birthYear: 2014, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 191, name: "FATXITDINOV ABDUSALOM MAXMUD O'G'LI", class: "6-A", birthYear: 2014, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 192, name: "AZIMJANOVA MA'SUMA SHOKIR QIZI", class: "6-A", birthYear: 2014, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 193, name: "NURIDDINOVA SOLIHA FAYZULLO QIZI", class: "7-A", birthYear: 2013, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 194, name: "ХАШИМДЖАНОВА МУХЛИСАБОНУ ЖАМОЛИДДИН ҚИЗИ", class: "9-A", birthYear: 2011, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 195, name: "ХОШИМДЖАНОВ ҲОЖИАКБАРЖОН ЖАМОЛИДДИН ЎҒЛИ", class: "8-A", birthYear: 2012, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 196, name: "АКБАРАЛИЕВ АКБАРАЛИ АКРАМЖОН ЎҒЛИ", class: "7-A", birthYear: 2011, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 197, name: "АБДУХАКИМОВА МУШАРРАФХОН АБДУХАЛИМ ҚИЗИ", class: "8-A", birthYear: 2012, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 198, name: "УРАИМЖОНОВА ДИЛАФРУЗ УМАРЖОН ҚИЗИ", class: "11-A", birthYear: 2009, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 199, name: "ИКРОМОВА ДИЛШОДА БАХОДИР ҚИЗИ", class: "9-A", birthYear: 2011, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 200, name: "ЮСУФЖОНОВ МУХАММАД ШАРИФЖОН ЎҒЛИ", class: "7-A", birthYear: 2013, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 201, name: "КАРИМОВА МУНИСА ОДИЛЖОН ҚИЗИ", class: "11-A", birthYear: 2009, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 202, name: "SHAROBIDINOV SHOHRUHBEK SHUXRATJON O'G'LI", class: "7-A", birthYear: 2013, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 203, name: "МАНСУРОВ МУБОШШЕР МАНСУР ЎҒЛИ", class: "8-A", birthYear: 2013, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 204, name: "РУСТАМОВ АЗИЗБЕК АКМАЛ ЎҒЛИ", class: "11-A", birthYear: 2010, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 205, name: "TURABBOYEVA RUXSHONA ILXOM QIZI", class: "7-A", birthYear: 2013, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 206, name: "КАМАЛОВА ЭЪЗОЗА РАВШАН ҚИЗИ", class: "9-A", birthYear: 2012, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 207, name: "МАМАДЖОНОВ ШАВКАТЖОН ШУХРАТЖОН ЎҒЛИ", class: "8-A", birthYear: 2013, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 208, name: "KAMALOV AZIZBEK RAVSHAN O'G'LI", class: "7-A", birthYear: 2014, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 209, name: "ИСАКБАЕВА УМИДАХОН КАМОЛ ҚИЗИ", class: "9-A", birthYear: 2011, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 210, name: "INAMOVA MADINABONU SHERZOD QIZI", class: "7-A", birthYear: 2013, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 211, name: "XAKIMJONOV ABRORBEK MURODJON O'G'LI", class: "7-A", birthYear: 2013, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 212, name: "ХОШИМОВ АКБАРАЛИ ХАКИМ ЎҒЛИ", class: "9-A", birthYear: 2011, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 213, name: "ДЖУРАХАНОВ МУХАММАДСУХРОБ АДХАМ ЎҒЛИ", class: "7-A", birthYear: 2013, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 214, name: "НУРИДДИНОВА КУМУШ ФАЙЗУЛЛО ҚИЗИ", class: "9-A", birthYear: 2011, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 215, name: "NE'MATJONOVA OYDINXON XIKMATULLA QIZI", class: "7-A", birthYear: 2013, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 216, name: "ISAKJANOVA SHAHRABONU AKRAM QIZI", class: "7-A", birthYear: 2013, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 217, name: "УСМАНОВ МУҲАММАДКАБИРУЛЛОҲ ИНОМ ЎҒЛИ", class: "7-A", birthYear: 2013, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 218, name: "БАБАЕВ ФИРДАВС ТОХИР ЎҒЛИ", class: "8-A", birthYear: 2012, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 219, name: "ОЛИХАНОВ АСАТУЛЛА АЪЗАМБОЙ ЎҒЛИ", class: "9-A", birthYear: 2011, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 220, name: "ХАБИБУЛЛАЕВ АБУБАКР БАХОДИР ЎҒЛИ", class: "9-A", birthYear: 2011, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 221, name: "АБДУСАТТАРОВ АБДУЛБОРИ БАХТИЁР ЎҒЛИ", class: "8-A", birthYear: 2012, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 222, name: "МУМИНЖОНОВА МУСЛИМА ЮСУБЖОН ҚИЗИ", class: "7-A", birthYear: 2013, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 223, name: "ALIMOV ASADBEK AVAZBEK O'G'LI", class: "7-A", birthYear: 2013, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 224, name: "МУСОХАНОВ ИСЛОМЖОН БАХТИЁРОВИЧ", class: "9-A", birthYear: 2012, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 225, name: "АЛОЙИДДИНОВА ЗУХРА КАМОЛИДДИН ҚИЗИ", class: "11-A", birthYear: 2009, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 226, name: "АЛОЙИДДИНОВА ФОТИМА КАМОЛИДДИН ҚИЗИ", class: "11-A", birthYear: 2009, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 227, name: "ABDUVALIYEVA RUHSHONA KODIR QIZI", class: "8-A", birthYear: 2013, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 228, name: "МУСОХОНОВА МАДИНАБОНУ ДОВУД ҚИЗИ", class: "9-A", birthYear: 2011, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 229, name: "ДУРУСБЕКОВА ФАРАНГИЗ АЛИМАРДОН ҚИЗИ", class: "9-A", birthYear: 2011, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 230, name: "ИБРАГИМОВА ОДИНА ОЛИМЖОН ҚИЗИ", class: "9-A", birthYear: 2011, score: 0, booksRead: 0, onlineHours: 0 },
  { id: 231, name: "УРАИМЖОНОВА ДИЛРАБО УМАРЖОН ҚИЗИ", class: "9-A", birthYear: 2012, score: 0, booksRead: 0, onlineHours: 0 }
];

const TEACHERS = [
  {
    "name": "SOBIROVA DILOROM ULUG‘BEK QIZI",
    "subject": "Kimyo",
    "position": "Yuqori sinf o‘qituvchisi"
  },
  {
    "name": "TO‘RABOYEV QAXRAMON TOXIRJONOVICH",
    "subject": "Chaqiruvga qadar boshlangʼich tayyorgarlik",
    "position": "Yuqori sinf o‘qituvchisi"
  },
  {
    "name": "NURMATOVA DURDONA QODIR QIZI",
    "subject": "Boshlang'ich ta'lim",
    "position": "Boshlang‘ich sinf o‘qituvchisi"
  },
  {
    "name": "SOBIRJONOVA ZEBOXON KOMILJON QIZI",
    "subject": "Ingliz tili",
    "position": "Yuqori sinf o‘qituvchisi"
  },
  {
    "name": "ERKINJONOVA DILOBARXON IBROXIMJON QIZI",
    "subject": "Davlat va huquq asoslari",
    "position": "Yuqori sinf o‘qituvchisi"
  },
  {
    "name": "ABDUG‘AFFOROVA NILUFARXON A’ZAMJON QIZI",
    "subject": "Kimyo",
    "position": "Yuqori sinf o‘qituvchisi"
  },
  {
    "name": "XOLMIRZAYEVA XOLIDA XOLBOY QIZI",
    "subject": "Musiqa madaniyati",
    "position": "Boshlang‘ich sinf o‘qituvchisi"
  },
  {
    "name": "TURG‘UNPO‘LATOVA DILDORA SOLIJON QIZI",
    "subject": "Boshlang'ich ta'lim",
    "position": "Yuqori sinf o‘qituvchisi"
  },
  {
    "name": "ABDURAXMONOVA DILFUZA SHARIFJON QIZI",
    "subject": "Matematika",
    "position": "Yuqori sinf o‘qituvchisi"
  },
  {
    "name": "ASLONOVA MAXLIYOXON SHAVKATJON QIZI",
    "subject": "Ona tili va adabiyot (O‘zb)",
    "position": "Yuqori sinf o‘qituvchisi"
  },
  {
    "name": "VOXIDOVA MATLUBA MARIBBEKOVNA",
    "subject": "Ingliz tili",
    "position": "Yuqori sinf o‘qituvchisi"
  },
  {
    "name": "ERKINJONOVA NILUFAR ANVARJON QIZI",
    "subject": "Rus tili",
    "position": "Yuqori sinf o‘qituvchisi"
  },
  {
    "name": "IMOMALIYEV NURIDDIN UMMATALI O‘G‘LI",
    "subject": "Ingliz tili",
    "position": "Yuqori sinf o‘qituvchisi"
  },
  {
    "name": "OLIMOV RASULJON KUCHKAROVICH",
    "subject": "Jismoniy tarbiya",
    "position": "Yuqori sinf o‘qituvchisi"
  },
  {
    "name": "RAUFJONOVA NOZIMA MAMAZOXIT QIZI",
    "subject": "Matematika",
    "position": "Yuqori sinf o‘qituvchisi"
  },
  {
    "name": "ERGASHEVA IQLIMAXON NIMATJON QIZI",
    "subject": "Rus tili",
    "position": "Yuqori sinf o‘qituvchisi"
  },
  {
    "name": "IBRAGIMOV OYBEK ISROILOVICH",
    "subject": "Kasbiy ta'lim",
    "position": "Yuqori sinf o‘qituvchisi"
  },
  {
    "name": "ISROILOVA SABOHAT OYBEK QIZI",
    "subject": "Rus tili",
    "position": "Yuqori sinf o‘qituvchisi"
  },
  {
    "name": "ABDULXAPIZOVA MOXLAROYIM BEKMUROD QIZI",
    "subject": "Ingliz tili",
    "position": "Yuqori sinf o‘qituvchisi"
  },
  {
    "name": "TALATBEKOV NURMUXAMMADBEK TOLIBBEK O‘G‘LI",
    "subject": "Ingliz tili",
    "position": "Yuqori sinf o‘qituvchisi"
  },
  {
    "name": "NASRIDDINOV NODIRJON RUXIDDINOVICH",
    "subject": "Ona tili va adabiyot (O‘zb)",
    "position": "Boshlang‘ich sinf o‘qituvchisi"
  },
  {
    "name": "SOBIROVA DILDORA ABDILXAYEVNA",
    "subject": "Tarix",
    "position": "Yuqori sinf o‘qituvchisi"
  },
  {
    "name": "AXMADJONOVA ZEBINISO MA’RUFJON QIZI",
    "subject": "Ona tili va adabiyot (O‘zb)",
    "position": "Yuqori sinf o‘qituvchisi"
  },
  {
    "name": "JO‘RAYEV SHERZOD RAXIMJONOVICH",
    "subject": "Jismoniy tarbiya",
    "position": "Yuqori sinf o‘qituvchisi"
  },
  {
    "name": "BURXONOVA FERUZAXON SIROJIDDINOVNA",
    "subject": "Biologiya",
    "position": "Yuqori sinf o‘qituvchisi"
  },
  {
    "name": "SHOKIROVA MUNOJAT XASANBAYEVNA",
    "subject": "Adabiyot",
    "position": "Boshlang‘ich sinf o‘qituvchisi"
  },
  {
    "name": "AKRAMOVA MUSLIMAXON AXAD QIZI",
    "subject": "Boshlang'ich ta'lim",
    "position": "Boshlang‘ich sinf o‘qituvchisi"
  },
  {
    "name": "SOLIYEVA UMIDA SODIQJON QIZI",
    "subject": "Fizika",
    "position": "Yuqori sinf o‘qituvchisi"
  }
];

const TASKS = [];
const NEWS = [];

try {
  const saved = JSON.parse(localStorage.getItem('tt_students') || '[]');
  saved.forEach(item => {
    const target = STUDENTS.find(s => String(s.id) === String(item.id) || (item.name && item.class && s.name.toLocaleLowerCase() === String(item.name).toLocaleLowerCase() && s.class === String(item.class).toUpperCase()));
    if (!target) return;
    ['score', 'booksRead', 'onlineHours'].forEach(key => {
      const value = Number(item[key]);
      if (Number.isFinite(value) && value >= 0) target[key] = key === 'score' ? Math.min(100, value) : value;
    });
  });
} catch (error) { console.warn('Saqlangan natijalarni yuklashda xatolik:', error); }

window.STUDENTS = STUDENTS;
window.TEACHERS = TEACHERS;
window.TASKS = TASKS;
window.NEWS = NEWS;