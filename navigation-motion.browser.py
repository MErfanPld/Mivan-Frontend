from playwright.sync_api import sync_playwright,expect
import os
import re
BASE=os.environ.get('MIVAN_QA_URL','http://127.0.0.1:18781').rstrip('/')
API=os.environ.get('MIVAN_QA_API','http://127.0.0.1:18780').rstrip('/')
CHROMIUM=os.environ.get('MIVAN_QA_CHROMIUM','/tmp/chromium-nav')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=CHROMIUM,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for l in ['en','ar','fr','ru']:
  for w in [390,768,1440]:
   c=b.new_context(viewport={'width':w,'height':844},locale=l,reduced_motion='no-preference')
   c.route('**/*',lambda r:r.continue_() if r.request.url.startswith((BASE+'/', API+'/')) else r.abort())
   page=c.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(f'{BASE}/{l}/',wait_until='load');page.wait_for_timeout(800)
   trigger=page.locator('button.menu-open');d=page.locator('#public-navigation');trigger.click();expect(d).to_have_attribute('open','');expect(trigger).to_have_attribute('aria-expanded','true')
   story=d.locator('.main-list [data-path="story"]');story.click();expect(d.locator('.menu-levels')).to_have_attribute('data-motion','forward');assert d.locator('.active-level').count()==1
   d.locator('button.previous').click();expect(d.locator('.menu-levels')).to_have_attribute('data-motion','backward');expect(story).to_be_focused()
   d.locator('.main-list [data-path="products"]').click();expect(d).to_have_class(re.compile('catalog-mega'));assert d.locator('.catalog-mega-group').count()>0
   page.keyboard.press('Escape');expect(d).to_have_attribute('data-closing','true');expect(d).not_to_have_attribute('open','',timeout=2000);expect(trigger).to_be_focused()
   trigger.click();d.locator('button.close').click();expect(d).not_to_have_attribute('open','',timeout=2000);expect(trigger).to_be_focused()
   if w>760:
    trigger.click();page.wait_for_timeout(400);page.mouse.click(10 if l=='ar' else w-10, w//4);expect(d).not_to_have_attribute('open','',timeout=2000);expect(trigger).to_be_focused()
   trigger.click();d.locator('.main-list [data-path="products"]').click();d.locator('.catalog-mega-group>a').first.click();expect(page).to_have_url(re.compile(f'/{l}/products/'));expect(d).not_to_have_attribute('open','',timeout=3000);assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1');assert not errors,errors
   c.close();print('PASS',l,w,flush=True)
 for l in ['en','ar']:
  c=b.new_context(viewport={'width':390,'height':844},locale=l,reduced_motion='reduce');c.route('**/*',lambda r:r.continue_() if r.request.url.startswith((BASE+'/',API+'/')) else r.abort());page=c.new_page();page.goto(f'{BASE}/{l}/',wait_until='load');page.wait_for_timeout(800);page.locator('button.menu-open').click();d=page.locator('#public-navigation');assert d.evaluate('e=>getComputedStyle(e).animationName')=='none';d.locator('.main-list [data-path="story"]').click();assert d.locator('.active-level').evaluate('e=>getComputedStyle(e).animationName')=='none';page.keyboard.press('Escape');expect(d).not_to_have_attribute('open','',timeout=500);c.close();print('PASS reduced motion',l,flush=True)
 b.close()
