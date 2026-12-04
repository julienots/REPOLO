from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright
from PIL import Image,ImageStat
here=Path(__file__).resolve().parent
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("google-chrome"),args=["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":960,"height":480},has_touch=True)
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.goto((here/"index.html").as_uri())
    page.get_by_text("Prendre mon service",exact=True).tap(timeout=12000)
    page.wait_for_timeout(500)
    assert page.evaluate("!!Scene3D && canvas.getContext('webgl').getError()===0")
    page.screenshot(path=str(here/"out"/"Quartier-3D.png"))
    im=Image.open(here/"out"/"Quartier-3D.png").crop((250,120,700,390))
    assert max(ImageStat.Stat(im.convert('RGB')).stddev)>10, "Empty scene"
    previous=page.evaluate("[S.x,S.y]")
    pad=page.locator("#pad").bounding_box()
    x,y=pad["x"]+pad["width"]*.5,pad["y"]+pad["height"]*.5
    page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+30,y-12);page.wait_for_timeout(500);page.mouse.up()
    assert page.evaluate("[S.x,S.y]")!=previous
    old=page.evaluate("Scene3D.yaw")
    page.mouse.move(580,250);page.mouse.down();page.mouse.move(640,245,steps=6);page.mouse.up()
    assert page.evaluate("Scene3D.yaw")<old, "A right swipe must turn toward camera-right"
    assert page.evaluate("Scene3D.armLimit(4.5,6,Math.PI/2)<.5 && Scene3D.armLimit(18,20,0)>2")
    assert page.evaluate("(()=>{Scene3D.drag(0,10000);const bounded=Scene3D.pitch>=-.86;Scene3D.recenter();return bounded&&Scene3D.pitch===-.13})()")
    assert page.evaluate("!clearPassage({x:4,y:6},{x:10,y:6}) && clearPassage({x:18,y:19},{x:18,y:21})")
    assert page.evaluate("(()=>{const a={x:4,y:6},b={x:10,y:6},step=nextStep(a,b,0);return !wall(step.x,step.y)&&dist(a,step)<1.5&&dist(step,b)>1})()")
    page.locator("#quiet").tap()
    assert page.evaluate("quiet")
    page.locator("#quiet").tap()
    page.locator("#pause").tap()
    page.get_by_text("Sensibilité · Normale").tap()
    assert page.evaluate("Scene3D.sensitivity==='Rapide' && localStorage.getItem('camera-speed')==='2'")
    page.get_by_text("Recentrer",exact=True).tap()
    page.locator("#view").tap();page.locator("#map").tap();page.get_by_text("Reprendre",exact=True).tap()
    for day in range(3):
        for i in range(16):
            page.evaluate("i=>{Object.assign(S,pos(i));action();Object.assign(S,base);action()}",i)
            if page.evaluate("S.bank>=quotas[S.day]"):break
        assert page.evaluate("S.bank>=quotas[S.day]")
        if day==1:
            assert page.evaluate("mode==='play' && objective().title==='Relais des Archives'")
            page.evaluate("Object.assign(S,relay);action()")
            assert page.evaluate("read().power && objective().title==='Fourgon'")
            page.evaluate("Object.assign(S,base);action()")
        if day<2:page.get_by_text("Chariot XL · 4 places",exact=True).tap()
    page.evaluate("Object.assign(S,{x:31,y:3});action();Object.assign(S,base);action()")
    assert page.evaluate("mode==='win'&&S.done")
    page.reload();page.get_by_text("Revoir la fin").tap();page.get_by_text("Nouvelle tournée").tap()
    page.evaluate("Object.assign(S,pos(0));action();S.mobs[0].x=S.x;S.mobs[0].y=S.y;inv=0;decoy={x:34,y:34,t:4};tick(.01)")
    assert page.evaluate("S.bag.length===0&&dist(S,base)===0")
    assert not errors,errors
    print("WebGL, raster output, thumbstick, camera, map, campaign, capture, restored ending passed.")
