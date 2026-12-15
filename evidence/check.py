import json,os,subprocess,sys,time,urllib.request as u
def call(m,p,b=None):
    r=u.Request('http://localhost:5191'+p,method=m,data=json.dumps(b).encode() if b is not None else None)
    try:
        with u.urlopen(r) as x: return x.status,json.load(x)
    except u.HTTPError as e: return e.code,json.load(e)
def start(now='2026-12-14T08:00'):
    if os.path.exists('server/data.db'): os.remove('server/data.db')
    s=subprocess.Popen(['node','server/index.js'],env={**os.environ,'APP_NOW':now},stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1); return s
def book(owner,s,e,t='Thử',room=1,date='2026-12-14'): call('POST','/api/bookings',dict(roomId=room,owner=owner,title=t,date=date,startTime=s,endTime=e))
def tr(i,to,frm='Nam'): return call('PATCH',f'/api/bookings/{i}/transfer',{'from':frm,'to':to})
fail=0
def ok(name,cond,info=''):
    global fail; fail+=not cond; print('ĐẠT ' if cond else 'LỖI ',name,info)
def rows():
    import sqlite3; return sqlite3.connect('server/data.db').execute('select id,owner,cancelled_at,transferred_from from bookings order by id').fetchall()
task=sys.argv[1]; s=start()
try:
    if task=='1':
        before=rows()
        for n,a,c in [('AC3 chính mình',(1,'Nam'),400),('AC4 tên lạ',(1,'Ai Đó'),400),('AC7 không tồn tại',(999,'Hà'),404),('AC7 không phải chủ',(3,'Lan'),403)]:
            r=tr(*a); ok(n,r[0]==c,r)
        book('Nam','13:00','14:00'); before=rows(); r=tr(4,'Hà'); ok('AC5 trùng giờ',r[0]==409 and before==rows(),r)
        book('Nam','12:30','13:30','Kề giờ',2,'2026-12-16'); book('Hà','13:30','14:00','Sau đó',3,'2026-12-16'); r=tr(5,'Hà'); ok('AC10 kề giờ',r[0]==200,r)
        r=tr(1,'Hà'); d={x[0]:x for x in rows()}; new=d[max(d)]
        ok('AC1 dòng mới của Hà',r[0]==200 and new[1]=='Hà' and new[3]=='Nam',new); ok('AC8 dòng cũ còn',d[1][2] is not None,d[1])
        r=tr(1,'Lan'); ok('AC7 đã chuyển rồi',r[0]==404,r)
        s.kill(); s.wait(); s=start('2026-12-14T09:00'); r=tr(1,'Hà'); ok('AC6 đúng giờ bắt đầu',r[0]==409,r)
    else:
        tr(2,'Hà'); x=[b for b in call('GET','/api/bookings?owner=H%C3%A0')[1] if b['title']=='Demo cho khách'][0]
        ok('GET có transferredFrom và transferable',x.get('transferredFrom')=='Nam' and x.get('transferable') is True,x)
        r=call('PATCH',f"/api/bookings/{x['id']}/reschedule",{'startTime':'16:00','endTime':'17:00'})
        ok('AC9 đổi giờ giữ người chuyển',r[0]==200 and r[1]['booking'].get('transferredFrom')=='Nam',r)
finally: s.kill(); os.path.exists('server/data.db') and os.remove('server/data.db')
print('Số lỗi:',fail)
