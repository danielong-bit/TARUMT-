from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
root=Path(__file__).resolve().parents[1]
shared=root.parent
font=lambda n,s='Sans':ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVu'+s+'.ttf',n)
im=Image.new('RGB',(1690,1148),'#131d22');d=ImageDraw.Draw(im)
d.text((42,29),'TAR UMT  /  Gate 1 in context',font=font(61,'Serif'),fill='#f4e5cc')
d.text((45,106),'The real reference and the walkable game. Camera lenses differ.',font=font(26),fill='#a9bfbd')
panels=[
 ('01  /  2026 REFERENCE PHOTO',shared.parent/'tar-v3/refs/ground.jpg'),
 ('02  /  OLDER EXTERIOR BUILD',shared/'proof-final-relit/gate-match.jpg'),
 ('03  /  NEW WALKABLE GATE 1',root/'final-shots/gate-day.jpg'),
 ('04  /  SAME PLACE · AFTERMATH',root/'final-shots/gate-night.jpg')]
for i,(label,path) in enumerate(panels):
 x=44+(i%2)*821;y=161+(i//2)*478
 d.text((x,y),label,font=font(25,'Sans-Bold'),fill='#e9d5b2')
 z=Image.open(path).convert('RGB');z.thumbnail((781,427))
 d.rectangle((x,y+39,x+781,y+39+427),fill='#1e3038')
 im.paste(z,(x+(781-z.width)//2,y+39+(427-z.height)//2))
d.text((45,1110),'Real photo: Aiweny / Wikimedia Commons, CC BY-SA 4.0. All other panels are live WebGL captures.',font=font(22),fill='#aac0bd')
im.save(root/'TAR-UMT-Gate1-In-Game-Comparison.jpg',quality=92,optimize=True)
