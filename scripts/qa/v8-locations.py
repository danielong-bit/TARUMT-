"""Run CHROMIUM_PATH=/path/to/chromium python scripts/qa/v8-locations.py path/to/qa.html.
Requires Playwright for Python and a packed build with __QA__ enabled.
Probes real collision supports, not graphical fidelity or full navigation.
"""
import json
import os
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright


PROBE = """() => {
 const game=window.__campus, mover=window.__audit.mover;
 game.freeze();
 const nodes=game.arrivals(),gate=nodes.find(n=>n.key==='gate-1');
 const errors=[],reports=[];
 const required=['gate-1','arena-sign','library','rimba','dk2','dk6','sc-tutorial',
  'block-a','block-b','block-c','yum-yum','round-tables','citc','citc-gallery',
  'bus-bay-2','hostel','pool-parking'];
 for(const key of required)if(!nodes.some(n=>n.key===key))errors.push('missing '+key);
 // Probe the same boarding strip at each numbered bay, in addition to the map pin.
 for(let n=1;n<=5;n++)nodes.push({key:'bay-'+n,x:-78.74,z:79.56+(n-3)*7.48,supportId:'ground',yaw:0});
 for(const era of [0,1]){
  game.still(gate.x,gate.z,gate.yaw,gate.pitch,era,480,270,gate.supportId);
  if(game.state().blend!==era)throw Error('timeline failed to settle');
  const year=2026+100*era;
  for(const {key,x,z,supportId,yaw,ready} of nodes){
   const row={year,key,ready,placed:game.teleport(x,z,supportId,1.76),paths:0,checks:0};
   reports.push(row);
   if(!row.placed){errors.push(year+' blocked placement '+key);continue;}
   if(ready===false)errors.push(year+' unready arrival '+key);
   const start=game.state();
   // The live QA movement hook includes the bus, while the radial
   // probes below exercise static collision sliding without moving NPCs.
   game.move(-.25*Math.sin(yaw),-.25*Math.cos(yaw));
   const end=game.state();
   row.forward=Math.round(Math.hypot(end.x-x,end.z-z)*1000)/1000;
   if(!mover.open(end.x,end.y,end.z))errors.push(year+' blocked endpoint '+key);
   for(let i=0;i<8;i++){
    const a=yaw+i*Math.PI/4,dx=-Math.sin(a)/24,dz=-Math.cos(a)/24;
    const p={x,y:start.y,z,supportId,bodyHeight:1.76};
    const support=mover.field.at(x,z).find(s=>s.id===supportId);
    p.groundSkin=support.groundSkin||0;
    for(let j=0;j<36;j++){
     const prev=p.y;
     mover.move(p,dx,dz,1/120,null,true);
     row.checks++;
     if(!mover.open(p.x,p.y,p.z)||p.y-prev>.23501||prev-p.y>.25501||
       !mover.field.at(p.x,p.z).some(s=>s.id===p.supportId&&Math.abs(s.y-p.y)<.0001)){
      errors.push(year+' invalid support '+key+' direction '+i);break;
     }
    }
    if(Math.hypot(p.x-x,p.z-z)>.4)row.paths++;
   }
   if(!row.paths)errors.push(year+' trapped '+key);
  }
 }
 return {reports,errors};
}"""


def run(path):
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),
                                     args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        page = browser.new_page(viewport={'width': 480, 'height': 270}, has_touch=True)
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.on('console', lambda msg: errors.append(msg.text[:500]) if msg.type == 'error' else None)
        page.goto(path.resolve().as_uri() + '?qa&stills&autostart=1', timeout=180000)
        page.wait_for_function('!!window.__campus', timeout=180000)
        result = page.evaluate(PROBE)
        result['errors'].extend(errors)
        browser.close()
        print(json.dumps(result, indent=2))
        return int(bool(result['errors']))


if __name__ == '__main__':
    sys.exit(run(Path(sys.argv[1])))
