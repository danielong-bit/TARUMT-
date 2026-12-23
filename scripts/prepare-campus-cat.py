"""Private demo: compact supplied CC BY-NC-SA Munchkin Cat with sampled original animation."""
import copy, io, json, struct, sys
import numpy as np
from PIL import Image
src,dst=sys.argv[1:3]
with open(src,'rb') as f:
    h=f.read(20); doc=json.loads(f.read(struct.unpack_from('<I',h,12)[0])); f.read(8); raw=f.read()
out=copy.deepcopy(doc)
out['accessors']=[];out['bufferViews']=[];out['buffers']=[{'byteLength':0}]
bin=bytearray(); remap={}
def view(data,orig=None):
    bin.extend(b'\0'*(-len(bin)%4));idx=len(out['bufferViews'])
    v={'buffer':0,'byteOffset':len(bin),'byteLength':len(data)}
    if orig and 'target' in orig:v['target']=orig['target']
    out['bufferViews'].append(v);bin.extend(data);return idx
def arr(i):
    a=doc['accessors'][i]; v=doc['bufferViews'][a['bufferView']]
    n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
    dtype={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']]
    return np.frombuffer(raw,dtype,a['count']*n,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],n)
def access(a,data,target=None):
    a=copy.deepcopy(a);a.pop('byteOffset',None);a.pop('sparse',None)
    a['bufferView']=view(data,{'target':target} if target else None);idx=len(out['accessors']);out['accessors'].append(a);return idx
def old(i):
    if i not in remap:
        a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']]
        remap[i]=access(a,arr(i).tobytes(),v.get('target'))
    return remap[i]
# Keep 40 actual source poses plus an original base keyframe. Linear interpolation
# between source frames; no invented bones or synthetic walking.
frames=[1]+list(range(8,312,8))+[311]; frames=sorted(set(frames))
for mi,m in enumerate(out['meshes']):
    prev=doc['meshes'][mi]; m['weights']=[0.]*len(frames)
    if 'extras' in m and 'targetNames' in m['extras']:m['extras']['targetNames']=[f'frame_{f}' for f in frames]
    for p,o in zip(m['primitives'],prev['primitives']):
        p['attributes']={k:old(i) for k,i in o['attributes'].items()};p['indices']=old(o['indices'])
        p['targets']=[{k:old(a) for k,a in o['targets'][f-1].items()} for f in frames]
for a,oa in zip(out['animations'],doc['animations']):
    for s,os in zip(a['samplers'],oa['samplers']):
        times=arr(os['input']).ravel()
        if len(times)==1:
            s['input']=old(os['input']);s['output']=old(os['output']);continue
        take=[0]+frames;ts=times[take].astype('<f4');ww=np.zeros((len(take),len(frames)),dtype='<f4')
        for i in range(len(frames)):ww[i+1,i]=1
        s['input']=access({'componentType':5126,'count':len(ts),'type':'SCALAR','min':[float(ts.min())],'max':[float(ts.max())]},ts.tobytes())
        s['output']=access({'componentType':5126,'count':ww.size,'type':'SCALAR'},ww.tobytes())
    a['name']='Original sit and groom'
for im,oi in zip(out['images'],doc['images']):
    v=doc['bufferViews'][oi['bufferView']];data=raw[v['byteOffset']:v['byteOffset']+v['byteLength']]
    image=Image.open(io.BytesIO(data));image.thumbnail((1024,1024),Image.Resampling.LANCZOS)
    stream=io.BytesIO()
    if image.mode=='RGBA':image.save(stream,'PNG',optimize=True);im['mimeType']='image/png'
    else:image.convert('RGB').save(stream,'JPEG',quality=88,optimize=True);im['mimeType']='image/jpeg'
    im['bufferView']=view(stream.getvalue())
# The metadata, author, source, and original license stay intact.
out['asset']['extras']['adaptation']='Texture resolution 1024; sampled morph frames, original animation and geometry retained. CC BY-NC-SA 4.0.'
out['buffers'][0]['byteLength']=len(bin); bin.extend(b'\0'*(-len(bin)%4))
js=json.dumps(out,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
with open(dst,'wb') as f:
    f.write(struct.pack('<III',0x46546c67,2,12+8+len(js)+8+len(bin)));f.write(struct.pack('<II',len(js),0x4e4f534a));f.write(js);f.write(struct.pack('<II',len(bin),0x004e4942));f.write(bin)
print(f'{len(frames)} sampled pose targets, {len(bin)} buffer bytes')
