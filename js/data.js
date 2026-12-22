// 54-sonli maktab o'quvchilari ro'yxati (Excel fayldan)
const STUDENTS = []; // Personal roster is stored in Supabase.

// O'qituvchilar (namuna — ma'muriyat to'ldiradi)
const TEACHERS = [
  {
    "name": "SOBIROVA DILOROM ULUG‘BEK QIZI",
    "subject": "Kimyo",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "TO‘RABOYEV QAXRAMON TOXIRJONOVICH",
    "subject": "Chaqiruvga qadar boshlangʼich tayyorgarlik",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "NURMATOVA DURDONA QODIR QIZI",
    "subject": "Boshlang'ich ta'lim",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "SOBIRJONOVA ZEBOXON KOMILJON QIZI",
    "subject": "Ingliz tili",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "ERKINJONOVA DILOBARXON IBROXIMJON QIZI",
    "subject": "Davlat va huquq asoslari",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "ABDUG‘AFFOROVA NILUFARXON A’ZAMJON QIZI",
    "subject": "Kimyo",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "XOLMIRZAYEVA XOLIDA XOLBOY QIZI",
    "subject": "Musiqa madaniyati",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "TURG‘UNPO‘LATOVA DILDORA SOLIJON QIZI",
    "subject": "Boshlang'ich ta'lim",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "ABDURAXMONOVA DILFUZA SHARIFJON QIZI",
    "subject": "Matematika",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "ASLONOVA MAXLIYOXON SHAVKATJON QIZI",
    "subject": "Ona tili va adabiyot (O‘zb)",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "VOXIDOVA MATLUBA MARIBBEKOVNA",
    "subject": "Ingliz tili",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "ERKINJONOVA NILUFAR ANVARJON QIZI",
    "subject": "Rus tili",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "IMOMALIYEV NURIDDIN UMMATALI O‘G‘LI",
    "subject": "Ingliz tili",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "OLIMOV RASULJON KUCHKAROVICH",
    "subject": "Jismoniy tarbiya",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "RAUFJONOVA NOZIMA MAMAZOXIT QIZI",
    "subject": "Matematika",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "ERGASHEVA IQLIMAXON NIMATJON QIZI",
    "subject": "Rus tili",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "IBRAGIMOV OYBEK ISROILOVICH",
    "subject": "Kasbiy ta'lim",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "ISROILOVA SABOHAT OYBEK QIZI",
    "subject": "Rus tili",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "ABDULXAPIZOVA MOXLAROYIM BEKMUROD QIZI",
    "subject": "Ingliz tili",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "TALATBEKOV NURMUXAMMADBEK TOLIBBEK O‘G‘LI",
    "subject": "Ingliz tili",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "NASRIDDINOV NODIRJON RUXIDDINOVICH",
    "subject": "Ona tili va adabiyot (O‘zb)",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "SOBIROVA DILDORA ABDILXAYEVNA",
    "subject": "Tarix",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "AXMADJONOVA ZEBINISO MA’RUFJON QIZI",
    "subject": "Ona tili va adabiyot (O‘zb)",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "JO‘RAYEV SHERZOD RAXIMJONOVICH",
    "subject": "Jismoniy tarbiya",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "BURXONOVA FERUZAXON SIROJIDDINOVNA",
    "subject": "Biologiya",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "SHOKIROVA MUNOJAT XASANBAYEVNA",
    "subject": "Adabiyot",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "AKRAMOVA MUSLIMAXON AXAD QIZI",
    "subject": "Boshlang'ich ta'lim",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  },
  {
    "name": "SOLIYEVA UMIDA SODIQJON QIZI",
    "subject": "Fizika",
    "classes": [],
    "experience": "Ma’lumot kiritilmagan"
  }
];

// Demo ballar (haqiqiy ballarni qo'lda kiritish mumkin)
STUDENTS.forEach((s, i) => {
  s.score = 0;
  s.booksRead = 0;
  s.onlineHours = 0;
});
