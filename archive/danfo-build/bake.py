import numpy as np, json, pickle, gzip, struct, sys, time
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
M=pickle.load(open('model.pkl','rb')); PL=json.load(open('place.json')); MT=json.load(open('mats.json')); NR=int(sys.argv[1]) if len(sys.argv)>1 else 96
lin=lambda h:(np.array([int(h[i:i+2],16) for i in(1,3,5)])/255.)**2.2
def rot(r):
    x,y,z=np.radians(r); cx,sx,cy,sy,cz,sz=np.cos(x),np.sin(x),np.cos(y),np.sin(y),np.cos(z),np.sin(z)
    return np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])
def world(k):
    A=np.eye(4)
    while k and k in PL:
        o=PL[k]; T=np.eye(4); T[:3,:3]=rot(o.get('r',[0,0,0]))*o.get('s',1); 
        if o.get('mx'): T[:3,0]*=-1
        T[:3,3]=o.get('t',[0,0,0]); A=T@A; k=o.get('p')
    return A
by={}
for m in M: by.setdefault(m[0],[]).append(m)
inst=[]
for k,o in PL.items():
    for m in by.get(o.get('m',k),[]): inst.append((k,m,world(k)))
VV=[];FF=[];alb=[];n=0
for k,(p,mt,v,f,nr),A in inst:
    if mt=='glass': continue
    w=v@A[:3,:3].T+A[:3,3]; VV.append(w); ff=f.astype(np.int64); FF.append(ff+n); n+=len(v); alb.append(np.repeat(lin('#C9C2D8' if mt=='plaid' else MT[mt][0])[None],len(f),0))
VV=np.concatenate(VV).astype(np.float32); FF=np.concatenate(FF).astype(np.int32); alb=np.concatenate(alb); sc=rs.EmbreeScene(); TriangleMesh(sc,VV,FF)
rng=np.random.default_rng(3)
def sky(d):
    y=d[:,1]; c=np.where(y>0,.92+.16*y+.10*np.clip(d[:,0]*.5+d[:,2]*.6,-.4,1),0); return np.stack([c,c,c*1.01],1)
def floorrad(o,d):
    t=-o[:,1]/np.minimum(d[:,1],-1e-4); x=o[:,0]+t*d[:,0]; z=o[:,2]+t*d[:,2]; q=np.maximum(np.abs(x)-1.7,0)**2+np.maximum(np.abs(z)-1.0,0)**2; occ=1-.80*np.exp(-q/.35); r=.80*occ; return np.stack([r,r,r*.99],1)
def gather(P,N,nr=NR):
    out=np.zeros((len(P),3)); t=np.where(np.abs(N[:,[1]])<.9,[[0,1.,0]],[[1.,0,0]]); T=np.cross(t,N); T/=np.linalg.norm(T,axis=1,keepdims=True); B=np.cross(N,T); g=(1+5**.5)/2
    ph0=rng.random(len(P))
    for i in range(nr):
        u=(i+.5)/nr; ph=2*np.pi*((i/g+ph0)%1); r=np.sqrt(u); z=np.sqrt(1-u); d=T*(r*np.cos(ph))[:,None]+B*(r*np.sin(ph))[:,None]+N*z; o=P+N*.012
        h=sc.run(o.astype(np.float32),d.astype(np.float32),query='INTERSECT') if True else 0
        L=np.where(d[:,[1]]>0,sky(d),floorrad(o,d)); hit=h>=0; L[hit]=(alb[h[hit]]*.72+.10)*.62; out+=L
    return out/nr
def smooth(c,f,k=3):
    f=f.astype(np.int64)
    for _ in range(k):
        a=c.copy(); w=np.ones(len(c))
        for i,j in((0,1),(1,2),(2,0)):
            for x,y in((i,j),(j,i)):
                for q in range(3): a[:,q]+=np.bincount(f[:,x],c[f[:,y],q],len(c))*.5
                w+=np.bincount(f[:,x],minlength=len(c))*.5
        c=a/w[:,None]
    return c
t0=time.time(); res={}
for p,ms in by.items():
    ks=[k for k,o in PL.items() if o.get('m',k)==p][:1]
    for j,(pp,mt,v,f,nr) in enumerate(ms):
        A=world(ks[0]) if ks else np.eye(4); R=A[:3,:3]; w=v@R.T+A[:3,3]; N=nr@np.linalg.inv(R); N/=np.linalg.norm(N,axis=1,keepdims=True); res[(p,j)]=smooth(np.clip(gather(w.astype(np.float64),N),0,1.25)**.80,f)
print('bake',round(time.time()-t0,1),'s')
# soft contact shadow for the ground
G=192; gx=np.linspace(-3.6,3.6,G); gz=np.linspace(-3.0,3.0,G); X,Z=np.meshgrid(gx,gz); Pf=np.stack([X.ravel(),np.zeros(G*G),Z.ravel()],1); Nf=np.tile([0,1.,0],(G*G,1)); fl=gather(Pf,Nf,220)[:,1].reshape(G,G); fl/=np.percentile(fl,99.5)
from PIL import Image, ImageFilter
im=Image.fromarray((np.clip(1-fl,0,1)*255).astype(np.uint8)).resize((384,384),Image.BICUBIC).filter(ImageFilter.GaussianBlur(2.2)); im.save('floor.png')
# pack
def oct_(n):
    n=n/np.abs(n).sum(1,keepdims=True); x,y=n[:,0].copy(),n[:,1].copy(); m=n[:,2]<0; ox=(1-np.abs(y))*np.where(x>=0,1,-1); oy=(1-np.abs(x))*np.where(y>=0,1,-1); x[m]=ox[m]; y[m]=oy[m]; return np.round(np.stack([x,y],1)*127).astype(np.int8)
def varint(a):
    a=a.astype(np.uint32); out=[]; 
    n=np.where(a<128,1,np.where(a<16384,2,np.where(a<2097152,3,4))); off=np.concatenate([[0],np.cumsum(n)]); b=np.zeros(off[-1],np.uint8)
    for k in range(4):
        m=n>k; b[off[:-1][m]+k]=((a[m]>>(7*k))&127)|np.where(n[m]>k+1,128,0)
    return b
def order(f,nv): # morton-ish locality is already good from marching cubes; relabel by first use
    fl=f.ravel(); u,first=np.unique(fl,return_index=True); o=u[np.argsort(first)]; mp=np.zeros(nv,np.int64); mp[o]=np.arange(len(o)); return mp[fl],o
head=[];blob=b''
for p,ms in by.items():
    for j,(pp,mt,v,f,nr) in enumerate(ms):
        c=v[f].mean(1); lo,hi=v.min(0),v.max(0); q=((c-lo)/np.maximum(hi-lo,1e-6)*1023).astype(np.uint64)
        def sp(x): x=(x|(x<<16))&0x30000FF; x=(x|(x<<8))&0x300F00F; x=(x|(x<<4))&0x30C30C3; x=(x|(x<<2))&0x9249249; return x
        key=sp(q[:,0])|(sp(q[:,1])<<np.uint64(1))|(sp(q[:,2])<<np.uint64(2)); f=f[np.argsort(key)]
        ix,o=order(f,len(v)); v2=v[o]; s=float((hi-lo).max()); qp=np.round((v2-lo)/s*16383).astype(np.int32); dp=np.diff(qp,axis=0,prepend=0); zz=lambda a:((a<<1)^(a>>31)).astype(np.uint32)
        hw=np.maximum.accumulate(np.concatenate([[-1],ix[:-1]]))+1; di=(hw-ix); iv=varint(zz(di.astype(np.int32)))
        pv=[varint(zz(dp[:,k])) for k in range(3)]; on=oct_(nr[o]); col=np.round(np.clip(res[(p,j)][o]/1.25,0,1)*255).astype(np.uint8)
        dn=np.diff(on.astype(np.int16),axis=0,prepend=0).astype(np.uint8); dc=np.diff(col.astype(np.int16),axis=0,prepend=0).astype(np.uint8)
        secs=[*[x.tobytes() for x in pv],dn[:,0].tobytes(),dn[:,1].tobytes(),dc[:,0].tobytes(),dc[:,1].tobytes(),dc[:,2].tobytes(),iv.tobytes()]
        head.append([p,mt,len(v2),len(f),[round(float(x),5) for x in lo],round(s,5),[len(x) for x in secs]]); blob+=b''.join(secs)
hj=json.dumps(head).encode(); raw=struct.pack('<I',len(hj))+hj+blob; z=gzip.compress(raw,9); open('model.bin','wb').write(z); print('verts',sum(h[2] for h in head),'tris',sum(h[3] for h in head),'packed',len(z)//1024,'KB')
