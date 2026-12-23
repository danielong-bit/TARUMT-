"""Regenerate official census from a user-supplied original PDF, never from game data.
Usage: python scripts/map-audit/reference.py /path/to/KLCampusMap.pdf docs/map-evidence
Dependencies (QA only): PyMuPDF, Pillow, NumPy. Rendered atlas intentionally omits signage/text content.
"""
import sys,json,hashlib
from pathlib import Path
import fitz,numpy as np
from PIL import Image,ImageDraw
pdf,out=Path(sys.argv[1]),Path(sys.argv[2]);out.mkdir(exist_ok=True,parents=True)
doc=fitz.open(pdf);pg=doc[0];W,H=pg.rect.width,pg.rect.height
if (W,H)!=(1496,963):raise ValueError('Template requires 27 July 2026 TAR UMT KL map edition; audit revisions independently')
draw={x['seqno']:x for x in pg.get_drawings()};records=[];fitz.TOOLS.set_aa_level(0)
data="""circulation | White road and path network (mixed, not road-type evidence) | 1 2 25 27 28 29
link | Dotted mapped link network (not surveyed walkway widths) | 26
reserve | Central green tract | 190
parking | Block C / B lot | 3
parking | Northern staff parking | 23
parking | Gate 1 west / TTSS lot | 171
parking | Pool / UA west lot | 174
parking | UA south lot | 180
parking | East inner-west lot | 185
parking | East outer lot | 192 193
parking | Southeast motorcycle lot | 195
parking | Northwest / Block K lot | 354
parking | East inner-east lot | 356
parking | Library east / staff lot | 602
parking | D / PA staff lot | 891
parking | C east pocket | 894
parking | D east pocket | 896
building | SA | 32
building | SB | 36 38
building | SC / Casuarina | 30
building | SD | 40
building | SE | 41
building | SF | 42
building | SG | 34
building | DK ABC / ABD | 44 45 46
building | DK ABA / ABB | 47 48 49
building | DK ABE / ABF | 62 63 64
building | CITC and FM Cafe | 50 52 54 56
building | Sports Complex UA | 58 60
water | Main swimming pool | 65
water | Learner pool | 66
building | Heritage Kitchen / east clubhouse arm | 67
building | Club House west arm | 68
building | Fern House / Z main and return | 69 70 71
building | Block Y | 72 74
building | Block X | 76
building | DK E | 78
building | Block W | 80
building | Block V | 82 83 84 86
building | DK C and DK D | 88 89 90
building | DK Y | 91
building | DK X | 93
building | DK W | 95
building | DK Z | 124
building | DK B | 126
building | DK A | 161
building | DK 2 | 108
building | DK 6 | 110
building | DK 7 | 112
building | DK 1 | 114
building | DK 4 | 116
building | DK 3 | 118
building | DK 5 | 120
building | DK 8 | 122
building | Block M | 128 130 144 145
building | Block K | 132 133
building | Block G / Red Bricks | 134 136
building | Block A / KKB | 138
building | Block N | 140 142
building | Block R | 146 148 150 151
building | Block Q | 152 154 156 157
building | Block P | 158
building | Block L / Yum Yum | 163 165 167
building | Block B | 169
building | Block S | 173
building | Library | 340 343 346 349 352
building | TTSS / west tower | 361
building | DTAR / Block T | 363 365 367 369 371 373
building | PA | 448 450 452 453
building | Block D | 464 466 468
building | Block C | 474 476 478
building | CECE / Taska and Tadika | 512 514 516
building | VTAR Institute | 533 535 537 539 541
building | Block H / CPUS | 714 715 716 718
building | Central Hostel | 211
court | West full basketball | 97
court | North volleyball | 835
court | South volleyball | 829
court | West 3x3 | 841
court | Gate 1 east basketball | 863
court | North pickleball | 773
court | Centre pickleball | 790
court | South pickleball | 807
court | Futsal / netball | 822
symbol | Rimba named square | 493
gate | Gate 1 (text area) | 760
gate | Gate 2 (text area) | 757
gate | Gate 3 (text area) | 763
gate | Gate 4 (text area) | 748
gate | Gate 5 (text area) | 743
gate | Gate 6 (text area) | 751
gate | Gate 7 (text area) | 745
transit | KL LRT bus stop symbol east of Arena | 880
transit | South bus stops 1-5 symbols | 881 882 883 884 885
context | LRT corridor line off campus | 14 15"""
for ix,seq in enumerate([213,215,229,225,221,217,209,227,223,219]):data+=f'\nbuilding | Hostel wing {ix+1} | {seq}'
ops=fitz.open();page=ops.new_page(width=W,height=H)
def emit(d,g):
 s=page.new_shape()
 for op in d['items']:
  if op[0]=='l':s.draw_line(op[1],op[2])
  elif op[0]=='c':s.draw_bezier(*op[1:])
  elif op[0]=='re':s.draw_rect(op[1])
  else:raise ValueError('unhandled PDF op '+op[0])
 s.finish(width=0,color=None,fill=(g,),even_odd=d['even_odd'],closePath=d['closePath']);s.commit()
for line in data.splitlines():
 kind,name,refs=map(str.strip,line.split('|')); ids=list(map(int,refs.split()));i=len(records)+1;boxes=[draw[j]['rect'] for j in ids]
 box=(min(r.x0 for r in boxes),min(r.y0 for r in boxes),max(r.x1 for r in boxes),max(r.y1 for r in boxes))
 rec={'id':i,'kind':kind,'name':name,'pdfPaths':ids,'pdfBounds':[round(k,3) for k in box]};records.append(rec)
 if kind in ['gate','symbol','transit']: # Symbolic vicinity, no physical-footprint evidence.
  for r in boxes:page.draw_rect(r,fill=(i/255,),color=None,width=0)
 else:
  for j in ids:emit(draw[j],i/255)
# Arena is artwork; use only the contiguous colored arena-track graphic, no gray label rectangles or external road.
Wout=950;Hout=round(Wout*H/W);wScale=Wout/W
pm=page.get_pixmap(matrix=fitz.Matrix(wScale,wScale),colorspace=fitz.csGRAY,alpha=False);mask0=np.frombuffer(pm.samples,np.uint8).reshape(pm.height,pm.width).copy()[:Hout,:Wout]
# A blank page is white, not a classified surface; avoid mixing edge pixels into feature IDs.
mask0[mask0>len(records)]=0
a=pg.get_pixmap(matrix=fitz.Matrix(wScale,wScale),alpha=False);rgb=np.frombuffer(a.samples,np.uint8).reshape(a.height,a.width,a.n)[:Hout,:Wout,:3].astype(int)
i=len(records)+1
# Restricted region measured from the rendered diagram (1800px reference). Track/grass only; omit its white text and intentional holes.
yy,xx=np.mgrid[:Hout,:Wout]; col=(rgb[:,:,0]>rgb[:,:,1]+20)&(rgb[:,:,0]>rgb[:,:,2]+15)|(rgb[:,:,0]>120)&(rgb[:,:,1]>135)&(rgb[:,:,2]<135)|(rgb[:,:,2]>rgb[:,:,0]+12)&(rgb[:,:,2]>rgb[:,:,1]+8)
region=(((xx*1800/Wout-686)-.14*(yy*1800/Wout-595))/96)**2+((yy*1800/Wout-595)/150)**2<1
mask0[region&col&(mask0==0)]=i
records.append({'id':i,'kind':'arena','name':'Arena illustrated track and pitch','pdfImage':3,'pdfBounds':[485,375,653,610]})
if set(np.unique(mask0))!=set(range(1,len(records)+1))|{0}:raise ValueError('A registered feature disappeared in extracted mask')
Image.fromarray(mask0).save(out/'campus-schematic-mask.png',optimize=True)
(out/'campus-schematic-features.json').write_text(json.dumps({'source':'KLCampusMap (2).pdf, p. 1, modification date 2026-07-27','pdfSha256':hashlib.sha256(pdf.read_bytes()).hexdigest(),'pdfSize':[W,H],'resolution':[Wout,Hout],'diagramWidth':1900,'features':records,'annotationSymbols': [{'type':typ,'pdfPath':seq,'pdfCenter':[round((draw[seq]['rect'].x0+draw[seq]['rect'].x1)/2,3),round((draw[seq]['rect'].y0+draw[seq]['rect'].y1)/2,3)],'status':'semantic-only, not a building or surveyed equipment location'} for typ,seqs in [('AED',[918,923,934,939,944,955]),('assembly',[977,994,1011,1028,1045,1062,1079,1096,1113,1130,1147,1164,1181,1198,1215,1232,1249])] for seq in seqs]},indent=1)+'\n')
print(len(records),'features',len(records)-len(set(q['id'] for q in records)),'duplicates')
