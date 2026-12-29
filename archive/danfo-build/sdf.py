"""Soft-toy sculpting with distance fields. Y up, X forward, Z towards the kerb."""
import numpy as np, fast_simplification
from skimage.measure import marching_cubes
f32=np.float32
class P:  # point batch
    def __init__(s,x,y,z): s.x,s.y,s.z=x,y,z
    def t(s,x=0,y=0,z=0): return P(s.x-x,s.y-y,s.z-z)
    def rx(s,a): a=np.radians(a);c,n=np.cos(a),np.sin(a); return P(s.x,c*s.y+n*s.z,-n*s.y+c*s.z)
    def ry(s,a): a=np.radians(a);c,n=np.cos(a),np.sin(a); return P(c*s.x-n*s.z,s.y,n*s.x+c*s.z)
    def rz(s,a): a=np.radians(a);c,n=np.cos(a),np.sin(a); return P(c*s.x+n*s.y,-n*s.x+c*s.y,s.z)
    def mz(s): return P(s.x,s.y,np.abs(s.z))
    def mx(s): return P(np.abs(s.x),s.y,s.z)
    def sc(s,k): return P(s.x/k,s.y/k,s.z/k)
hyp=lambda *a: np.sqrt(sum(v*v for v in a))
def sph(p,r): return hyp(p.x,p.y,p.z)-r
def ell(p,a,b,c):
    k0=hyp(p.x/a,p.y/b,p.z/c); k1=hyp(p.x/(a*a),p.y/(b*b),p.z/(c*c)); return k0*(k0-1)/np.maximum(k1,1e-6)
def box(p,a,b,c,r=0.0):
    qx,qy,qz=np.abs(p.x)-(a-r),np.abs(p.y)-(b-r),np.abs(p.z)-(c-r); return hyp(np.maximum(qx,0),np.maximum(qy,0),np.maximum(qz,0))+np.minimum(np.maximum(qx,np.maximum(qy,qz)),0)-r
def cap(p,a,b,r,r2=None):
    a,b=np.array(a,f32),np.array(b,f32); d=b-a; px,py,pz=p.x-a[0],p.y-a[1],p.z-a[2]; h=np.clip((px*d[0]+py*d[1]+pz*d[2])/max(1e-9,float(d@d)),0,1); rr=r if r2 is None else r+(r2-r)*h; return hyp(px-d[0]*h,py-d[1]*h,pz-d[2]*h)-rr
def cyl(p,r,h,rd=0.0,ax='y'):
    if ax=='y': u,v=hyp(p.x,p.z),p.y
    elif ax=='z': u,v=hyp(p.x,p.y),p.z
    else: u,v=hyp(p.y,p.z),p.x
    a,b=u-(r-rd),np.abs(v)-(h-rd); return np.minimum(np.maximum(a,b),0)+hyp(np.maximum(a,0),np.maximum(b,0))-rd
def tor(p,R,r,ax='y'):
    if ax=='y': u,v=hyp(p.x,p.z),p.y
    elif ax=='z': u,v=hyp(p.x,p.y),p.z
    else: u,v=hyp(p.y,p.z),p.x
    return hyp(u-R,v)-r
def rr2(x,y,a,b,r):  # rounded rectangle, 2d
    qx,qy=np.abs(x)-(a-r),np.abs(y)-(b-r); return hyp(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-r
def poly(x,y,pts):
    pts=np.array(pts,f32); d=np.full_like(x,1e9); s=np.ones_like(x); n=len(pts)
    for i in range(n):
        a,b=pts[i],pts[i-1]; ex,ey=b[0]-a[0],b[1]-a[1]; wx,wy=x-a[0],y-a[1]; t=np.clip((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1); d=np.minimum(d,(wx-ex*t)**2+(wy-ey*t)**2)
        c1,c2,c3=y>=a[1],y<b[1],ex*wy>ey*wx; s=np.where((c1&c2&c3)|(~c1&~c2&~c3),-s,s)
    return s*np.sqrt(d)
def ext(d,w,r): # extrude a 2d field with rounded rims
    a,b=d+r,w+r; return np.minimum(np.maximum(a,b),0)+hyp(np.maximum(a,0),np.maximum(b,0))-r
def U(*a):
    o=a[0]
    for v in a[1:]: o=np.minimum(o,v)
    return o
def su(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def ss(a,b,k): return -su(-a,b,k)   # smooth a minus b
def si(a,b,k): return -su(-a,-b,k)
def SU(k,*a):
    o=a[0]
    for v in a[1:]: o=su(o,v,k)
    return o
def split(v,f,mx):
    # break long edges so baked light has somewhere to live
    v=list(map(tuple,v.tolist())) if False else v
    for _ in range(6):
        e=np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1).astype(np.int64); key=e[:,0]*len(v)+e[:,1]; uk,inv=np.unique(key,return_inverse=True); a,b=uk//len(v),uk%len(v); L=np.linalg.norm(v[a]-v[b],axis=1); lg=L>mx
        if not lg.any(): break
        mid=np.full(len(uk),-1,np.int64); mid[lg]=len(v)+np.arange(lg.sum()); v=np.concatenate([v,(v[a[lg]]+v[b[lg]])*.5]).astype(f32); n=len(f); m=mid[inv].reshape(3,n).T; f=f.astype(np.int64); out=[f[(m<0).all(1)]]
        k=(m>=0).sum(1); i1=np.where(k==1)[0]
        for r in range(3):
            q=i1[m[i1,r]>=0]; A,B,C,M=f[q,r],f[q,(r+1)%3],f[q,(r+2)%3],m[q,r]; out+= [np.stack([A,M,C],1),np.stack([M,B,C],1)]
        i2=np.where(k==2)[0]
        for r in range(3):
            q=i2[m[i2,r]<0]; A,B,C=f[q,r],f[q,(r+1)%3],f[q,(r+2)%3]; M1,M2=m[q,(r+1)%3],m[q,(r+2)%3]; out+=[np.stack([A,B,M1],1),np.stack([A,M1,M2],1),np.stack([M2,M1,C],1)]
        q=np.where(k==3)[0]; A,B,C=f[q].T; m0,m1,m2=m[q].T; out+=[np.stack([A,m0,m2],1),np.stack([m0,B,m1],1),np.stack([m2,m1,C],1),np.stack([m0,m1,m2],1)]
        f=np.concatenate(out)
    return v.astype(f32),f
def mesh(fn,lo,hi,h,keep=.45,tris=None):
    lo,hi=np.array(lo,f32)-3*h,np.array(hi,f32)+3*h; n=np.ceil((hi-lo)/h).astype(int)+1; B=6; n=((n+B-1)//B)*B+1
    ax=[lo[i]+h*np.arange(n[i],dtype=f32) for i in range(3)]; c=[a[::B] for a in ax]; X,Y,Z=np.meshgrid(*c,indexing='ij'); D=fn(P(X,Y,Z)).astype(f32)
    bn=(n-1)//B; m=np.full(bn,1e9,f32); mx=np.full(bn,-1e9,f32)
    for i in(0,1):
        for j in(0,1):
            for k in(0,1):
                q=D[i:i+bn[0],j:j+bn[1],k:k+bn[2]]; m=np.minimum(m,q); mx=np.maximum(mx,q)
    lim=h*B*1.15; act=(m<lim)&(mx>-lim)
    V=np.zeros(n,f32); V[:]=1
    up=np.repeat(np.repeat(np.repeat(np.where(m<0,-1.,1.).astype(f32),B,0),B,1),B,2); V[:-1,:-1,:-1]=up; V[-1]=V[-2]; V[:,-1]=V[:,-2]; V[:,:,-1]=V[:,:,-2]
    idx=np.argwhere(act)
    g=np.arange(B+1); gi,gj,gk=np.meshgrid(g,g,g,indexing='ij'); gi,gj,gk=gi.ravel(),gj.ravel(),gk.ravel()
    for s in range(0,len(idx),4000):
        b=idx[s:s+4000]*B; I=(b[:,0:1]+gi).ravel(); J=(b[:,1:2]+gj).ravel(); K=(b[:,2:3]+gk).ravel(); V[I,J,K]=fn(P(ax[0][I],ax[1][J],ax[2][K]))
    v,f,_,_=marching_cubes(V,0.0,spacing=(h,h,h)); v=(v+lo).astype(f32); f=f[:,::-1]
    tgt=1-(tris/len(f) if tris else keep)
    if tgt>0: v,f=fast_simplification.simplify(v.astype(f32),f.astype(np.int32),min(.98,tgt),agg=4)
    v,f=split(v,f,max(.055,h*8))
    e=h*.5; q=P(v[:,0],v[:,1],v[:,2]); N=np.stack([fn(q.t(-e))-fn(q.t(e)),fn(q.t(0,-e))-fn(q.t(0,e)),fn(q.t(0,0,-e))-fn(q.t(0,0,e))],1); N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
    # keep winding outward
    fn_=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); w=(fn_*N[f[:,0]]).sum(1)
    if (w<0).mean()>.5: f=f[:,::-1]
    return v.astype(f32),f.astype(np.uint32),N.astype(f32)
