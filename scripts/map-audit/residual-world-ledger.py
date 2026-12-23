"""Export the actual unmatched-pixel extents and centroids, in game X/Z.
python residual-world-ledger.py docs/map-evidence /tmp/capture <baseline|first-pass|current>
The feature × cell rows are actual sample positions; horizontal residuals are
NOT ΔY, nor are they distances to an inferred physical building.
"""
import sys,json,csv,re
from pathlib import Path
import numpy as np
from PIL import Image
folder=Path(sys.argv[1]);stem=sys.argv[2];tag=sys.argv[3]
f=json.loads((folder/'campus-schematic-features.json').read_text());q=json.loads(Path(stem+'.json').read_text()); names=q['names']
ref=np.asarray(Image.open(folder/'campus-schematic-mask.png'));h,w=ref.shape
def load(k):
 a=np.asarray(Image.open(stem+'-'+k+'.png')).astype(int);ids=a[:,:,0]+256*a[:,:,1];ids[ids>=len(names)]=0;return ids,(a[:,:,2]-128)/2
r,_=load('raw');s,sy=load('mask');i,iy=load('infra');t,gy=load('land')
def named(p,exc='^$'):
 return np.array([bool(re.search(p,n,re.I)) and not bool(re.search(exc,n,re.I)) for n in names])
nat=named('terrain mesh|branchlet|tree|foliage|palm|planted|shrub|fig branch|grass|crown')
furnishing=named('V17 · official parking furnishings|Official lot (?:curb|gardens) [0-9]+|V17 lot tyre [+] shell [0-9]+|Pintu [456] / (metal|round|leaf|enamel lettering)')
ro=named('asphalt|pavement|paving|parking apron|car park|parking ground|tarmac|bitumen|footway|walkway|road deck|route slab|ground markings|sidewalk|roadway|concourse stone|street deck|campus asphalt|motorcycle park','signs|foliage|notices|parking divider|parking.*pier|plinth|screen|palm|branch|V17 · official parking furnishings|Official lot (?:curb|gardens) [0-9]+|V17 lot tyre [+] shell [0-9]+')
road=ro[i]&((t==0)|(iy-gy<2.5))
v={'building':(s!=0)&(t!=0)&(sy-gy>2)&~nat[s]&~furnishing[s],'parking':named('parking|car park|carpark|parked|motorcycle lot','sign|enamel|foliage|notices|screen|divider|palm|branch|furniture|kerb|roof|fixture|parking brake|ticks|V17 · official parking furnishings|Official lot (?:curb|gardens) [0-9]+|V17 lot tyre [+] shell [0-9]+')[i],'water':named('main basin|west basin|swimming water|water surface')[s],'court':named('South Courts|Arena east · courts|playable-surface')[s],'arena':named('Arena|Bayu|Sky Field')[s],'reserve':nat[r],'circulation':road,'link':road}
cells={r['cell']:r['status'] for r in csv.DictReader(open(folder/f'coverage-{tag}-grid.csv'))}
out=[]
for g in csv.DictReader(open(folder/f'coverage-{tag}-gaps.csv')):
 c=g['cell'];cx=(ord(c[0])-65)*50;cy=(int(c[1:])-1)*50
 ix=(slice(cy,cy+50),slice(cx,cx+50));m=(ref[ix]==int(g['id']))&~v[g['kind']][ix]; yy,xx=np.where(m);assert len(xx)==int(g['withoutMatchingEvidence'])
 x=((xx+cx+.5)*1900/w-725)*.34;z=((yy+cy+.5)*1900*963/1496/h-625)*.34
 out.append(dict(cell=c,cellStatus=cells[c],officialFeatureId=g['id'],feature=g['feature'],kind=g['kind'],samples=g['testedSamples'],unmatchedSamples=len(x),evidencePercent=g['percentWithEvidence'],meanUnmatchedX=round(x.mean(),3),meanUnmatchedZ=round(z.mean(),3),minUnmatchedX=round(x.min(),3),maxUnmatchedX=round(x.max(),3),minUnmatchedZ=round(z.min(),3),maxUnmatchedZ=round(z.max(),3)))
with open(folder/f'coverage-{tag}-residual-world-coordinates.csv','w') as src:
 writer=csv.DictWriter(src,fieldnames=out[0]);writer.writeheader();writer.writerows(out)
