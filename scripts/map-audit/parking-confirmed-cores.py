"""Audit three conservatively restored, previously bare campus hardstands.
Usage: python parking-confirmed-cores.py <docs/map-evidence> <before capture stem> <after capture stem>
Requires capture.cjs outputs from the earlier and finished THREE.WebGLRenderer scenes.
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
evidence,old,new=Path(sys.argv[1]),sys.argv[2],sys.argv[3]
features=json.loads((evidence/'campus-schematic-features.json').read_text())
ref=np.asarray(Image.open(evidence/'campus-schematic-mask.png'));h,w=ref.shape
v,u=np.mgrid[:h,:w];u=(u+.5)*1900/w;v=(v+.5)*1900*963/1496/h
# Registered PDF paths; rectangles are only the game cores, NOT complete parcel extents.
repairs=[(3,[427,693,491,713]),(171,[397,831,419,907]),(174,[773,293,845,387])]
def capture(stem):
 scan=json.loads(Path(stem+'.json').read_text());names=scan['names']
 def read(key):
  p=np.asarray(Image.open(stem+'-'+key+'.png')).astype(int)
  ids=p[:,:,0]+256*p[:,:,1];assert ids.shape==ref.shape and ids.max()<len(names)
  return ids
 return names,read('raw'),read('mask'),read('infra')
a,ar,am,ai=capture(old);b,br,bm,bi=capture(new)
records=[]
for seq,box in repairs:
 f=next(f for f in features['features'] if f.get('pdfPaths')==[seq]);a0,b0,a1,b1=box
 core=(u>=a0)&(u<=a1)&(v>=b0)&(v<=b1);r=ref==f['id'];n=int(core.sum())
 assert n>300 and np.all(r[core]),'core outside official parcel'
 was_soil=int(sum('laterite' in a[i] for i in ar[core]));old_trans=int((ai[core]!=0).sum());old_solid=int((am[core]!=0).sum())
 assert was_soil==n and old_trans==old_solid==0,'occupied geometry before repair'
 parking_name='Registered parking asphalt / classified active material';assert b[1]==parking_name and a[1]==parking_name
 exp=int((br[core]==1).sum());old_park=int((ar[core]==1).sum())
 # Exactly-on-the-line samples belong to both adjacent polygons in an
 # inclusive census, whereas the filtered shader may own zero, one or both.
 # Keep their numbers; require every STRICT interior sample to be visible.
 interior=(u>a0)&(u<a1)&(v>b0)&(v<b1)
 ni=int(interior.sum());ei=int((br[interior]==1).sum())
 assert old_park==0 and ni>300 and ei==ni, f'interior was not fully visible: {seq}: {ei}/{ni}'
 assert np.all(((u==a0)|(u==a1)|(v==b0)|(v==b1))[core&(br!=1)]), 'unexplained interior residue'
 records.append(dict(path=seq,name=f['name'],diagramCore=box,worldBounds=[round((k-base)*.34,3) for k,base in zip(box,[725,625,725,625])],
                     areaInWorldUnitsSquared=round((a1-a0)*(b1-b0)*.34**2,4),samples=n,baselineExposedSoil=was_soil,baselineOtherSolid=old_solid,baselineTransport=old_trans,baselineVisibleRegisteredParking=old_park,finalVisibleRegisteredParking=exp,finalPercent=round(100*exp/n,2),strictInteriorSamples=ni,strictInteriorVisible=ei,inclusiveMissingOnPolygonBoundary=n-exp))
print(json.dumps(dict(method='Matched full-scene exposed triangle/material ID at each raster sample, official PDF sheet page 1; conservative cropped portion, not full parcel.',inputs={'officialPdfSha256':features['pdfSha256']},repairs=records),ensure_ascii=False,indent=2))
