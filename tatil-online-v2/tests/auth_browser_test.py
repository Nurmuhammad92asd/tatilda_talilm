#!/usr/bin/env python3
"""Registration, login, invitation redemption, password reset and legacy route tests.
Supabase HTTP is mocked. No external email or real identity is used.
"""
import http.server,functools,threading,os,json,time,base64
from urllib.parse import urlparse,parse_qs
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
base=Path(__file__).resolve().parents[1]
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
    def do_GET(self):
        if self.path.split('?')[0] in ('/admin.html','/oquvchi.html','/pages/testlar.html'):self.path='/index.html'
        super().do_GET()
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(base/'dist')))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_address[1]}'
def b64(obj):return base64.urlsafe_b64encode(json.dumps(obj).encode()).decode().rstrip('=')
uid='00000000-0000-0000-0000-000000000111'
user={'id':uid,'email':'fixture@example.invalid','aud':'authenticated','role':'authenticated','email_confirmed_at':'2026-12-22T00:00:00Z','created_at':'2026-12-22T00:00:00Z','app_metadata':{},'user_metadata':{}}
exp=int(time.time())+3600
token=f"{b64({'alg':'HS256','typ':'JWT'})}.{b64({'sub':uid,'role':'authenticated','exp':exp})}.fixture"
session={'access_token':token,'refresh_token':'fixture','expires_at':exp,'expires_in':3600,'token_type':'bearer','user':user}
state={'profile':None}
calls=[]
def handle(route):
    req=route.request; p=urlparse(req.url); name=p.path.split('/')[-1];status=200
    headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,PUT,OPTIONS','content-type':'application/json','content-range':'0-0/1'}
    if req.method=='OPTIONS':route.fulfill(status=204,headers=headers);return
    args=req.post_data_json or {}
    if '/auth/v1/' in p.path:
        calls.append((name,dict(args),parse_qs(p.query)))
        if name=='signup':data={**user,'email_confirmed_at':None}
        elif name=='token':
            if args.get('password')=='wrongpass':status=400;data={'code':'invalid_credentials','msg':'Invalid login credentials'}
            else:data=session
        elif name=='recover':data={}
        elif name=='logout':status=204;data=None
        elif name=='user':data=user
        else:data={}
    elif '/rpc/' in p.path:
        calls.append((name,dict(args),{}))
        if name=='redeem_invite':
            if args['p_name']!='Namuna Talaba':status=400;data={'message':'NAME_MISMATCH','code':'P0001'}
            else:
                state['profile']={'id':uid,'full_name':'Namuna Talaba','role':'student','class_id':'5-A','alias':'Bilimdon-QA','active':True,'created_at':user['created_at'],'leaderboard_opt_in':False}
                data=state['profile']
        elif name=='get_ranking':data={'self':{'points':0,'mastery':0,'opportunities':0},'school':[],'class':[],'classes':[]}
        else:data=None
    elif name=='school_profiles':data=[state['profile']] if state['profile'] else []
    elif name=='school_classes':data=[{'id':'5-A','grade':5,'active':True}]
    else:data=[]
    route.fulfill(status=status,headers=headers,body='' if status==204 else json.dumps(data))
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-proxy-server'])
    page=browser.new_page(viewport={'width':1280,'height':900});errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.route('https://fdrlnyszjbzyqrskiqbr.supabase.co/**',handle)
    page.goto(url+'/pages/testlar.html',wait_until='networkidle')
    expect(page.get_by_role('heading',name='Xush kelibsiz!')).to_be_visible()
    assert page.locator('.brand img').evaluate('(el)=>el.complete&&el.naturalWidth>0')
    assert page.evaluate("getComputedStyle(document.querySelector('.landing')).maxWidth")=='1430px'
    page.get_by_role('button',name='Ro‘yxatdan o‘tish').first.click()
    page.locator('[name=email]').fill(user['email'])
    page.locator('[name=password]').fill('fixture-only-1');page.locator('[name=confirm]').fill('fixture-only-2')
    page.locator('#auth-form button[type=submit]').click()
    expect(page.get_by_text('Parollar bir xil emas.')).to_be_visible()
    assert not any(n=='signup' for n,_,__ in calls)
    page.locator('[name=confirm]').fill('fixture-only-1')
    page.locator('#auth-form button[type=submit]').click()
    expect(page.get_by_text('Tasdiqlash havolasi',exact=False)).to_be_visible()
    assert any(n=='signup' and q.get('redirect_to')==[url+'/'] for n,_,q in calls)
    page.locator('[name=email]').fill(user['email']);page.locator('[name=password]').fill('wrongpass')
    page.get_by_role('button',name='Hisobga kirish').click()
    expect(page.get_by_text('Email yoki parol noto‘g‘ri.')).to_be_visible()
    page.locator('[name=password]').fill('fixture-only-1')
    page.get_by_role('button',name='Hisobga kirish').click()
    expect(page.get_by_role('heading',name='Profilni faollashtirish')).to_be_visible()
    page.locator('[name=name]').fill('Wrong Name');page.locator('[name=code]').fill('1'*64)
    page.get_by_role('button',name='Sinfga qo‘shilish').click()
    expect(page.get_by_text('Ism taklif kodiga biriktirilgan',exact=False)).to_be_visible()
    page.locator('[name=name]').fill('Namuna Talaba')
    page.get_by_role('button',name='Sinfga qo‘shilish').click()
    expect(page.get_by_role('heading',name='Salom, Namuna!')).to_be_visible()
    page.get_by_role('button',name='Chiqish',exact=True).click()
    expect(page.get_by_role('heading',name='Xush kelibsiz!')).to_be_visible()
    page.get_by_role('button',name='Parolni unutdingizmi?').click()
    page.locator('[name=email]').fill(user['email'])
    page.get_by_role('button',name='Havola yuborish').click()
    expect(page.get_by_text('Agar hisob mavjud bo‘lsa',exact=False)).to_be_visible()
    assert any(n=='recover' and q.get('redirect_to')==[url+'/'] for n,_,q in calls)
    page.goto(url+'/#access_token='+token+'&expires_in=3600&refresh_token=fixture&token_type=bearer&type=recovery',wait_until='networkidle')
    expect(page.get_by_role('heading',name='Yangi parol')).to_be_visible(timeout=10000)
    page.locator('[name=password]').fill('fixture-new-2');page.locator('[name=confirm]').fill('fixture-new-2')
    page.get_by_role('button',name='Parolni yangilash').click()
    expect(page.get_by_text('Parol yangilandi.',exact=False)).to_be_visible()
    assert any(n=='user' and a.get('password')=='fixture-new-2' for n,a,q in calls)
    assert not errors,errors
    print('PASS: mock signup and redirect, login errors, named invite redemption, logout, password reset and recovery, legacy route assets')
    browser.close()
server.shutdown()
