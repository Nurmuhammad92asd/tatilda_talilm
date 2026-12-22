// 54-sonli maktab o'quvchilari ro'yxati (Excel fayldan)
const STUDENTS = [
  { id:1000001, name:"O'quvchi 001", class:"1-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000002, name:"O'quvchi 002", class:"1-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000003, name:"O'quvchi 003", class:"1-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000004, name:"O'quvchi 004", class:"1-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000005, name:"O'quvchi 005", class:"1-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000006, name:"O'quvchi 006", class:"1-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000007, name:"O'quvchi 007", class:"1-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000008, name:"O'quvchi 008", class:"1-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000009, name:"O'quvchi 009", class:"1-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000010, name:"O'quvchi 010", class:"1-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000011, name:"O'quvchi 011", class:"1-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000012, name:"O'quvchi 012", class:"1-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000013, name:"O'quvchi 013", class:"1-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000014, name:"O'quvchi 014", class:"1-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000015, name:"O'quvchi 015", class:"1-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000016, name:"O'quvchi 016", class:"1-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000017, name:"O'quvchi 017", class:"1-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000018, name:"O'quvchi 018", class:"1-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000019, name:"O'quvchi 019", class:"1-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000020, name:"O'quvchi 020", class:"1-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000021, name:"O'quvchi 021", class:"1-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000022, name:"O'quvchi 022", class:"1-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000023, name:"O'quvchi 023", class:"1-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000024, name:"O'quvchi 024", class:"1-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000025, name:"O'quvchi 025", class:"1-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000026, name:"O'quvchi 026", class:"1-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000027, name:"O'quvchi 027", class:"1-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000028, name:"O'quvchi 028", class:"1-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000029, name:"O'quvchi 029", class:"1-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000030, name:"O'quvchi 030", class:"1-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000031, name:"O'quvchi 031", class:"1-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000032, name:"O'quvchi 032", class:"1-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000033, name:"O'quvchi 033", class:"1-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000034, name:"O'quvchi 034", class:"1-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000035, name:"O'quvchi 035", class:"2-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000036, name:"O'quvchi 036", class:"2-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000037, name:"O'quvchi 037", class:"2-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000038, name:"O'quvchi 038", class:"2-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000039, name:"O'quvchi 039", class:"2-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000040, name:"O'quvchi 040", class:"2-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000041, name:"O'quvchi 041", class:"2-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000042, name:"O'quvchi 042", class:"2-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000043, name:"O'quvchi 043", class:"2-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000044, name:"O'quvchi 044", class:"2-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000045, name:"O'quvchi 045", class:"2-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000046, name:"O'quvchi 046", class:"2-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000047, name:"O'quvchi 047", class:"2-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000048, name:"O'quvchi 048", class:"2-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000049, name:"O'quvchi 049", class:"2-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000050, name:"O'quvchi 050", class:"2-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000051, name:"O'quvchi 051", class:"2-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000052, name:"O'quvchi 052", class:"2-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000053, name:"O'quvchi 053", class:"2-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000054, name:"O'quvchi 054", class:"2-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000055, name:"O'quvchi 055", class:"2-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000056, name:"O'quvchi 056", class:"2-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000057, name:"O'quvchi 057", class:"2-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000058, name:"O'quvchi 058", class:"2-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000059, name:"O'quvchi 059", class:"2-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000060, name:"O'quvchi 060", class:"2-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000061, name:"O'quvchi 061", class:"2-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000062, name:"O'quvchi 062", class:"2-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000063, name:"O'quvchi 063", class:"2-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000064, name:"O'quvchi 064", class:"2-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000065, name:"O'quvchi 065", class:"2-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000066, name:"O'quvchi 066", class:"2-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000067, name:"O'quvchi 067", class:"2-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000068, name:"O'quvchi 068", class:"2-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000069, name:"O'quvchi 069", class:"2-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000070, name:"O'quvchi 070", class:"2-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000071, name:"O'quvchi 071", class:"2-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000072, name:"O'quvchi 072", class:"2-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000073, name:"O'quvchi 073", class:"2-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000074, name:"O'quvchi 074", class:"2-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000075, name:"O'quvchi 075", class:"2-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000076, name:"O'quvchi 076", class:"2-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000077, name:"O'quvchi 077", class:"2-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000078, name:"O'quvchi 078", class:"2-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000079, name:"O'quvchi 079", class:"2-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000080, name:"O'quvchi 080", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000081, name:"O'quvchi 081", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000082, name:"O'quvchi 082", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000083, name:"O'quvchi 083", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000084, name:"O'quvchi 084", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000085, name:"O'quvchi 085", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000086, name:"O'quvchi 086", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000087, name:"O'quvchi 087", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000088, name:"O'quvchi 088", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000089, name:"O'quvchi 089", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000090, name:"O'quvchi 090", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000091, name:"O'quvchi 091", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000092, name:"O'quvchi 092", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000093, name:"O'quvchi 093", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000094, name:"O'quvchi 094", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000095, name:"O'quvchi 095", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000096, name:"O'quvchi 096", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000097, name:"O'quvchi 097", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000098, name:"O'quvchi 098", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000099, name:"O'quvchi 099", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000100, name:"O'quvchi 100", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000101, name:"O'quvchi 101", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000102, name:"O'quvchi 102", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000103, name:"O'quvchi 103", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000104, name:"O'quvchi 104", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000105, name:"O'quvchi 105", class:"3-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000106, name:"O'quvchi 106", class:"4-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000107, name:"O'quvchi 107", class:"4-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000108, name:"O'quvchi 108", class:"4-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000109, name:"O'quvchi 109", class:"4-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000110, name:"O'quvchi 110", class:"4-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000111, name:"O'quvchi 111", class:"4-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000112, name:"O'quvchi 112", class:"4-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000113, name:"O'quvchi 113", class:"4-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000114, name:"O'quvchi 114", class:"4-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000115, name:"O'quvchi 115", class:"4-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000116, name:"O'quvchi 116", class:"4-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000117, name:"O'quvchi 117", class:"4-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000118, name:"O'quvchi 118", class:"4-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000119, name:"O'quvchi 119", class:"4-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000120, name:"O'quvchi 120", class:"4-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000121, name:"O'quvchi 121", class:"4-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000122, name:"O'quvchi 122", class:"4-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000123, name:"O'quvchi 123", class:"4-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000124, name:"O'quvchi 124", class:"4-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000125, name:"O'quvchi 125", class:"4-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000126, name:"O'quvchi 126", class:"4-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000127, name:"O'quvchi 127", class:"4-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000128, name:"O'quvchi 128", class:"4-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000129, name:"O'quvchi 129", class:"4-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000130, name:"O'quvchi 130", class:"4-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000131, name:"O'quvchi 131", class:"4-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000132, name:"O'quvchi 132", class:"4-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000133, name:"O'quvchi 133", class:"4-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000134, name:"O'quvchi 134", class:"4-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000135, name:"O'quvchi 135", class:"4-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000136, name:"O'quvchi 136", class:"4-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000137, name:"O'quvchi 137", class:"4-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000138, name:"O'quvchi 138", class:"4-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000139, name:"O'quvchi 139", class:"5-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000140, name:"O'quvchi 140", class:"5-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000141, name:"O'quvchi 141", class:"5-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000142, name:"O'quvchi 142", class:"5-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000143, name:"O'quvchi 143", class:"5-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000144, name:"O'quvchi 144", class:"5-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000145, name:"O'quvchi 145", class:"5-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000146, name:"O'quvchi 146", class:"5-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000147, name:"O'quvchi 147", class:"5-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000148, name:"O'quvchi 148", class:"5-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000149, name:"O'quvchi 149", class:"5-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000150, name:"O'quvchi 150", class:"5-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000151, name:"O'quvchi 151", class:"5-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000152, name:"O'quvchi 152", class:"5-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000153, name:"O'quvchi 153", class:"5-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000154, name:"O'quvchi 154", class:"5-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000155, name:"O'quvchi 155", class:"5-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000156, name:"O'quvchi 156", class:"5-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000157, name:"O'quvchi 157", class:"5-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000158, name:"O'quvchi 158", class:"5-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000159, name:"O'quvchi 159", class:"5-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000160, name:"O'quvchi 160", class:"5-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000161, name:"O'quvchi 161", class:"5-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000162, name:"O'quvchi 162", class:"5-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000163, name:"O'quvchi 163", class:"5-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000164, name:"O'quvchi 164", class:"5-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000165, name:"O'quvchi 165", class:"5-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000166, name:"O'quvchi 166", class:"5-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000167, name:"O'quvchi 167", class:"5-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000168, name:"O'quvchi 168", class:"5-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000169, name:"O'quvchi 169", class:"5-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000170, name:"O'quvchi 170", class:"5-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000171, name:"O'quvchi 171", class:"5-D", score:0, booksRead:0, onlineHours:0 },
  { id:1000172, name:"O'quvchi 172", class:"6-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000173, name:"O'quvchi 173", class:"6-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000174, name:"O'quvchi 174", class:"6-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000175, name:"O'quvchi 175", class:"6-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000176, name:"O'quvchi 176", class:"6-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000177, name:"O'quvchi 177", class:"6-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000178, name:"O'quvchi 178", class:"6-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000179, name:"O'quvchi 179", class:"6-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000180, name:"O'quvchi 180", class:"6-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000181, name:"O'quvchi 181", class:"6-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000182, name:"O'quvchi 182", class:"6-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000183, name:"O'quvchi 183", class:"6-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000184, name:"O'quvchi 184", class:"6-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000185, name:"O'quvchi 185", class:"6-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000186, name:"O'quvchi 186", class:"6-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000187, name:"O'quvchi 187", class:"6-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000188, name:"O'quvchi 188", class:"6-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000189, name:"O'quvchi 189", class:"6-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000190, name:"O'quvchi 190", class:"6-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000191, name:"O'quvchi 191", class:"6-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000192, name:"O'quvchi 192", class:"6-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000193, name:"O'quvchi 193", class:"7-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000194, name:"O'quvchi 194", class:"9-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000195, name:"O'quvchi 195", class:"8-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000196, name:"O'quvchi 196", class:"7-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000197, name:"O'quvchi 197", class:"8-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000198, name:"O'quvchi 198", class:"11-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000199, name:"O'quvchi 199", class:"9-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000200, name:"O'quvchi 200", class:"7-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000201, name:"O'quvchi 201", class:"11-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000202, name:"O'quvchi 202", class:"7-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000203, name:"O'quvchi 203", class:"8-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000204, name:"O'quvchi 204", class:"11-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000205, name:"O'quvchi 205", class:"7-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000206, name:"O'quvchi 206", class:"9-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000207, name:"O'quvchi 207", class:"8-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000208, name:"O'quvchi 208", class:"7-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000209, name:"O'quvchi 209", class:"9-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000210, name:"O'quvchi 210", class:"7-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000211, name:"O'quvchi 211", class:"7-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000212, name:"O'quvchi 212", class:"9-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000213, name:"O'quvchi 213", class:"7-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000214, name:"O'quvchi 214", class:"9-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000215, name:"O'quvchi 215", class:"7-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000216, name:"O'quvchi 216", class:"7-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000217, name:"O'quvchi 217", class:"7-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000218, name:"O'quvchi 218", class:"8-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000219, name:"O'quvchi 219", class:"9-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000220, name:"O'quvchi 220", class:"9-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000221, name:"O'quvchi 221", class:"8-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000222, name:"O'quvchi 222", class:"7-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000223, name:"O'quvchi 223", class:"7-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000224, name:"O'quvchi 224", class:"9-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000225, name:"O'quvchi 225", class:"11-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000226, name:"O'quvchi 226", class:"11-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000227, name:"O'quvchi 227", class:"8-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000228, name:"O'quvchi 228", class:"9-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000229, name:"O'quvchi 229", class:"9-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000230, name:"O'quvchi 230", class:"9-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000231, name:"O'quvchi 231", class:"9-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000232, name:"O'quvchi 232", class:"9-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000233, name:"O'quvchi 233", class:"9-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000234, name:"O'quvchi 234", class:"9-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000235, name:"O'quvchi 235", class:"9-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000236, name:"O'quvchi 236", class:"9-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000237, name:"O'quvchi 237", class:"8-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000238, name:"O'quvchi 238", class:"11-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000239, name:"O'quvchi 239", class:"11-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000240, name:"O'quvchi 240", class:"8-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000241, name:"O'quvchi 241", class:"7-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000242, name:"O'quvchi 242", class:"7-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000243, name:"O'quvchi 243", class:"7-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000244, name:"O'quvchi 244", class:"7-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000245, name:"O'quvchi 245", class:"7-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000246, name:"O'quvchi 246", class:"8-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000247, name:"O'quvchi 247", class:"8-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000248, name:"O'quvchi 248", class:"8-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000249, name:"O'quvchi 249", class:"8-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000250, name:"O'quvchi 250", class:"8-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000251, name:"O'quvchi 251", class:"8-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000252, name:"O'quvchi 252", class:"8-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000253, name:"O'quvchi 253", class:"8-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000254, name:"O'quvchi 254", class:"8-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000255, name:"O'quvchi 255", class:"7-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000256, name:"O'quvchi 256", class:"11-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000257, name:"O'quvchi 257", class:"11-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000258, name:"O'quvchi 258", class:"11-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000259, name:"O'quvchi 259", class:"11-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000260, name:"O'quvchi 260", class:"11-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000261, name:"O'quvchi 261", class:"9-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000262, name:"O'quvchi 262", class:"9-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000263, name:"O'quvchi 263", class:"9-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000264, name:"O'quvchi 264", class:"9-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000265, name:"O'quvchi 265", class:"9-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000266, name:"O'quvchi 266", class:"9-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000267, name:"O'quvchi 267", class:"9-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000268, name:"O'quvchi 268", class:"7-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000269, name:"O'quvchi 269", class:"7-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000270, name:"O'quvchi 270", class:"7-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000271, name:"O'quvchi 271", class:"7-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000272, name:"O'quvchi 272", class:"11-A", score:0, booksRead:0, onlineHours:0 },
  { id:1000273, name:"O'quvchi 273", class:"7-A", score:0, booksRead:0, onlineHours:0 }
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

// Demo ballar (haqiqiy ballarni qo'lda kiritish mumkin)
// Brauzerda qo‘lda qo‘shilgan o‘quvchilar va saqlangan natijalarni yuklash.
try {
  const addedStudents = JSON.parse(localStorage.getItem('tt_added_students') || '[]');
  addedStudents.forEach(student => {
    if (!STUDENTS.some(existing => String(existing.id) === String(student.id))) STUDENTS.push(student);
  });
} catch (error) {
  console.warn('Saqlangan o‘quvchi ma’lumotlarini yuklashda xatolik:', error);
}

STUDENTS.forEach(s => {
  s.score = 0;
  s.booksRead = 0;
  s.onlineHours = 0;
});

// Birinchi yangilanishda avvalgi demo natijalarini tozalab, hammani 0 dan boshlatamiz.
try {
  if (localStorage.getItem('tt_results_reset_v1') !== '1') {
    localStorage.removeItem('tt_students');
    localStorage.setItem('tt_results_reset_v1', '1');
  }
} catch (error) { console.warn('Natijalarni yangilashda xatolik:', error); }

// Faqat yangi nol-startdan keyin kiritilgan natijalarni yuklash.
try {
  const savedStudents = JSON.parse(localStorage.getItem('tt_students') || '[]');
  savedStudents.forEach(saved => {
    const current = STUDENTS.find(student => String(student.id) === String(saved.id));
    if (current) {
      if (Number.isFinite(Number(saved.score))) current.score = Number(saved.score);
      if (Number.isFinite(Number(saved.booksRead))) current.booksRead = Number(saved.booksRead);
      if (Number.isFinite(Number(saved.onlineHours))) current.onlineHours = Number(saved.onlineHours);
    }
  });
} catch (error) {
  console.warn('Saqlangan natijalarni yuklashda xatolik:', error);
}
