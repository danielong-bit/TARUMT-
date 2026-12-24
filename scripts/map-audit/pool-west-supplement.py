"""Verify a separate, previously exposed bare-soil core in official parcel 174.
Usage: python scripts/map-audit/pool-west-supplement.py EVIDENCE BEFORE_STEM AFTER_STEM
Do not change the reference mask, threshold, existing polygon or traffic layout.
"""
import json, sys, hashlib
from pathlib import Path
import numpy as np
from PIL import Image
folder,before,after=Path(sys.argv[1]),sys.argv[2],sys.argv[3]
schema=json.loads((folder/'campus-schematic-features.json').read_text())
reference=np.asarray(Image.open(folder/'campus-schematic-mask.png')); h,w=reference.shape
v,u=np.mgrid[:h,:w];u=(u+.5)*1900/w;v=(v+.5)*1900*963/1496/h
box=[745,331,767,407]
core=(u>box[0])&(u<box[2])&(v>box[1])&(v<box[3]); count=int(core.sum())
assert count==380
feature=next(f for f in schema['features'] if f.get('pdfPaths')==[174]);assert np.all(reference[core]==feature['id'])
def capture(stem):
 names=json.loads(Path(stem+'.json').read_text())['names'];layers=[]
 for key in ('raw','mask','infra'):
  a=np.asarray(Image.open(stem+'-'+key+'.png')).astype(int);ids=a[:,:,0]+256*a[:,:,1];assert ids.shape==reference.shape and ids.max()<len(names);layers.append(ids)
 return names,*layers
old,a,b,c=capture(before);new,d,e,f=capture(after)
assert old[1]==new[1]=='Registered parking asphalt / classified active material'
soil=int(sum('laterite' in old[i] for i in a[core])); assert soil==count and not np.any(b[core]) and not np.any(c[core]),'before core is not unobstructed soil'
visible=int((d[core]==1).sum()); assert visible==count,'some after samples are not exposed parking'
print(json.dumps({'sourcePdfSha256':schema['pdfSha256'],'sourceMaskSha256':hashlib.sha256((folder/'campus-schematic-mask.png').read_bytes()).hexdigest(),'sourcePath':174,'diagramBounds':box,'gameMetres2':round((box[2]-box[0])*(box[3]-box[1])*.34**2,3),'strictInteriorSamples':count,'beforeExposedSoil':soil,'beforeOtherSolid':int((b[core]!=0).sum()),'beforeTransport':int((c[core]!=0).sum()),'afterExposedParking':visible,'allVisible':True,'scope':'Unmarked supplemental physical asphalt, not surveyed actual bays or new road entry.'},indent=2))
