# How high every house of London is, and how the ground lies, from the laser survey of the Environment Agency (LIDAR composite 2022, 1 m; Open Government Licence v3: https://environment.data.gov.uk/survey).
# Writes heights.json { id: [the middle of the roof, what a tenth of it is above, what a tenth is below] }, in metres over the ground, and the ground on the map's own grid into ground.bin, where the survey has it.
# usage: CITY_ID=london node tools/planet/grid.mjs grid.json; python3 -I tools/london-laser.py FOLDER_WITH_TILES data/raw/london grid.json     (the tiles of 5 km as dsm_3080.zip and dtm_3080.zip for TQ3080)
import json,numpy as np,rasterio,zipfile,os,sys,time
from rasterio.warp import transform
from rasterio.features import rasterize
D,RAW,GRID=sys.argv[1].rstrip('/')+'/',sys.argv[2].rstrip('/')+'/',sys.argv[3];SHIFT=(-2,0);T0=time.time()
def tif(k,t):
    f=f'{D}{k}_{t}.tif'
    if not os.path.exists(f):
        z=zipfile.ZipFile(f[:-3]+'zip');open(f,'wb').write(z.read([x for x in z.namelist() if x.endswith('.tif')][0]))
    return rasterio.open(f)
T=[f'{e}{n}' for e in(20,25,30,35) for n in(70,75,80,85)]
have=[t for t in T if all(os.path.exists(f'{D}{k}_{t}.zip') and zipfile.is_zipfile(f'{D}{k}_{t}.zip') for k in('dsm','dtm'))];print('tiles',have)
el=json.load(open(RAW+'tile_0_0.json'))['elements'];B=[];lo=[];la=[]
for e in el:
    t=e.get('tags') or {}
    if e['type']=='node' or not('building' in t or 'building:part' in t):continue
    R=[e['geometry']] if e['type']=='way' and e.get('geometry') else [m['geometry'] for m in e.get('members',[]) if m.get('geometry') and m.get('role')!='inner']
    R=[[p for p in r if p] for r in R];R=[r for r in R if len(r)>3]
    if not R:continue
    ring=max(R,key=len) if len(R)>1 else R[0]
    B.append((e['type'][0]+str(e['id']),len(lo),len(ring)))
    for p in ring:lo.append(p['lon']);la.append(p['lat'])
x,y=map(np.array,transform('EPSG:4326','EPSG:27700',lo,la));x+=SHIFT[0];y-=SHIFT[1];print(len(B),'houses',round(time.time()-T0),'s')
# the grid of the ground
C=json.load(open(GRID));nx,nz=C['nx'],C['nz'];gl,gb=transform('EPSG:4326','EPSG:27700',C['lon'],C['lat']);gl=np.array(gl)+SHIFT[0];gb=np.array(gb)-SHIFT[1];G=np.full(nx*nz,np.nan,np.float32)
out={}
for t in have:
    s=tif('dsm',t);g=tif('dtm',t);b=s.bounds;L,Tp=b.left,b.top;a=s.read(1);d=g.read(1);a[(a<-50)|(a>500)]=np.nan;d[(d<-50)|(d>500)]=np.nan;h=a-d
    i=np.nonzero((gl>=L+12)&(gl<b.right-12)&(gb>b.bottom+12)&(gb<=Tp-12))[0]
    for k in i:
        r,c=int(Tp-gb[k]),int(gl[k]-L);G[k]=np.nanmedian(d[r-10:r+11:3,c-10:c+11:3]) if np.isfinite(d[r,c]) or True else np.nan
    cx=np.array([x[o:o+n].mean() for _,o,n in B]);cy=np.array([y[o:o+n].mean() for _,o,n in B]);S=[]
    for q in np.nonzero((cx>=L)&(cx<b.right)&(cy>b.bottom)&(cy<=Tp))[0]:
        _,o,n=B[q];S.append(({'type':'Polygon','coordinates':[[(x[k]-L,Tp-y[k]) for k in range(o,o+n)]]},int(q)+1))
    M=rasterize(S,out_shape=a.shape,dtype='int32')
    # the edge metre of a house belongs half to the street
    I=M.copy();I[1:][M[1:]!=M[:-1]]=0;I[:-1][M[:-1]!=M[1:]]=0;I[:,1:][M[:,1:]!=M[:,:-1]]=0;I[:,:-1][M[:,:-1]!=M[:,1:]]=0
    for m in(I,M):
        f=(m>0)&np.isfinite(h);v=h[f];ids=m[f];o=np.lexsort((v,ids));v,ids=v[o],ids[o];u,st,ct=np.unique(ids,return_index=True,return_counts=True)
        for w,s0,n in zip(u,st,ct):
            key=B[w-1][0]
            if n>=(6 if m is I else 3) and key not in out:out[key]=[round(float(v[s0+int(n*.5)]),1),round(float(v[s0+int(n*.9)]),1),round(float(v[s0+int(n*.1)]),1)]
    print(t,len(out),round(time.time()-T0),'s',flush=True)
json.dump(out,open(RAW+'heights.json','w'),separators=(',',':'))
# the older ground stays where the survey has none; the two meet at the same level
old=np.fromfile(RAW+'ground.bin','float32');ok=np.isfinite(G);print('ground measured',round(float(ok.mean()),3),'differs by',np.nanpercentile(G-old,[1,25,50,75,99]).round(1))
if not os.path.exists(RAW+'ground-before.bin'):old.tofile(RAW+'ground-before.bin')
else:old=np.fromfile(RAW+'ground-before.bin','float32')
np.where(ok,G,old+np.nanmedian(G-old)).astype('float32').tofile(RAW+'ground.bin')
