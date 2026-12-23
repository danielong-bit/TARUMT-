"""Compare actual desktop Three.js triangle IDs with reference geometry, then tabulate all map cells.
python scripts/map-audit/coverage.py docs/map-evidence /tmp/campus-capture baseline-or-current
"""
from pathlib import Path
from collections import Counter
import sys,re,csv,json,hashlib
import numpy as np
from PIL import Image
folder,stem,tag=Path(sys.argv[1]),sys.argv[2],sys.argv[3]
schema=json.loads((folder/'campus-schematic-features.json').read_text());reference=np.array(Image.open(folder/'campus-schematic-mask.png'));scan=json.loads(Path(stem+'.json').read_text()); names=scan['names']
invalid={}
def layer(k):
 a=np.array(Image.open(stem+'-'+k+'.png')).astype(int);v=a[:,:,0]+256*a[:,:,1]; invalid[k]=int((v>=len(names)).sum());v[v>=len(names)]=0;return v,(a[:,:,2]-128)/2
raw,ry=layer('raw');solid,sy=layer('mask');infra,iy=layer('infra');terrain,gy=layer('land')
if reference.shape!=raw.shape or max(map(int,raw.flatten()))>=len(names):raise ValueError('mismatched domain or invalid mesh ID')
def select(pattern,exclude='^$'):
 return np.array([bool(re.search(pattern,n,re.I)) and not bool(re.search(exclude,n,re.I)) for n in names])
nat=select('terrain mesh|branchlet|tree|foliage|palm|planted|shrub|fig branch|grass|crown')
natR=nat[raw];furnishing=select('V17 · official parking furnishings|Official lot (?:curb|gardens) [0-9]+|V17 lot tyre [+] shell [0-9]+|Pintu [456] / (metal|round|leaf|enamel lettering)');raised=(solid!=0)&(terrain!=0)&(sy-gy>2)&~nat[solid]&~furnishing[solid]
road=select('asphalt|pavement|paving|parking apron|car park|parking ground|tarmac|bitumen|footway|walkway|road deck|route slab|ground markings|sidewalk|roadway|concourse stone|street deck|campus asphalt|motorcycle park','signs|foliage|notices|parking divider|parking.*pier|plinth|screen|palm|branch|V17 · official parking furnishings|Official lot (?:curb|gardens) [0-9]+|V17 lot tyre [+] shell [0-9]+')
lot=select('parking|car park|carpark|parked|motorcycle lot','sign|enamel|foliage|notices|screen|divider|palm|branch|furniture|kerb|roof|fixture|parking brake|ticks|V17 · official parking furnishings|Official lot (?:curb|gardens) [0-9]+|V17 lot tyre [+] shell [0-9]+')
grounds=road[infra] & (terrain==0)|(road[infra] & (iy-gy<2.5))
water=select('main basin|west basin|swimming water|water surface');sports=select('South Courts|Arena east · courts|playable-surface');arena=select('Arena|Bayu|Sky Field')
def pct(a):return round(100*float(a.mean()),1) if a.size else 0.
def top(a,n=4):return '; '.join(f'{names[i]} ({round(100*v/max(1,a.size))}%)' for i,v in Counter(a).most_common(n) if i)
def masked(g,m):return pct(g[m])
features=[]; statusMask=np.zeros_like(reference);rows=[]
for f in schema['features']:
 m=reference==f['id'];kind=f['kind'];n=f['name'];rPct=masked(raised,m);iPct=masked(grounds,m);pPct=masked(lot[infra],m);gPct=masked(natR,m);sPct=masked(sports[solid],m);wPct=masked(water[solid],m)
 if kind=='building':
  relevant=raised; status='physical-overlap' if rPct>=70 else ('partial-overlap' if rPct>10 else 'not-established');reason='Elevated, non-vegetation physical triangles above real terrain; geometry overlap only, not identity, facade, interior or surveyed placement.'
 elif kind=='parking':
  relevant=lot[infra];status='parking-surface-overlap' if pPct>=50 else 'partial-parking-surface' if pPct>=2 else 'parking-not-established';reason='Only named parking surfaces in actual triangle pass qualify. Generic asphalt and signs are not parking. Compare pavedPercentage as secondary evidence.'
 elif kind=='water':
  relevant=water[solid];status='visible-basin' if wPct>=2 else 'not-established';reason='Actual projected basin surface; liner, pool edge, trees or roof may occlude water from above. Not a depth or water-shader likeness test.'
 elif kind=='court':
  relevant=sports[solid];status='court-mesh-overlap' if sPct>=60 else 'partial-court-overlap' if sPct>=2 else 'not-established';reason='Actual named court or its associated shelter projects in official footprint, not a test of individual paint lines or regulations.'
 elif kind=='arena':
  relevant=arena[solid];status='arena-mesh-overlap';reason='Arena group triangles occupy the reference graphic; does not certify architectural shape.'
 elif kind=='reserve':
  relevant=natR;status='intentionally-green';reason='Explicit green polygon, inspected as grass/trees or terrain. Not an unbuilt building lot.'
 elif kind in ['circulation','link']:
  relevant=grounds;status='mixed-pavement-evidence';reason='Mixed undifferentiated 2D road/path network, or dotted connector. No claim about vehicular access, surface identity, grade or route continuity.'
 else:
  relevant=np.zeros_like(raised);status='symbol-only' if kind!='context' else 'external-context';reason='Map text/diagram icon rather than a measured structure; cannot grade an exact physical point from this source.'
 q=pct(relevant[m]);statusMask[m&relevant]=1;rows.append({'id':f['id'],'kind':kind,'name':n,'status':status,'officialSamples':int(m.sum()),'evidencePercent':q,'raisedPercent':rPct,'pavedPercentage':iPct,'specificParkingPercentage':pPct,'exposedSpecificParkingPercentage':masked(lot[raw],m),'terrainOrVegetationTopPercent':gPct,'topActualSolidPrimitives':top(solid[m]),'topActualTransportPrimitives':top(infra[m]),'reason':reason})
def dump(file,records):
 with file.open('w') as h:
  w=csv.DictWriter(h,fieldnames=list(records[0]));w.writeheader();w.writerows(records)
dump(folder/f'coverage-{tag}-features.csv',rows)
cells=[];gaps=[];nvis=np.isin(reference,[f['id'] for f in schema['features'] if f['kind'] not in ['context','transit','gate','symbol']]);H,W=raw.shape
for j in range(0,H,50):
 for k in range(0,W,50):
  ix=(slice(j,j+50),slice(k,k+50));c=reference[ix];N=int(c.size);mapped=int((c!=0).sum()); eligible=int(nvis[ix].sum());good=int((statusMask[ix].astype(bool)&nvis[ix]).sum())
  for fid in np.unique(c[c!=0]):
   ff=schema['features'][int(fid)-1]; where=c==fid; sampled=int(where.sum());hit=int(statusMask[ix][where].sum())
   if ff['kind'] in ['context','transit','gate','symbol']:continue
   if 0<hit<sampled or hit==0:
    gaps.append({'cell':f'{chr(65+k//50)}{1+j//50:02}', 'id':int(fid),'feature':ff['name'],'kind':ff['kind'],'testedSamples':sampled,'withoutMatchingEvidence':sampled-hit,'percentWithEvidence':round(100*hit/sampled,1),'scope':'sample misses; review locally before moving or adding anything'})
  ii=sorted(i for i in np.unique(c).tolist() if i);featureNames=[schema['features'][i-1]['name'] for i in ii];cells.append({'cell':f'{chr(65+k//50)}{1+j//50:02}', 'gridDiagramX':k*2,'gridDiagramY':round(j*1900*963/1496/H,2),'sampleCount':N,'officialSamples':mapped,'unlabelledSamples':N-mapped,'eligibleSamples':eligible,'evidenceSamples':good,'status':('no-mapped-feature' if not mapped else 'symbol/context only' if not eligible else 'partial-or-conflicting' if good/eligible<.70 else 'sampled-overlap'),'features':'; '.join(featureNames)})
dump(folder/f'coverage-{tag}-grid.csv',cells);dump(folder/f'coverage-{tag}-gaps.csv',sorted(gaps,key=lambda k:-k['withoutMatchingEvidence']));stats={'capture':tag,'nonMeshPixelsDiscarded':invalid,'officialSamplesWithTerrainBelowPercent':masked(terrain>0,reference>0),'totalCells':len(cells),'cellStatus':dict(Counter(g['status'] for g in cells)),'featureStatus':dict(Counter(r['status'] for r in rows)),'categories':dict(Counter(f['kind'] for f in schema['features'])),'allPixels':H*W,'officialPixels':int((reference>0).sum()),'presentCommonMeshesSubmitted':scan['meshes'],'maskedParkingGroundMeshes':scan.get('maskedTerrainMeshes',0),'parkingGroupsWithVisibleSpecificSurface':sum(r['kind']=='parking' and r['exposedSpecificParkingPercentage']>=2 for r in rows),'uniqueMeshMaterialSignatures':len(names)-1,'featureCount':len(rows),'additionalNongeographicSymbols':len(schema.get('annotationSymbols',[])),'sourcePdfSha256':schema['pdfSha256'],'sourceMaskSha256':hashlib.sha256((folder/'campus-schematic-mask.png').read_bytes()).hexdigest()}
(folder/f'coverage-{tag}-summary.json').write_text(json.dumps(stats,indent=2)+'\n');print(json.dumps(stats))
