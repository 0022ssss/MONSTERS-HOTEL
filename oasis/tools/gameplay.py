"""Rank 5 browser regression. After building, run against a local test server.
python oasis/tools/gameplay.py http://127.0.0.1:3000/oasis.html
Requires Playwright and Chromium. Does not open or join a multiplayer room.
"""
import os
import sys
from playwright.sync_api import sync_playwright

CHECK = r"""() => {
 const t=window.__test;
 t.begin_({bots:0});
 const {pl, S, ME, SRC, LIFTS, FALL, GX}=t;
 S.arr=[];
 const assert=(ok,name)=>{if(!ok)throw Error(name)};
 const advance=s=>{for(let i=0;i<s/.04;i++)t.step(.04)};
 const point=(x,y,z,p,dy=0)=>{
   Object.assign(pl,{x,y,z,vx:0,vy:0,vz:0,ground:true,
     yaw:Math.atan2(x-p.x,z-p.z),
     pitch:Math.atan2(p.y+dy-y-1.62,Math.hypot(p.x-x,p.z-z))});
   advance(.18);
 };
 const aim=(o,x,y,z,dy=0)=>{
   point(x,y,z,o.getWorldPosition(new t.THREE.Vector3()),dy);
   assert(t.tgt===o,o.name+' → '+t.tgt?.name);
 };
 advance(.6);
 const keys=Object.values(SRC).filter(s=>/^Key_\d+$/.test(s.n));
 assert(keys.length===15,'key count');
 for(const s of keys)aim(s.o,-6.71,.3,12.75,-.08);
 const guest=t.mkGuest('tour',{x:-5.05,y:.3,z:11.92,st:'desk',hid:0,dk:0,tk:0,want:'dlx',lug:0,t:0});
 advance(.32);
 const desk=()=>{point(-6.72,.3,guest.z,guest,1.21);t.gInteract();advance(.24)};
 desk();assert(guest.tk,'greet');
 aim(SRC.Key_303.o,-6.71,.3,12.75,-.08);
 t.gInteract();advance(.3);desk();
 assert(guest.room===2 && S.rooms[2].by===guest.id && !ME.held,'check-in');
 // Keep the car tests independent of the guest's route.
 for(const id of [guest.id,...guest.co])delete S.guests[id];
 let stops=0;
 for(const l of LIFTS)for(const n of l.floors){
   l.call(n);
   for(let j=0;j<550 && !(l.s.f===n&&l.s.st==='wait');j++)l.step(.04,{powered:true});
   l.view();l.g.updateWorldMatrix(true,true);
   assert(l.s.f===n&&l.s.st==='wait','lift '+l.k+' '+n);
   aim(GX('XOBJ')['Lift'+l.k+'_Button_'+FALL[n].id],l.x,l.s.y,l.dz-1.35);
   stops++;
 }
 const doors=t.acts.filter(o=>/^Fridge_.*_Door/.test(o.name));
 for(const o of doors)o.userData.toggle(true,true);
 advance(1);
 const food=Object.values(SRC).filter(s=>s.n.startsWith('Fridge_'));
 assert(food.length===80,'food count');
 for(const s of food){
   assert(GX('ING')[s.t] && GX('portionsLeft')(s.n)===3,s.n+' stock');
   aim(s.o,s.w.x,4.98,-9.42,.045);
 }
 const egg=SRC.Fridge_Main_1_0;
 const pan=Object.values(t.STAT).find(s=>s.m==='pan');
 for(let i=2;i>=0;i--){
   aim(egg.o,egg.w.x,4.98,-9.42,.045);
   t.gInteract();advance(.2);
   assert(S.items[ME.held]?.t==='egg'&&GX('portionsLeft')(egg.n)===i,'take egg');
   point(-16.38,4.98,pan.z,pan,.1);
   t.gInteract();advance(5.9);
   const plate=GX('HOTS').plates0;
   aim(plate.o,plate.x,4.98,plate.z+1.1);
   t.gInteract();advance(.2);
   point(-16.38,4.98,pan.z,pan,.1);
   t.gInteract();advance(.2);
   assert(S.items[ME.held]?.d.f==='friedegg','serve eggs');
   GX('delItem')(ME.held);
 }
 t.act_('s:'+egg.n);assert(!ME.held,'empty slot');
 return {keys:keys.length,stops,doors:doors.length,food:food.length,servings:3};
}"""

if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.getenv('CHROMIUM'),
            args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        page = browser.new_page(viewport={'width': 768, 'height': 448})
        page.add_init_script("window.__stop=true;localStorage.setItem('oasis_quality','low')")
        page.set_default_timeout(300000)
        page.route('https://**', lambda req: req.abort())
        page.goto(sys.argv[1], wait_until='domcontentloaded')
        page.wait_for_function('!!window.__test?.begin_', timeout=300000)
        print(page.evaluate(CHECK))
        browser.close()
