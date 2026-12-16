from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
from sys import argv
root=Path(argv[1])
W=1920
def ff(name,size):return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVu'+name+'.ttf',size)
def title(h,hh,sub):
 im=Image.new('RGB',(W,h),'#131b1e'); d=ImageDraw.Draw(im)
 d.text((48,36),hh,font=ff('Serif',56),fill='#f9e9cd')
 d.text((52,111),sub,font=ff('Sans',23),fill='#c1cdc7')
 return im,d
def panel(im,d,i,y,cap,source,h=493):
 x=48+i*924;w=900
 d.text((x,y),cap,font=ff('Sans-Bold',21),fill='#ead7b7')
 img=Image.open(source).convert('RGB'); img.thumbnail((w,h),Image.Resampling.LANCZOS)
 d.rectangle((x,y+38,x+w,y+38+h),fill='#1d2b30')
 im.paste(img,(x+(w-img.width)//2,y+38+(h-img.height)//2))
im,d=title(1877,'TAR UMT  /  What changed in V5','The real reference at top left is a different lens. Both Bayu Walk game views share camera and lens.')
panel(im,d,0,164,'01   /   GATE 1 · REAL PHOTO',root.parent/'tar-v3'/'refs'/'ground.jpg')
panel(im,d,1,164,'02   /   GATE 1 · V5 REAL-TIME 3D',root/'proof-v5'/'gate-match.jpg')
panel(im,d,0,721,'03   /   BAYU WALK · V4',root/'proof-v4'/'bayu.jpg')
panel(im,d,1,721,'04   /   BAYU WALK · V5',root/'proof-v5'/'bayu.jpg')
panel(im,d,0,1278,'05   /   AFTERMATH · SHAFTS THROUGH THE ARENA',root/'proof-v5'/'colonnade.jpg')
panel(im,d,1,1278,'06   /   GATE 3 · TAMAN MELATI APPROACH',root/'proof-v5'/'melati.jpg')
d.text((50,1841),'01: Aiweny / Wikimedia Commons, CC BY-SA 4.0, resized only. All remaining frames are from the actual game.',font=ff('Sans',20),fill='#b8c4bc')
im.save(root/'delivery'/'TAR-UMT-V5-Photo-and-Gameplay.jpg',quality=90,optimize=True)
im,d=title(714,'TAR UMT  /  After the rain','Real-time 3D inside Gate 1 and Bayu Walk, Aftermath. Compare with the original mood target separately.')
panel(im,d,0,157,'GATE 1 · GUARD BOOTH',root/'proof-v5'/'gate-after.jpg',492)
panel(im,d,1,157,'BAYU WALK · EAST SIDE OF THE ATRIUM',root/'proof-v5'/'bayu-after.jpg',492)
im.save(root/'delivery'/'TAR-UMT-V5-Aftermath.jpg',quality=91,optimize=True)
