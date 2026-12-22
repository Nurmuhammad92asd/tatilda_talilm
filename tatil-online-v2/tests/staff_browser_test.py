#!/usr/bin/env python3
"""Browser integration test with a mocked Supabase transport. No real accounts or emails."""
import http.server,functools,threading,os,json,time,base64,uuid
from urllib.parse import urlparse,parse_qs
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
base=Path(__file__).resolve().parents[1]
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(base/'dist')))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_address[1]}'
out=base/'tests'/'screenshots';out.mkdir(exist_ok=True)
def b64(obj):return base64.urlsafe_b64encode(json.dumps(obj).encode()).decode().rstrip('=')
def fixture(role):
    admin='00000000-0000-0000-0000-000000000001'
    teacher='00000000-0000-0000-0000-000000000002'
    student='00000000-0000-0000-0000-000000000003'
    now='2026-12-22T07:00:00+00:00'
    people=[{'id':admin,'full_name':'Demo Administrator','role':'admin','class_id':None,'active':True,'created_at':now},{'id':teacher,'full_name':'Demo Ustoz','role':'teacher','class_id':'5-A','active':True,'created_at':now},{'id':student,'full_name':'Namuna O‘quvchi','role':'student','class_id':'5-A','active':True,'created_at':now}]
    profile=people[0 if role=='admin' else 1]
    user={'id':profile['id'],'email':'sample@example.invalid','aud':'authenticated','role':'authenticated','email_confirmed_at':now,'created_at':now,'app_metadata':{},'user_metadata':{}}
    exp=int(time.time())+3600
    token=f"{b64({'alg':'HS256','typ':'JWT'})}.{b64({'sub':user['id'],'role':'authenticated','exp':exp})}.fixture"
    session={'access_token':token,'refresh_token':'fixture-only','expires_at':exp,'expires_in':3600,'token_type':'bearer','user':user}
    classes=[{'id':'5-A','grade':5,'active':True},{'id':'5-D','grade':5,'active':True},{'id':'6-A','grade':6,'active':True}]
    assignment={'id':'10000000-0000-0000-0000-000000000001','title':'Namuna yozma vazifa','kind':'assignment','description':'Yozma mustaqil ish namunasi','subject':'Mustaqil ish','grade':5,'class_id':'5-A','minutes':15,'published_at':now,'due_at':None}
    quiz={'id':'10000000-0000-0000-0000-000000000002','title':'Namuna test','kind':'quiz','description':'Namuna test matni','subject':'Matematika','grade':5,'class_id':'5-A','minutes':10,'published_at':now,'due_at':None}
    acts=[assignment,quiz]
    subs=[{'id':'20000000-0000-0000-0000-000000000001','activity_id':assignment['id'],'student_id':student,'class_id':'5-A','score':None,'answer_text':'Namuna yozma javob','submitted_at':now,'graded_at':None,'feedback':None},{'id':'20000000-0000-0000-0000-000000000002','activity_id':quiz['id'],'student_id':student,'class_id':'5-A','score':70,'submitted_at':now,'graded_at':now}]
    scope=[{'teacher_id':teacher,'class_id':'6-A'}]
    notices=[]; invites=[]; calls=[]
    def handle(route):
        req=route.request; p=urlparse(req.url); name=p.path.split('/')[-1]
        headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,OPTIONS','content-type':'application/json','content-range':'0-1/2'}
        if req.method=='OPTIONS':route.fulfill(status=204,headers=headers);return
        data=None
        if '/auth/v1/' in p.path:
            data=user if name=='user' else session
        elif '/rpc/' in p.path:
            args=req.post_data_json or {};calls.append((name,args))
            if name=='get_ranking':data={'self':None,'school':[],'class':[],'classes':[]}
            elif name=='publish_activity':
                data=str(uuid.uuid4());acts.append({'id':data,'title':args['p_title'],'description':args['p_description'],'kind':args['p_kind'],'subject':args['p_subject'],'grade':args['p_grade'],'class_id':args['p_class'],'minutes':args['p_minutes'],'published_at':now,'resource_url':args['p_resource'],'due_at':args['p_due'],'author_id':user['id']})
            elif name=='set_activity_archived':
                row=next(a for a in acts if a['id']==args['p_id']);row['archived_at']=now if args['p_archived'] else None
            elif name=='issue_named_invites':
                data=[{'name':n,'code':str(i+1)*64} for i,n in enumerate(args['p_names'])]
                for n in args['p_names']:invites.append({'id':str(uuid.uuid4()),'name':n,'role':args['p_role'],'class_id':args['p_class'],'created_at':now,'expires_at':'2026-12-29T07:00:00+00:00','status':'pending'})
            elif name=='list_invites':data=invites
            elif name=='revoke_invite':
                row=next(n for n in invites if n['id']==args['p_id']);row.update(status='revoked',name=None)
            elif name=='grade_submission':
                x=next(s for s in subs if s['id']==args['p_id']);x.update(score=args['p_score'],feedback=args['p_feedback'],graded_at=now);data=x
            elif name=='set_teacher_class':
                if args['p_enabled']:scope.append({'teacher_id':args['p_teacher'],'class_id':args['p_class']})
                else:scope[:]=[s for s in scope if not(s['teacher_id']==args['p_teacher'] and s['class_id']==args['p_class'])]
            elif name=='add_class':
                data={'id':args['p_id'],'grade':int(args['p_id'].split('-')[0]),'active':True};classes.append(data)
            elif name=='publish_notice':
                data=str(uuid.uuid4());notices.append({'id':data,'title':args['p_title'],'body':args['p_body'],'class_id':args['p_class'],'active':True,'created_at':now,'author_id':user['id'],'resource_url':args['p_resource'],'event_at':args['p_event']})
            elif name=='archive_notice':
                next(n for n in notices if n['id']==args['p_id'])['active']=False
            else:data=None
        elif name=='school_profiles':
            params=parse_qs(p.query)
            data=[profile] if 'id' in params else people
        elif name=='school_classes':data=classes
        elif name=='school_teacher_classes':data=scope
        elif name=='school_activities':data=acts
        elif name=='school_submissions':data=subs
        elif name=='school_notices':data=notices
        elif name=='school_questions':data=[]
        else:data=[]
        route.fulfill(status=200,headers=headers,body=json.dumps(data))
    return session,handle,calls
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-proxy-server'])
    for role in ['admin','teacher']:
        session,handle,calls=fixture(role)
        page=browser.new_page(viewport={'width':1440,'height':960},accept_downloads=True)
        errors=[];page.on('pageerror',lambda err:errors.append(str(err)))
        page.route('https://fdrlnyszjbzyqrskiqbr.supabase.co/**',handle)
        page.add_init_script("try { if(location.protocol==='http:') localStorage.setItem('tatil-v2-session',"+json.dumps(json.dumps(session))+"); } catch {}")
        page.goto(url,wait_until='networkidle')
        expect(page.get_by_role('heading',name='Ta’lim jarayoni boshqaruvi')).to_be_visible(timeout=15000)
        page.screenshot(path=str(out/(role+'-dashboard.png')),full_page=True)
        nav=page.get_by_role('navigation')
        nav.get_by_role('button',name='Yangi topshiriq').click()
        page.locator('[name=kind]').select_option('assignment');expect(page.locator('[data-prompt]')).not_to_be_visible()
        page.locator('[name=title]').fill('Sinov topshiriq')
        page.locator('[name=subject]').fill('Matematika')
        page.locator('textarea[name=description]').fill('Namuna uchun yangi yozma ish.')
        page.locator('[name=class]').select_option('5-A')
        page.locator('[name=resource]').fill('https://example.com/book')
        page.get_by_role('button',name='Faoliyatni e’lon qilish').click()
        expect(page.get_by_role('heading',name='Barcha faoliyatlar')).to_be_visible()
        assert any(n=='publish_activity' and a['p_resource']=='https://example.com/book' and a['p_questions']==[] for n,a in calls)
        page.on('dialog',lambda dialog:dialog.accept())
        card=page.locator('.activity-card').filter(has_text='Sinov topshiriq')
        card.get_by_role('button',name='Batafsil').click()
        page.get_by_role('button',name='Faoliyatni arxivlash').click()
        expect(card.get_by_text('Arxivlangan',exact=True)).to_be_visible()
        card.get_by_role('button',name='Batafsil').click()
        page.get_by_role('button',name='Faollashtirish',exact=True).click()
        expect(card.get_by_text('E’lon qilingan',exact=True)).to_be_visible()
        assert any(n=='set_activity_archived' and a['p_archived'] for n,a in calls)
        nav.get_by_role('button',name='Taklif kodlari').click()
        page.locator('[name=class]').select_option('6-A' if role=='teacher' else '5-D')
        page.locator('[name=names]').fill('Namuna Bola A\nNamuna Bola B')
        page.get_by_role('button',name='Taklif kodlarini yaratish').click()
        expect(page.locator('.invite-code')).to_have_count(2)
        assert any(n=='issue_named_invites' and len(a['p_names'])==2 for n,a in calls)
        page.screenshot(path=str(out/(role+'-invite.png')),full_page=True)
        expect(page.get_by_role('heading',name='Takliflar tarixi')).to_be_visible()
        page.get_by_role('button',name='Bekor qilish').first.click()
        expect(page.get_by_text('Bekor qilingan',exact=True)).to_be_visible()
        assert any(n=='revoke_invite' for n,a in calls)
        nav.get_by_role('button',name='Tekshirish').click()
        page.get_by_role('button',name='Tekshirish',exact=True).last.click()
        page.locator('[name=score]').fill('88');page.locator('[name=feedback]').fill('Yaxshi izoh.')
        page.get_by_role('button',name='Baho qo‘yish').click()
        expect(page.get_by_role('button',name='88 ball')).to_be_visible()
        nav.get_by_role('button',name='Natijalar').click()
        expect(page.get_by_role('heading',name='Ta’lim natijalari')).to_be_visible()
        expect(page.get_by_role('heading',name='Sinflar bo‘yicha bajarilish nazorati')).to_be_visible()
        page.locator('#analytics-kind').select_option('quiz')
        expect(page.get_by_text('70',exact=True).last).to_be_visible()
        page.screenshot(path=str(out/(role+'-results.png')),full_page=True)
        with page.expect_download() as dl:
            page.get_by_role('button',name='CSV yuklash').click()
        assert dl.value.suggested_filename=='tatil-online-natijalar.csv'
        nav.get_by_role('button',name='E’lonlar').click()
        page.locator('[name=title]').fill('Juma darsi');page.locator('[name=body]').fill('Sinf uchun onlayn mashg‘ulot')
        page.locator('[name=class]').select_option('5-A')
        page.locator('[name=resource]').fill('https://example.com/lesson')
        page.get_by_role('button',name='E’lon qilish').click()
        expect(page.get_by_role('heading',name='Juma darsi')).to_be_visible()
        page.get_by_role('button',name='Arxivlash').click()
        expect(page.get_by_text('Arxivlangan',exact=True)).to_be_visible()
        if role=='admin':
            nav.get_by_role('button',name='A’zolar').click()
            page.locator('#class-form [name=class]').fill('10-A')
            page.get_by_role('button',name='Sinf qo‘shish').click()
            expect(page.get_by_text('10-A',exact=False).first).to_be_visible()
            page.locator('#teacher-scope-form [name=class]').select_option('5-D')
            page.get_by_role('button',name='Vakolatni yangilash').click()
            assert any(n=='set_teacher_class' and a['p_class']=='5-D' for n,a in calls)
        assert not errors,errors
        print('PASS:',role,'UI, school publishing, named invitations, assignment grading, analytics CSV, announcements, permissions controls')
        page.close()
    browser.close()
server.shutdown()
