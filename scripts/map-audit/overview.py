"""Make a schematic QC map, not a screenshot or a survey. Input is the captured CSV grid and PDF-based mask only."""
from pathlib import Path
import sys,csv,json
import numpy as np
from PIL import Image,ImageDraw,ImageFont
base=Path(sys.argv[1]);out=Path(sys.argv[2]);tags=sys.argv[3:5] or ['baseline','current'];titles=sys.argv[5:7] or ['Before registered parking','Current scene'];assert len(tags)==len(titles)==2;meta=json.loads((base/'campus-schematic-features.json').read_text());mask=np.array(Image.open(base/'campus-schematic-mask.png'));fig=Image.new('RGB',(1478,626),'#f6f6ef');dr=ImageDraw.Draw(fig)
def font(x):
 try:return ImageFont.truetype('DejaVuSans.ttf',x)
 except OSError:return ImageFont.load_default()
dr.text((24,16),'TAR UMT Kuala Lumpur | physical map coverage',font=font(28),fill='#183c34');dr.text((26,56),'Every cell is sampled. Colours measure actual model overlap with the official diagram, not realism or walkability.',font=font(16),fill='#415550')
colors={'no-mapped-feature':(238,238,229),'symbol/context only':(209,214,218),'partial-or-conflicting':(237,176,109),'sampled-overlap':(106,176,149)}
for n,key in enumerate(tags):
 rows=list(csv.DictReader((base/f'coverage-{key}-grid.csv').open()));x=21+738*n;y=132;img=Image.new('RGB',(950,612));g=ImageDraw.Draw(img)
 for r in rows:
  c=r['cell'];a=(ord(c[0])-65)*50;b=(int(c[1:])-1)*50;g.rectangle((a,b,a+49,b+49),fill=colors[r['status']]);g.rectangle((a,b,a+49,b+49),outline='#d5d9cb',width=1)
 arr=np.array(img);baseMask=mask>0;arr[~baseMask]=np.round(arr[~baseMask]*.40+np.array([245,245,238])*.60).astype(np.uint8);arr[baseMask]=(arr[baseMask]*.93).astype(np.uint8)
 img=Image.fromarray(arr).resize((690,444),Image.Resampling.LANCZOS);fig.paste(img,(x+25,y));g=ImageDraw.Draw(fig)
 g.text((x,91),f'{n+1}. '+titles[n],font=font(19),fill='#183c34')
 for k in range(19):g.text((x+26+(k+.5)*690/19,y-16),chr(65+k),anchor='ma',font=font(10),fill='#52615c')
 for k in range(13):g.text((x+16,y+min((k*50+18)*444/612,442)),str(k+1),anchor='ma',font=font(9),fill='#52615c')
for i,(key,color) in enumerate(colors.items()):
 xx=24+i*354;dr.rectangle((xx,598,xx+18,614),fill=color); lbl={'sampled-overlap':'>=70% overlap in eligible samples','partial-or-conflicting':'<70% or conflicting samples','symbol/context only':'Only a symbol / context','no-mapped-feature':'No explicitly mapped feature'}[key];dr.text((xx+24,597),lbl,font=font(14),fill='#24463c')
out.parent.mkdir(exist_ok=True,parents=True);fig.save(out,optimize=True)
