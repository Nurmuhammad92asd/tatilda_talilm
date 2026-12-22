import { Chess } from "chess.js";

const headers = {
  "content-type": "application/json; charset=utf-8",
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET,POST,PUT,OPTIONS",
  "access-control-allow-headers": "content-type,authorization"
};
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers });
const clean = (value, max = 500) => String(value ?? "").trim().slice(0, max);
const safeYear = value => {
  const year = Number(value);
  return Number.isInteger(year) && year >= 1900 && year <= new Date().getFullYear() ? year : null;
};
const safeClass = value => clean(value, 8).toUpperCase();
const validClass = value => !value || /^\d{1,2}-[A-Z]$/.test(value);

const base64url = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes)))
  .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
async function signToken(payload, secret) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["sign"]);
  const body = base64url(new TextEncoder().encode(JSON.stringify(payload)));
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body));
  return body + "." + base64url(signature);
}
async function verifyToken(token, secret) {
  if (!token || !secret) return false;
  const [body, signature] = token.split(".");
  if (!body || !signature) return false;
  try {
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["verify"]);
    const raw = Uint8Array.from(atob(signature.replace(/-/g,"+").replace(/_/g,"/")), c => c.charCodeAt(0));
    if (!await crypto.subtle.verify("HMAC", key, raw, new TextEncoder().encode(body))) return false;
    const payload = JSON.parse(atob(body.replace(/-/g,"+").replace(/_/g,"/")));
    return payload.exp > Date.now() && payload.role === "admin";
  } catch (_) { return false; }
}
async function isAdmin(request, env) {
  return verifyToken((request.headers.get("authorization") || "").replace(/^Bearer\s+/i, ""), env.ADMIN_SESSION_SECRET);
}
function publicTest(test) {
  return {
    id: test.id, title: test.title, class: test.class || "", bookId: test.bookId || "",
    description: test.description || "", questions: (test.questions || []).map(q => ({
      question: q.question, options: q.options
    }))
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, {headers});
    if (url.pathname === "/health") return json({ok:true, service:"tatilda-talilm-platform"});

    if (url.pathname === "/api/admin/login" && request.method === "POST") {
      if (!env.ADMIN_PASSWORD || !env.ADMIN_SESSION_SECRET) return json({error:"Admin serveri sozlanmagan. ADMIN_PASSWORD va ADMIN_SESSION_SECRET secretlarini kiriting."},503);
      let body={}; try { body=await request.json(); } catch (_) {}
      if (typeof body.password !== "string" || body.password !== env.ADMIN_PASSWORD) return json({error:"Parol noto‘g‘ri."},401);
      const token=await signToken({role:"admin",exp:Date.now()+12*60*60*1000},env.ADMIN_SESSION_SECRET);
      return json({token,expiresIn:43200});
    }

    const schoolId = env.SCHOOL_DATA.idFromName("school-main");
    const school = env.SCHOOL_DATA.get(schoolId);

    if (url.pathname === "/api/admin/data") {
      if (!await isAdmin(request,env)) return json({error:"Ruxsat yo‘q. Qayta tizimga kiring."},401);
      if (request.method === "GET") return school.fetch("https://school-data.internal/admin");
      if (request.method === "PUT") return school.fetch(new Request("https://school-data.internal/admin",request));
      return json({error:"Method not allowed"},405);
    }
    if (url.pathname === "/api/public/data" && request.method === "GET") {
      return school.fetch("https://school-data.internal/public");
    }
    if (url.pathname === "/api/student/submit-test" && request.method === "POST") {
      return school.fetch(new Request("https://school-data.internal/submit-test",request));
    }
    if (url.pathname === "/api/student/complete-book" && request.method === "POST") {
      return school.fetch(new Request("https://school-data.internal/complete-book",request));
    }
    if (url.pathname === "/api/student/complete-task" && request.method === "POST") {
      return school.fetch(new Request("https://school-data.internal/complete-task",request));
    }

    const roomInfoMatch=url.pathname.match(/^\/api\/rooms\/([A-Za-z0-9_-]{4,40})$/);
    if (roomInfoMatch && request.method==="GET") {
      const stub=env.CHESS_ROOMS.get(env.CHESS_ROOMS.idFromName(roomInfoMatch[1].toUpperCase()));
      return stub.fetch("https://chess-room.internal/info");
    }
    if (url.pathname==="/api/rooms" && request.method==="POST") {
      let body={};try{body=await request.json();}catch(_){}
      const tournament=body.tournament==="parents"?"parents":"students";
      const random=new Uint8Array(1);crypto.getRandomValues(random);
      const hostRole=random[0]%2===0?"white":"black";
      const roomId=crypto.randomUUID().replace(/-/g,"").slice(0,10).toUpperCase();
      const stub=env.CHESS_ROOMS.get(env.CHESS_ROOMS.idFromName(roomId));
      const init=await stub.fetch("https://chess-room.internal/init",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({tournament,hostRole})});
      if(!init.ok)return json({error:"Partiya xonasini yaratib bo‘lmadi."},500);
      return json({roomId,hostRole,tournament});
    }
    const roomMatch=url.pathname.match(/^\/room\/([A-Za-z0-9_-]{4,40})$/);
    if (!roomMatch) return env.ASSETS ? env.ASSETS.fetch(request) : json({error:"Yo‘l topilmadi."},404);
    if(request.headers.get("Upgrade")!=="websocket")return json({error:"WebSocket ulanishi kerak."},426);
    const roomId=roomMatch[1].toUpperCase(), role=url.searchParams.get("role")||"watch";
    if(!["white","black","watch"].includes(role))return json({error:"Noto‘g‘ri rol."},400);
    const stub=env.CHESS_ROOMS.get(env.CHESS_ROOMS.idFromName(roomId));
    const internal=new URL("https://chess-room.internal/connect");
    internal.searchParams.set("role",role);
    internal.searchParams.set("tournament",url.searchParams.get("tournament")==="parents"?"parents":"students");
    internal.searchParams.set("name",clean(url.searchParams.get("name"),50));
    internal.searchParams.set("kind",url.searchParams.get("kind")==="Ota-ona"?"Ota-ona":"O‘quvchi");
    internal.searchParams.set("participant",clean(url.searchParams.get("participant"),80));
    return stub.fetch(new Request(internal,request));
  }
};

export class SchoolData {
  constructor(ctx,env){this.ctx=ctx;this.env=env;}
  async getData(){return (await this.ctx.storage.get("schoolData"))||{students:[],teachers:[],tasks:[],news:[],books:[],tests:[],attempts:[],readingRecords:[]};}
  async fetch(request){
    const url=new URL(request.url);
    if(url.pathname==="/admin"&&request.method==="GET"){
      const data=await this.ctx.storage.get("schoolData");
      return json({initialized:Boolean(data),data:data||null});
    }
    if(url.pathname==="/admin"&&request.method==="PUT"){
      let incoming;try{incoming=await request.json();}catch(_){return json({error:"JSON formati noto‘g‘ri."},400);}
      if(!incoming||!Array.isArray(incoming.students)||!Array.isArray(incoming.teachers))return json({error:"O‘quvchi va o‘qituvchi ro‘yxati talab qilinadi."},400);
      const previous=await this.getData();
      const students=incoming.students.map((s,i)=>{
        const cls=safeClass(s.class);
        return {
          id:Number(s.id)||i+1,name:clean(s.name,120),class:cls,birthYear:safeYear(s.birthYear),
          score:Math.max(0,Number(s.score)||0),booksRead:Math.max(0,Number(s.booksRead)||0),
          onlineHours:Math.max(0,Number(s.onlineHours)||0)
        };
      }).filter(s=>s.name&&validClass(s.class));
      const teachers=incoming.teachers.map(t=>({
        id:clean(t.id||crypto.randomUUID(),80),name:clean(t.name,120),subject:clean(t.subject,120),
        position:clean(t.position||"Fan o‘qituvchisi",120)
      })).filter(t=>t.name&&t.subject);
      const tasks=(Array.isArray(incoming.tasks)?incoming.tasks:[]).map(t=>({
        id:clean(t.id||crypto.randomUUID(),80),class:safeClass(t.class),subject:clean(t.subject,100),
        title:clean(t.title,180),desc:clean(t.desc,2000),deadline:clean(t.deadline,40),
        createdAt:clean(t.createdAt||new Date().toISOString(),40)
      })).filter(t=>t.title&&validClass(t.class));
      const books=(Array.isArray(incoming.books)?incoming.books:[]).map(b=>({
        id:clean(b.id||crypto.randomUUID(),80),class:safeClass(b.class),title:clean(b.title,180),
        author:clean(b.author,120),description:clean(b.description,2000),createdAt:clean(b.createdAt||new Date().toISOString(),40)
      })).filter(b=>b.title&&validClass(b.class));
      const tests=(Array.isArray(incoming.tests)?incoming.tests:[]).map(t=>({
        id:clean(t.id||crypto.randomUUID(),80),class:safeClass(t.class),bookId:clean(t.bookId,80),
        title:clean(t.title,180),description:clean(t.description,1200),
        questions:(Array.isArray(t.questions)?t.questions:[]).slice(0,100).map(q=>({
          question:clean(q.question,1000),
          options:(Array.isArray(q.options)?q.options:[]).slice(0,4).map(o=>clean(o,300)),
          correctIndex:Number(q.correctIndex)
        })).filter(q=>q.question&&q.options.length===4&&Number.isInteger(q.correctIndex)&&q.correctIndex>=0&&q.correctIndex<4),
        createdAt:clean(t.createdAt||new Date().toISOString(),40)
      })).filter(t=>t.title&&t.questions.length&&validClass(t.class));
      const news=(Array.isArray(incoming.news)?incoming.news:[]).map(n=>({
        id:clean(n.id||crypto.randomUUID(),80),title:clean(n.title,180),text:clean(n.text,3000),
        date:clean(n.date||new Date().toISOString().slice(0,10),20)
      })).filter(n=>n.title&&n.text);
      const allowedIds=new Set(students.map(s=>String(s.id)));
      const attempts=(previous.attempts||[]).filter(a=>allowedIds.has(String(a.studentId))&&tests.some(t=>t.id===a.testId));
      const readingRecords=(previous.readingRecords||[]).filter(r=>allowedIds.has(String(r.studentId))&&books.some(b=>b.id===r.bookId));
      const taskRecords=(previous.taskRecords||[]).filter(r=>allowedIds.has(String(r.studentId))&&tasks.some(t=>t.id===r.taskId));
      const latestByStudent=new Map();
      for(const a of attempts){
        const key=String(a.studentId)+"|"+String(a.testId);
        const old=latestByStudent.get(key);
        if(!old||Number(a.score)>Number(old.score))latestByStudent.set(key,a);
      }
      for(const student of students){
        student.score=[...latestByStudent.values()].filter(a=>String(a.studentId)===String(student.id)).reduce((sum,a)=>sum+Number(a.score||0),0);
        student.booksRead=new Set(readingRecords.filter(r=>String(r.studentId)===String(student.id)).map(r=>r.bookId)).size;
      }
      const safe={students,teachers,tasks,books,tests,news,attempts,readingRecords,taskRecords,updatedAt:new Date().toISOString()};
      await this.ctx.storage.put("schoolData",safe);
      return json({ok:true,updatedAt:safe.updatedAt,counts:{students:students.length,teachers:teachers.length,tasks:tasks.length,books:books.length,tests:tests.length}});
    }
    if(url.pathname==="/public"&&request.method==="GET"){
      const d=await this.getData();
      return json({
        initialized:Boolean(await this.ctx.storage.get("schoolData")),
        students:d.students.map(s=>({id:s.id,name:s.name,class:s.class,birthYear:s.birthYear,score:s.score,booksRead:s.booksRead,onlineHours:s.onlineHours})),
        teachers:d.teachers,tasks:d.tasks,books:d.books,tests:d.tests.map(publicTest),news:d.news,
        attempts:d.attempts.map(a=>({id:a.id,studentId:a.studentId,testId:a.testId,score:a.score,correct:a.correct,total:a.total,createdAt:a.createdAt})),
        readingRecords:d.readingRecords.map(r=>({id:r.id,studentId:r.studentId,bookId:r.bookId,completedAt:r.completedAt})),
        taskRecords:d.taskRecords.map(r=>({id:r.id,studentId:r.studentId,taskId:r.taskId,completedAt:r.completedAt})),
        updatedAt:d.updatedAt||null
      });
    }
    if(url.pathname==="/submit-test"&&request.method==="POST"){
      let body;try{body=await request.json();}catch(_){return json({error:"JSON formati noto‘g‘ri."},400);}
      const d=await this.getData(),student=d.students.find(s=>String(s.id)===String(body.studentId));
      const test=d.tests.find(t=>String(t.id)===String(body.testId));
      if(!student||!test)return json({error:"O‘quvchi yoki test topilmadi."},404);
      if(test.class&&test.class!==student.class)return json({error:"Bu test tanlangan sinf uchun emas."},403);
      if(test.bookId&&!d.readingRecords.some(r=>String(r.studentId)===String(student.id)&&r.bookId===test.bookId))return json({error:"Avval test bog‘langan kitob mutolaasini belgilang."},403);
      if(!Array.isArray(body.answers)||body.answers.length!==test.questions.length)return json({error:"Barcha savollarga javob bering."},400);
      const correct=test.questions.reduce((sum,q,i)=>sum+(Number(body.answers[i])===q.correctIndex?1:0),0);
      const score=Math.round(correct/test.questions.length*100);
      const attempt={id:crypto.randomUUID(),studentId:student.id,testId:test.id,testTitle:test.title,studentName:student.name,studentClass:student.class,correct,total:test.questions.length,score,createdAt:new Date().toISOString()};
      d.attempts.push(attempt);
      const best=new Map();
      for(const a of d.attempts.filter(a=>String(a.studentId)===String(student.id))){
        const old=best.get(a.testId);if(!old||Number(a.score)>Number(old.score))best.set(a.testId,a);
      }
      student.score=[...best.values()].reduce((sum,a)=>sum+Number(a.score||0),0);
      d.updatedAt=new Date().toISOString();
      await this.ctx.storage.put("schoolData",d);
      return json({ok:true,attempt:{correct,total:test.questions.length,score},totalScore:student.score});
    }
    if(url.pathname==="/complete-task"&&request.method==="POST"){
      let body;try{body=await request.json();}catch(_){return json({error:"JSON formati noto‘g‘ri."},400);}
      const d=await this.getData(),student=d.students.find(s=>String(s.id)===String(body.studentId));
      const task=d.tasks.find(t=>String(t.id)===String(body.taskId));
      if(!student||!task)return json({error:"O‘quvchi yoki vazifa topilmadi."},404);
      if(task.class&&task.class!==student.class)return json({error:"Bu vazifa tanlangan sinf uchun emas."},403);
      const exists=d.taskRecords.some(r=>String(r.studentId)===String(student.id)&&r.taskId===task.id);
      if(!exists)d.taskRecords.push({id:crypto.randomUUID(),studentId:student.id,taskId:task.id,completedAt:new Date().toISOString()});
      await this.ctx.storage.put("schoolData",d);
      return json({ok:true,alreadyCompleted:exists});
    }
    if(url.pathname==="/complete-book"&&request.method==="POST"){
      let body;try{body=await request.json();}catch(_){return json({error:"JSON formati noto‘g‘ri."},400);}
      const d=await this.getData(),student=d.students.find(s=>String(s.id)===String(body.studentId));
      const book=d.books.find(b=>String(b.id)===String(body.bookId));
      if(!student||!book)return json({error:"O‘quvchi yoki kitob topilmadi."},404);
      if(book.class&&book.class!==student.class)return json({error:"Bu kitob tanlangan sinf uchun emas."},403);
      const exists=d.readingRecords.some(r=>String(r.studentId)===String(student.id)&&r.bookId===book.id);
      if(!exists)d.readingRecords.push({id:crypto.randomUUID(),studentId:student.id,bookId:book.id,completedAt:new Date().toISOString()});
      student.booksRead=new Set(d.readingRecords.filter(r=>String(r.studentId)===String(student.id)).map(r=>r.bookId)).size;
      d.updatedAt=new Date().toISOString();await this.ctx.storage.put("schoolData",d);
      return json({ok:true,booksRead:student.booksRead,alreadyCompleted:exists});
    }
    return json({error:"Not found"},404);
  }
}

export class ChessRoom {
  constructor(ctx,env){this.ctx=ctx;this.env=env;}
  async getRoom(){return(await this.ctx.storage.get("room"))||{moves:[],players:{white:null,black:null},tournament:"students",hostRole:"white",result:null,createdAt:Date.now()};}
  async saveRoom(room){await this.ctx.storage.put("room",room);}
  gameFrom(room){const game=new Chess();for(const move of room.moves||[]){const applied=game.move({from:move.from,to:move.to,promotion:move.promotion||"q"});if(!applied)throw new Error("Partiya yurishlari buzilgan.");}return game;}
  snapshot(room){
    const sockets=this.ctx.getWebSockets(),online={
      white:sockets.some(ws=>ws.deserializeAttachment()?.role==="white"),
      black:sockets.some(ws=>ws.deserializeAttachment()?.role==="black")
    },game=this.gameFrom(room);
    return{type:"state",roomId:this.ctx.id.toString(),fen:game.fen(),moves:room.moves,players:room.players,
      tournament:room.tournament||"students",hostRole:room.hostRole||"white",online,
      turn:game.turn()==="w"?"white":"black",check:game.isCheck(),result:room.result,gameOver:game.isGameOver()};
  }
  send(ws,payload){try{ws.send(JSON.stringify(payload));}catch(_){}}
  async broadcast(room){const payload=JSON.stringify(this.snapshot(room));for(const ws of this.ctx.getWebSockets()){try{ws.send(payload);}catch(_){}}}
  async fetch(request){
    const url=new URL(request.url);
    if(url.pathname==="/info"&&request.method==="GET"){const r=await this.getRoom();return json({tournament:r.tournament||"students",hostRole:r.hostRole||"white"});}
    if(url.pathname==="/init"&&request.method==="POST"){const data=await request.json(),room=await this.getRoom();room.tournament=data.tournament==="parents"?"parents":"students";room.hostRole=data.hostRole==="black"?"black":"white";await this.saveRoom(room);return json({ok:true});}
    if(request.headers.get("Upgrade")!=="websocket")return new Response("WebSocket required",{status:426});
    const role=url.searchParams.get("role")||"watch",participant=url.searchParams.get("participant")||crypto.randomUUID();
    const name=clean(url.searchParams.get("name"),50),kind=url.searchParams.get("kind")==="Ota-ona"?"Ota-ona":"O‘quvchi";
    const tournament=url.searchParams.get("tournament")==="parents"?"parents":"students",room=await this.getRoom();
    if((room.tournament||"students")!==tournament)return new Response("Bu xona boshqa turnirga tegishli.",{status:403});
    if((tournament==="students"&&kind!=="O‘quvchi")||(tournament==="parents"&&kind!=="Ota-ona"))return new Response("Tanlangan maqom ushbu turnirga mos emas.",{status:403});
    if(role==="white"||role==="black"){
      const occupied=this.ctx.getWebSockets().some(ws=>{const a=ws.deserializeAttachment()||{};return a.role===role&&a.participant!==participant;});
      if(occupied)return new Response("Bu tomon band. Tomosha rejimida kiring.",{status:409});
      room.players[role]={name:name||(role==="white"?"Oq o‘yinchi":"Qora o‘yinchi"),kind};await this.saveRoom(room);
    }
    const pair=new WebSocketPair(),client=pair[0],server=pair[1];this.ctx.acceptWebSocket(server);server.serializeAttachment({role,participant});
    this.send(server,this.snapshot(room));await this.broadcast(room);return new Response(null,{status:101,webSocket:client});
  }
  async webSocketMessage(ws,message){
    let data;try{data=JSON.parse(message);}catch(_){return this.send(ws,{type:"error",message:"Xabar formati noto‘g‘ri."});}
    const attachment=ws.deserializeAttachment()||{role:"watch"},role=attachment.role;
    if(data.type==="profile"){
      if(role!=="white"&&role!=="black")return;
      const room=await this.getRoom();room.players[role]={name:clean(data.name,50)||(role==="white"?"Oq o‘yinchi":"Qora o‘yinchi"),kind:data.kind==="Ota-ona"?"Ota-ona":"O‘quvchi"};
      await this.saveRoom(room);return this.broadcast(room);
    }
    if(data.type==="new-game"||data.type==="resign"||data.type==="move"){
      if(role!=="white"&&role!=="black")return this.send(ws,{type:"error",message:"Tomoshabin yurish qila olmaydi."});
      const room=await this.getRoom();
      if(data.type==="new-game"){
        if(role!==(room.hostRole||"white"))return this.send(ws,{type:"error",message:"Yangi partiyani xonani ochgan o‘yinchi boshlashi mumkin."});
        room.moves=[];room.result=null;await this.saveRoom(room);return this.broadcast(room);
      }
      if(room.result)return this.send(ws,{type:"error",message:"Partiya yakunlangan."});
      const game=this.gameFrom(room);
      if(data.type==="resign"){room.result={type:"win",winner:role==="white"?"black":"white",reason:"Raqib taslim bo‘ldi."};await this.saveRoom(room);return this.broadcast(room);}
      if(game.turn()!==(role==="white"?"w":"b"))return this.send(ws,{type:"error",message:"Hozir sizning navbatingiz emas."});
      let move;try{move=game.move({from:String(data.from||""),to:String(data.to||""),promotion:["q","r","b","n"].includes(data.promotion)?data.promotion:"q"});}catch(_){move=null;}
      if(!move)return this.send(ws,{type:"error",message:"Bu yurish shaxmat qoidalariga mos emas."});
      room.moves.push({from:move.from,to:move.to,promotion:move.promotion||"q",san:move.san});
      if(game.isCheckmate())room.result={type:"win",winner:role,reason:"Mot!"};else if(game.isDraw())room.result={type:"draw",reason:"Durang."};
      await this.saveRoom(room);return this.broadcast(room);
    }
  }
  async webSocketClose(){const r=await this.getRoom();await this.broadcast(r);}
  async webSocketError(){const r=await this.getRoom();await this.broadcast(r);}
}
