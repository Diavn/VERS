from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import threading, os, urllib.parse
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parents[1])
server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
with sync_playwright() as p:
 b=p.chromium.launch()
 for width in (390,768,1365):
  pg=b.new_page(viewport={'width':width,'height':900})
  errors=[];posts=[]
  pg.on('pageerror',lambda e:errors.append(str(e)))
  def intercept(route):
   if route.request.method=='POST':
    posts.append(urllib.parse.parse_qs(route.request.post_data))
    route.fulfill(status=200,content_type='text/html',body='<h1>MOCK RECEIVED</h1>')
   else:route.abort()
  pg.route('https://**/*',intercept)
  pg.goto(base+'/services/')
  assert pg.locator('[data-code]').count()==36
  assert pg.locator('#vers-submit').is_enabled()
  pg.locator('[data-code=A01]').check()
  pg.locator('[data-code=B01]').check()
  assert pg.locator('#codes').input_value()=='A01, B01'
  fallback=urllib.parse.urlparse(pg.locator('#crm-fallback').get_attribute('href'))
  assert fallback.netloc=='diavn.github.io' and fallback.path=='/truongchuyen/lienhe/'
  assert urllib.parse.parse_qs(fallback.query)['vers_codes']==['A01, B01']
  assert urllib.parse.parse_qs(fallback.query)['topic']==['VERS-SERVICE']
  assert '3,5 Ngọc' in pg.locator('#form-total').inner_text()
  assert pg.locator('#selection-dock').is_visible()
  assert pg.locator('#selected-services li').count()==2
  pg.locator('[data-lang=en]').click()
  assert pg.locator('#codes').input_value()=='A01, B01'
  assert '3.5 Ngọc' in pg.locator('#form-total').inner_text()
  assert pg.locator("select[name=role] option").first.inner_text()=='Select your role'
  pg.get_by_role('button',name='Remove A01').click()
  assert pg.locator('#codes').input_value()=='B01'
  pg.locator('#clear').click()
  assert pg.locator('#codes').input_value()=='' and not pg.locator('#selection-dock').is_visible()
  pg.locator('#undecided').check()
  assert pg.locator('#undecided').is_checked()
  pg.locator('[data-code=A01]').check();pg.locator('[data-code=B01]').check()
  assert not pg.locator('#undecided').is_checked()
  assert pg.evaluate("document.documentElement.scrollWidth <= innerWidth+1"),width
  f=pg.locator('#inquiry-form')
  f.locator('[name=name]').fill('QA TEST - DO NOT PROCESS')
  f.locator('[name=email]').fill('qa@example.invalid')
  f.locator('[name=phone]').fill('123')
  f.locator('[name=role]').select_option('Teacher')
  pg.locator('#needs').fill('Synthetic validation only.')
  pg.locator('#affiliation').fill('QA only')
  f.locator('[name=consent]').check()
  pg.locator('#vers-submit').click()
  assert not posts and not f.locator('[name=phone]').evaluate('(e)=>e.validity.valid')
  f.locator('[name=phone]').fill('0900000000')
  pg.locator('#clear').click()
  pg.locator('#vers-submit').click()
  assert not posts and 'Select at least one' in pg.locator('#intake-status').inner_text()
  pg.locator('[data-code=A01]').check();pg.locator('[data-code=B01]').check()
  pg.locator('#vers-submit').click()
  pg.wait_for_url('https://script.google.com/**')
  assert len(posts)==1
  data=posts[0]
  assert data['interest']==['OTHER'] and data['topic_code']==['VERS-SERVICE'] and data['page_language']==['en'] and data['consent']==['Yes']
  assert 'Service codes: A01, B01' in data['message'][0] and 'Indicative total (Ngoc): 3.5' in data['message'][0]
  assert 'QA only' in data['message'][0] and 'Synthetic validation only.' in data['message'][0]
  assert len(data['request_id'][0])==36
  assert not errors,errors
  print('PASS VERS',width,'px, bilingual selection, validation, mock POST')
  pg.close()
 b.close()
server.shutdown()
