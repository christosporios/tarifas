# The houses that the map of Κηφισιά, Εκάλη and Πέραμα lacks: tools/suburbs-houses.json.gz, each [x, z, x, z, ...] in metres of the map. Run once; the map is made from the result.
#   python3 tools/suburbs-houses.py <dir>        (shapely, numpy, pillow)
# <dir> has kif_b.json and per_b.json, the buildings of Overture Maps there ([{s: source, g: GeoJSON}]; OpenStreetMap and Microsoft ML Buildings, ODbL), geo.json (the corners of 10 km of the map in degrees),
# zones.json (tools/suburbs.json) and map.json, the pieces as they are: {name: {ox, oz, h: [{r: rings}], L: {layer: [corners, triangles]}}}.
# Microsoft's list takes swimming pools, ships, shadows and hedges for houses. So each outline is looked at on the satellite photos of Esri (World Imagery), and only what is no blue, no green and no darkness stays.
import sys
W = sys.argv[1].rstrip('/') + '/'

# 1. what the map lacks
import json,numpy as np,collections
from shapely.geometry import Polygon,shape,Point
from shapely.ops import unary_union
from shapely.strtree import STRtree
from shapely.affinity import affine_transform
M=json.load(open(W+'map.json'));Z=json.load(open(W+'zones.json'));g=json.load(open(W+'geo.json'))
ax=10000/(g['x1']-g['x0']);bx=-g['x0']*ax;az=10000/(g['z1']-g['z0']);bz=-g['z0']*az
T=lambda s:affine_transform(s,[ax,0,0,az,bx,bz])
zn={k:Polygon(Z[k]).buffer(0) for k in('kifisia','ekali','perama')}
H=[Polygon(h['r'][0]).buffer(0) for c in M.values() for h in c['h'] if len(h['r'][0])>2]
t=STRtree(H)
out={}
for k in('kif','per'):
    C=collections.Counter();new=[]
    for b in json.load(open(W+f'{k}_b.json')):
        p=T(shape(b['g'])).buffer(0);c=p.centroid
        z=next((n for n,q in zn.items() if q.contains(c)),None)
        if not z or p.area<1: continue
        ov=sum(H[i].intersection(p).area for i in t.query(p))/p.area
        m=ov>.15
        C[z,b['s'],'there' if m else 'missing']+=1
        if not m: new.append((z,b['s'],p))
    print(k,dict(C));
    for z in zn:
        a=[p.area for q,s,p in new if q==z]
        if a: print(z,len(a),np.percentile(a,[10,50,90]),sum(x>40 for x in a))
    out[k]=[(z,s,[list(map(lambda v:round(v,2),q)) for q in p.exterior.coords[:-1]]) for z,s,p in new if p.geom_type=='Polygon']
json.dump(out,open(W+'new.json','w'))

# 2. clear of streets and other houses, and how it looks from the air
import json,math,os,numpy as np,urllib.request,concurrent.futures as F,collections
from PIL import Image,ImageDraw
from shapely.geometry import Polygon,Point
from shapely.strtree import STRtree
from shapely.ops import unary_union
g=json.load(open(W+'geo.json'));M=json.load(open(W+'map.json'));Z=json.load(open(W+'zones.json'))
N=2**18*256
lon=lambda x:g['x0']+x*(g['x1']-g['x0'])/1e4;lat=lambda z:g['z0']+z*(g['z1']-g['z0'])/1e4
PX=lambda x:(lon(x)+180)/360*N;PY=lambda z:(1-math.asinh(math.tan(math.radians(lat(z))))/math.pi)/2*N
new=[(s,Polygon(r)) for L in json.load(open(W+'new.json')).values() for z,s,r in L]
ek=Polygon(Z['ekali']);zn={'ekali':ek.buffer(0),'kifisia':Polygon(Z['kifisia']).buffer(0),'perama':Polygon(Z['perama']).buffer(0)}
H=[Polygon(h['r'][0]).buffer(0) for c in M.values() for h in c['h'] if len(h['r'][0])>2]
T=[];hard=[]
for c in M.values():
    for n,(P,I) in c['L'].items():
        for k in range(0,len(I),3):
            t=Polygon([(c['ox']+P[i*2]/50,c['oz']+P[i*2+1]/50) for i in I[k:k+3]])
            if t.area>.05:(T if n in('ground','grass','forest','rock') else hard).append(t)
tH,tT,tR=STRtree(H),STRtree(T),STRtree(hard)
C=collections.Counter();keep=[]
for s,p in sorted(new,key=lambda a:-a[1].area):
    p=p.buffer(0).simplify(.5);a0=p.area
    if a0<12: C['tiny']+=1;continue
    cut=[H[i].buffer(.6) for i in tH.query(p.buffer(1)) ]+[hard[i].buffer(.5) for i in tR.query(p.buffer(1))]
    if cut: p=p.difference(unary_union(cut))
    if p.geom_type=='MultiPolygon': p=max(p.geoms,key=lambda q:q.area)
    if p.is_empty or p.area<max(12,.55*a0): C['cut']+=1;continue
    p=Polygon(p.exterior).buffer(-.6).buffer(.6,join_style=2).simplify(.4)
    if p.is_empty or p.geom_type!='Polygon' or p.area<12: C['cut']+=1;continue
    on=sum(T[i].intersection(p).area for i in tT.query(p))/p.area
    if on<.85: C['no ground']+=1;continue
    keep.append([s,p,a0])
print(len(keep),C)
tiles=set();
for s,p,a in keep:
    x0,z0,x1,z1=p.bounds
    for i in range(int(PX(x0)//256),int(PX(x1)//256)+1):
        for j in range(int(PY(z0)//256),int(PY(z1)//256)+1): tiles.add((i,j))
print('tiles',len(tiles))
def get(t):
    f=f'{W}t/18_{t[0]}_{t[1]}.jpg'
    for k in range(3):
        if os.path.exists(f) and os.path.getsize(f)>0: break
        try: open(f,'wb').write(urllib.request.urlopen(urllib.request.Request(f'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/{t[1]}/{t[0]}',headers={'User-Agent':'map-fetch/1.0'}),timeout=20).read())
        except Exception: pass
with F.ThreadPoolExecutor(16) as E: list(E.map(get,tiles))
from functools import lru_cache
@lru_cache(4000)
def img(t):
    try: return np.array(Image.open(f'{W}t/18_{t[0]}_{t[1]}.jpg').convert('RGB')).astype(float)
    except Exception: return np.zeros((256,256,3))
out=[];
for s,p,a in keep:
    x0,z0,x1,z1=p.bounds;q=p.buffer(-.8) if p.area>40 else p
    v=[]
    for x in np.arange(x0,x1,.7):
        for z in np.arange(z0,z1,.7):
            if q.contains(Point(x,z)):
                X,Y=PX(x),PY(z);v.append(img((int(X//256),int(Y//256)))[int(Y%256),int(X%256)])
    if not v: continue
    v=np.array(v);r,gg,b=v.mean(0);lum=v.mean(1);sd=lum.std();pool=((v[:,2]>v[:,0]+28)).mean();gr=((v[:,1]>v[:,0]+4)&(lum<100)).mean();dark=(lum<70).mean()
    out.append(dict(s=s,r=[[round(x,2),round(z,2)] for x,z in p.exterior.coords[:-1]],a=p.area,rgb=[round(r),round(gg),round(b)],sd=round(sd),pool=round(pool,2),green=round(gr,2),dark=round(dark,2),zone=next((k for k,q in zn.items() if q.contains(p.centroid)),'')))
json.dump(out,open(W+'cand.json','w'))
c=collections.Counter()
for o in out: c[o['zone'],'pool' if o['pool']>.35 else 'green' if o['green']>.6 else 'dark' if o['dark']>.75 else 'ok']+=1
print(sorted(c.items()))

# 3. the houses among them
import json,struct,gzip,collections
from shapely.geometry import Polygon
O=json.load(open(W+'cand.json'));K=[];C=collections.Counter();B=[]
for o in O:
    a=o['a'];l=sum(o['rgb'])/3;small=a<35
    if o['pool']>.25 or o['green']>.5 or o['dark']>.6: C['no']+=1;continue
    if small and (l<118 or o['green']>.2 or (a<20 and o['zone']!='perama')): C['small no']+=1;continue
    r=o['r'];
    if not Polygon(r).exterior.is_ccw: r=r[::-1]
    w=Polygon(r).minimum_rotated_rectangle.exterior.coords;import math
    e=sorted([math.dist(w[0],w[1]),math.dist(w[1],w[2])])
    if e[0]<2.4 or e[1]/e[0]>7: C['thin']+=1;continue
    K.append(r);C[o['zone']]+=1
    B.append(a)
K.sort(key=lambda r:(r[0][0]//250,r[0][1]//250,r[0][0]))
print(len(K), C)
open(__file__.replace('.py', '.json.gz'), 'wb').write(gzip.compress(json.dumps([[round(v,1) for p in r for v in p] for r in K],separators=(',',':')).encode(),9,mtime=0))
