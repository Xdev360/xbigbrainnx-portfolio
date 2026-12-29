import numpy as np, time, pickle, sys
from sdf import *
Q=float(sys.argv[1]) if len(sys.argv)>1 else 1.0   # >1 = coarser, for previews
M=[]  # (part, material, v,f,n)
def add(part,mat,fn,lo,hi,h,tris=None,keep=.4):
    t=time.time(); v,f,n=mesh(fn,lo,hi,h*Q,keep=keep,tris=None if tris is None else max(60,int(tris/(Q*Q)))); M.append((part,mat,v,f,n)); print(f'{part:9s}{mat:12s}{len(v):7d}v {len(f):7d}t {time.time()-t:.1f}s',flush=True)
# ------------------------------------------------------------------ BUS
L,HW=1.62,1.0
prof=[(-1.62,.50),(-1.64,1.55),(-1.52,2.36),(1.02,2.36),(1.50,1.46),(1.66,1.28),(1.68,.50)]
def prof2(x,y): return poly(x,y,prof)
def wid(y): return HW+.028*(1-((y-1.35)/1.0)**2)-.05*np.clip((y-1.45)/.95,0,1)**1.6
def outer(p,inset=0.):
    d=prof2(p.x,p.y); r=.17
    return ext(d+0*p.z,np.abs(p.z)-wid(p.y),r)+inset
WX=[(-1.10,.36),(-.33,.33)]; WY,WH=1.80,.30           # passenger windows (centre x, half w)
DX,DW,DY0,DY1=.355,.25,.60,2.10                        # door
def win2(x,y,i): return rr2(x-WX[i][0],y-WY,WX[i][1],WH,.13)
drvp=[(.80,1.50),(.80,2.10),(1.00,2.10),(1.345,1.50)]
def drv2(x,y): return poly(x,y,[(.835,1.535),(.835,2.065),(.985,2.065),(1.285,1.535)])-.036
def door2(x,y): return rr2(x-DX,y-(DY0+DY1)/2,DW,(DY1-DY0)/2,.13)
AX=(-1.0,1.10)
def arch2(x,y): return U(hyp(x-AX[0],y-.42)-.485,hyp(x-AX[1],y-.42)-.485)
# windscreen lives in a tilted frame
wa=np.degrees(np.arctan2(1.50-1.02,2.36-1.46)); wc=(1.26,1.91,0)
def wsf(p): return p.t(*wc).rz(wa)       # local: x = out of the glass, y = up along it
def wsh2(p): q=wsf(p); return rr2(q.z,q.y,.80,.36,.15)
def rear2(p): return rr2(p.z,p.y-1.86,.62,.27,.12)
def holes(p,g=0.):
    z=p.z
    a=np.maximum(U(win2(p.x,p.y,0),win2(p.x,p.y,1),drv2(p.x,p.y)),-(np.abs(z)-.6))
    a=U(a,np.maximum(door2(p.x,p.y),-(z-.5)))
    a=U(a,np.maximum(rr2(p.x-DX,p.y-WY,.25,WH,.13),(z+.6)))
    q=wsf(p); a=U(a,np.maximum(wsh2(p),np.abs(q.x)-.35)); a=U(a,np.maximum(rear2(p),p.x+1.3))
    return a-g
def body(p):
    o=outer(p); d=np.maximum(o,-(o+.075)); d=ss(d,holes(p),.035)
    d=ss(d,np.maximum(arch2(p.x,p.y),-(np.abs(p.z)-.62)),.03)
    # pressed ridge under the windows and gutter on the roof edge
    return d
add('bus','yellow',body,(-1.75,.42,-1.1),(1.8,2.45,1.1),.021,tris=62000)
add('bus','yellow',lambda p: U(*[np.maximum(np.maximum(tor(p.t(x,.42).mz().t(0,0,1.0),.492,.042,'z'),-(p.y-.52)),-9) for x in AX]),(-1.6,.45,-1.1),(1.6,1.1,1.1),.016,tris=6000)
add('bus','yellow',lambda p: np.maximum(np.abs(outer(p,-.012))-.016, np.abs(p.y-2.20)-.02)-.004,(-1.8,2.1,-1.1),(1.8,2.3,1.1),.014,tris=6000)
stripe=lambda y0,h: (lambda p: np.maximum(np.maximum(np.maximum(np.abs(outer(p,-.008))-.010,np.abs(p.y-y0)-h),-(U(door2(p.x,p.y)-.03+(p.z<0)*9,arch2(p.x,p.y)-.055))),-9)-.0015)
add('bus','ink',stripe(1.335,.050),(-1.75,1.25,-1.1),(1.8,1.42,1.1),.012,tris=6500)
add('bus','ink',stripe(1.225,.018),(-1.75,1.18,-1.1),(1.8,1.27,1.1),.011,tris=5000)
add('bus','ink',lambda p: np.maximum(np.maximum(np.abs(outer(p,-.012))-.016,np.abs(p.y-.555)-.055),-(arch2(p.x,p.y)-.04))-.006,(-1.8,.45,-1.15),(1.85,.65,1.15),.015,tris=7000)
# rubber around every opening
def seal(d2,o,r=.026): return hyp(np.maximum(np.abs(d2)-.012,0),np.maximum(np.abs(o)-.012,0))-r
add('bus','rubber',lambda p: np.maximum(seal(U(win2(p.x,p.y,0),win2(p.x,p.y,1),drv2(p.x,p.y)),outer(p)),-(np.abs(p.z)-.7)),(-1.6,1.4,-1.1),(1.45,2.2,1.1),.013,tris=13000)
add('bus','rubber',lambda p: np.maximum(seal(door2(p.x,p.y),outer(p),.022),-(p.z-.5)),(0,.5,.8),(.8,2.2,1.1),.013,tris=4500)
add('bus','rubber',lambda p: np.maximum(seal(rr2(p.x-DX,p.y-WY,.25,WH,.13),outer(p)),p.z+.5),(0,1.4,-1.1),(.8,2.2,-.8),.013,tris=2500)
add('bus','rubber',lambda p: np.maximum(seal(wsh2(p),outer(p),.032),-(p.x-.7)),(.8,1.4,-1),(1.7,2.4,1),.014,tris=6000)
add('bus','rubber',lambda p: np.maximum(seal(rear2(p),outer(p)),p.x+1.2),(-1.8,1.5,-.8),(-1.4,2.2,.8),.014,tris=3000)
# floor, dash, seats, wheel
add('bus','floor',lambda p: U(box(p.t(0,.60),1.50,.05,.90,.03),box(p.t(1.32,1.22),.20,.16,.84,.07)),(-1.6,.5,-1),(1.6,1.45,1),.03,tris=2500)
seat=lambda q: U(box(q.t(0,.20),.24,.10,.36,.07),box(q.t(-.22,.50),.08,.36,.36,.07))
add('bus','seat',lambda p: U(seat(p.t(-.95,.70,.48)),seat(p.t(-.95,.70,-.48)),seat(p.t(-.12,.70,-.48)),seat(p.t(.72,.70,-.42))),(-1.4,.7,-.95),(1.1,1.65,.95),.026,tris=9000)
add('bus','ink',lambda p: U(tor(p.t(1.10,1.42,-.42).rz(-28),.17,.022),cap(p,(1.10,1.42,-.42),(1.30,1.20,-.42),.022)),(.85,1.1,-.65),(1.4,1.6,-.2),.012,tris=2500)
# face of the bus
HLZ=.66; HLY=.90
add('bus','ink',lambda p: cyl(p.mz().t(1.665,HLY,HLZ),.235,.06,.035,'x'),(1.55,.6,-.95),(1.8,1.2,.95),.014,tris=5000)
add('bus','chrome',lambda p: tor(p.mz().t(1.72,HLY,HLZ),.185,.028,'x'),(1.65,.6,-.95),(1.8,1.2,.95),.011,tris=6500)
add('lamps','lamp',lambda p: np.maximum(ell(p.mz().t(1.70,HLY,HLZ),.085,.17,.17),-(p.x-1.70)),(1.66,.65,-.9),(1.82,1.15,.9),.012,tris=3500)
add('bus','ink',lambda p: box(p.t(1.67,.90),.05,.13,.36,.05),(1.55,.7,-.45),(1.75,1.1,.45),.014,tris=1500)
add('bus','chrome',lambda p: U(*[box(p.t(1.715,.90+dy),.018,.014,.31,.012) for dy in(-.066,0,.066)]),(1.67,.8,-.4),(1.76,1.0,.4),.009,tris=2500)
add('bus','ink',lambda p: su(box(p.t(1.76,.56),.10,.095,1.03,.075),box(p.mz().t(1.60,.56,1.02),.22,.095,.06,.055),.05),(1.3,.4,-1.15),(1.95,.72,1.15),.018,tris=5000)
add('bus','ink',lambda p: su(box(p.t(-1.70,.56),.09,.09,1.02,.07),box(p.mz().t(-1.56,.56,1.0),.2,.09,.06,.05),.05),(-1.9,.4,-1.15),(-1.3,.72,1.15),.02,tris=3500)
add('bus','orange',lambda p: box(p.mz().t(1.70,.90+.0,.0).t(0,.285,.80),.035,.035,.10,.03),(1.6,1.1,-1),(1.8,1.3,1),.011,tris=1500)
add('bus','red',lambda p: box(p.mz().t(-1.655,.95,.80),.035,.13,.075,.03),(-1.8,.7,-1),(-1.55,1.2,1),.013,tris=1800)
add('plate','white',lambda p: box(p.t(1.875,.56),.016,.075,.27,.014),(1.8,.4,-.35),(1.95,.7,.35),.009,tris=1200)
# mirrors, handles, wipers, door rail
add('bus','ink',lambda p: U(ell(p.mz().t(1.33,1.72,1.20),.055,.135,.085),cap(p.mz(),(1.18,1.60,.97),(1.32,1.66,1.18),.016),cap(p.mz(),(1.15,1.86,.95),(1.32,1.78,1.18),.014)),(1.05,1.5,-1.35),(1.45,1.95,1.35),.012,tris=6000)
add('bus','chrome',lambda p: U(box(p.t(.02,1.36,1.02),.07,.018,.02,.015),cap(p,(.13,1.0,1.03),(.13,1.75,1.035),.016),box(p.t(.02,1.36,-1.02),.07,.018,.02,.015)),(-.1,.9,-1.1),(.2,1.85,1.1),.010,tris=2500)
def wip(p): q=wsf(p); return U(cap(q,(.055,-.35,-.42),(.05,-.02,-.12),.012),cap(q,(.055,-.35,.18),(.05,-.02,.48),.012),box(q.t(.05,.02,-.10).rx(45),.012,.012,.2,.01),box(q.t(.05,.02,.50).rx(45),.012,.012,.2,.01))
add('bus','ink',wip,(1.0,1.4,-.8),(1.75,2.3,.8),.0105,tris=3000)
# wheels: one, instanced
add('tyre','tyre',lambda p: ss(cyl(p,.44,.17,.085,'z'),np.minimum(np.abs(hyp(p.x,p.y)-.335)-.008,9)+np.maximum(0,.155-np.abs(p.z))*9,.01),(-.46,-.46,-.19),(.46,.46,.19),.0135,tris=9000)
def hub(p):
    r=hyp(p.x,p.y); a=np.arctan2(p.y,p.x); d=su(cyl(p.t(0,0,.10),.265,.075,.03,'z'),sph(p.t(0,0,.13).sc(1),.10),.05); d=ss(d,np.maximum(np.abs(r-.185)-.035,-(p.z-.12))-.0,.03)
    k=np.round(a/(2*np.pi/6))*(2*np.pi/6); return U(d,sph(P(p.x-.185*np.cos(k),p.y-.185*np.sin(k),p.z-.15),.026))
add('tyre','chrome',hub,(-.3,-.3,-.02),(.3,.3,.26),.011,tris=9000)
# roof rack
RY=2.52
rack=lambda p: U(*[U(cap(p.mz(),(-1.40,RY,.86),(.98,RY,.86),.026),cap(p.mz(),(-1.40,RY+.13,.86),(.98,RY+.13,.86),.022))]+[cap(p,(x,RY,-.86),(x,RY,.86),.024) for x in(-1.4,-.92,-.45,.03,.5,.98)]+[cap(p,(x,RY+.13,-.86),(x,RY+.13,.86),.022) for x in(-1.4,.98)]+[cap(p.mz(),(x,2.33,.80),(x,RY+.13,.86),.024) for x in(-1.4,-.6,.2,.98)])
add('rack','rack',rack,(-1.5,2.25,-.95),(1.1,2.75,.95),.014,tris=20000)
# ------------------------------------------------------------------ LOAD (each about its own base centre)
# TV
def tvb(p):
    d=box(p.t(0,.50),.62,.46,.36,.15); d=su(d,box(p.t(0,.50,-.30),.44,.34,.22,.14),.12); return ss(d,np.maximum(rr2(p.x+.11,p.y-.52,.44,.345,.12),-(p.z-.30)),.03)
add('tv','tv',tvb,(-.7,0,-.6),(.7,1.02,.45),.017,tris=16000)
add('tv','ink',lambda p: np.maximum(seal(rr2(p.x+.11,p.y-.52,.435,.34,.12),p.z-.335,.022),-9),(-.6,.1,.2),(.4,1.0,.4),.011,tris=4500)
add('screen','screen',lambda p: np.maximum(rr2(p.x+.11,p.y-.52,.425,.33,.11),np.abs(p.z-(.285+.055*(1-((p.x+.11)/.5)**2-((p.y-.52)/.42)**2)))-.02),(-.6,.1,.15),(.4,.95,.4),.0125,tris=5500)
add('tv','cream',lambda p: U(cyl(p.t(.47,.74,.36),.062,.045,.02,'z'),cyl(p.t(.47,.56,.36),.062,.045,.02,'z')),(.35,.45,.28),(.6,.85,.44),.009,tris=3000)
add('tv','ink',lambda p: U(*[box(p.t(.47,.24+i*.055,.355),.065,.012,.018,.01) for i in range(4)],*[cap(p.mx(),(.36,.02,z),(.42,.10,z),.035) for z in(-.2,.2)]),(-.5,-.03,-.3),(.6,.5,.4),.0095,tris=3500)
add('tv','chrome',lambda p: U(cap(p,(0,.94,-.08),(-.34,1.50,-.10),.012),cap(p,(0,.94,-.08),(.30,1.55,-.10),.012),sph(p.t(-.34,1.50,-.10),.032),sph(p.t(.30,1.55,-.10),.032)),(-.4,.9,-.2),(.4,1.62,0),.0095,tris=2500)
add('tv','ink',lambda p: ell(p.t(0,.955,-.08),.10,.05,.10),(-.15,.88,-.2),(.15,1.03,.05),.012,tris=500)
# boombox
def spk(p):
    d=box(p.t(0,.29),.60,.29,.20,.085); return U(*[d]) if False else ss(ss(d,cyl(p.mx().t(.345,.27,.205),.205,.05,.02,'z'),.02),box(p.t(0,.20,.21),.115,.075,.035,.02),.015)
add('speaker','purple',spk,(-.64,0,-.22),(.64,.6,.24),.0145,tris=13000)
def cone(p,r): q=hyp(p.x,p.y); s=.085*(q/r)**1.5; return np.maximum(q-r,np.abs(p.z-s+.05)-.013)
add('cone1','cone',lambda p: U(cone(p,.182),sph(p.t(0,0,-.075),.088)),(-.2,-.2,-.1),(.2,.2,.08),.0085,tris=4500)
add('speaker','chrome',lambda p: tor(p.mx().t(.345,.27,.202),.197,.021,'z'),(-.6,.04,.17),(.6,.5,.25),.0085,tris=6000)
add('speaker','ink',lambda p: U(box(p.t(0,.205,.192),.098,.058,.012,.01),box(p.t(0,.455,.202),.115,.040,.012,.012)),(-.15,.1,.16),(.15,.52,.24),.0085,tris=1200)
add('speaker','cream',lambda p: U(*[cyl(p.t(x,.345,.205),.021,.022,.008,'z') for x in(-.078,-.026,.026,.078)],*[cyl(p.t(.02+0,.205,.206).t(dx),.024,.008,.004,'z') for dx in(-.062,.022)]),(-.12,.16,.17),(.12,.38,.25),.0062,tris=2600)
add('speaker','chrome',lambda p: U(cap(p.mx(),(.47,.56,-.10),(.44,.70,-.12),.022),cap(p,(-.44,.70,-.12),(.44,.70,-.12),.026)),(-.52,.52,-.18),(.52,.76,-.04),.0095,tris=2400)
# ghana must go bag with rolled prints
def bagd(p):
    b=1+.05*np.sin(p.x*7)*np.cos(p.y*6)*.4; return box(p.t(0,.40),.50*b,.40+.02*np.cos(p.x*5),.30+.05*np.cos(np.clip(p.y-.4,-.4,.4)*3.6)*np.cos(np.clip(p.x,-.5,.5)*2.6),.10)+.006*np.sin(p.x*23+p.y*9)*np.sin(p.y*19)
add('bag','plaid',bagd,(-.6,-.02,-.42),(.6,.9,.42),.0165,tris=15000)
def strap(p):
    sx=np.abs(np.abs(p.x)-.20)-.030; lo=np.maximum(np.abs(p.y-.17)-.030,np.abs(p.x)-.23); s2=np.minimum(np.maximum(sx,-(p.y-.14)),lo); return np.maximum(np.maximum(np.abs(bagd(p)-.012)-.012,s2),-(np.abs(p.z)-.12))-.004
add('bag','navy',strap,(-.32,.05,-.42),(.32,.92,.42),.0105,tris=9000)
add('bag','navy',lambda p: cap(p,(-.44,.815,0),(.44,.815,0),.020),(-.5,.75,-.05),(.5,.86,.05),.011,tris=900)
def roll(p,a,b,r): d=cap(p,a,b,r); return d
rolls=[((-.36,.45,.10),(-.80,1.14,.16),.078,'print1'),((-.36,.45,-.08),(-.66,1.34,-.12),.082,'print2'),((-.40,.40,.0),(-.98,.92,.02),.070,'print3')]
for a,b,r,mt in rolls:
    a_,b_=np.array(a),np.array(b); u=(b_-a_)/np.linalg.norm(b_-a_)
    def fr(p,a=a_,b=b_,r=r,u=u):
        t=(p.x-a[0])*u[0]+(p.y-a[1])*u[1]+(p.z-a[2])*u[2]; Lh=np.linalg.norm(b-a); q=hyp(p.x-a[0]-u[0]*t,p.y-a[1]-u[1]*t,p.z-a[2]-u[2]*t); d=np.maximum(q-r,np.abs(t-Lh/2)-Lh/2); return np.maximum(d,-np.maximum(q-r*.72,-(t-Lh+.12)))-.004
    add('bag',mt,fr,np.minimum(a_,b_)-.12,np.maximum(a_,b_)+.12,.0125,tris=2600)
# gamepad (stands up, faces +z)
def pad(p):
    q=p.t(0,.34); d=SU(.16,ell(q.t(-.27,.02),.24,.21,.13),ell(q.t(.27,.02),.24,.21,.13),box(q.t(0,.06),.26,.14,.105,.10)); d=su(d,ell(q.mx().t(.36,-.19).rz(-18),.125,.21,.115),.14); return d
add('pad','pink',pad,(-.6,-.12,-.2),(.6,.64,.2),.0145,tris=13000)
add('pad','white',lambda p: U(box(p.t(-.29,.40,.135),.085,.03,.03,.014),box(p.t(-.29,.40,.135),.03,.085,.03,.014)),(-.4,.28,.08),(-.18,.52,.19),.008,tris=2600)
for (dx,dy),mt in zip([(0,.068),(.068,0),(0,-.068),(-.068,0)],['yellow','blue','green','white']): add('pad',mt,lambda p,dx=dx,dy=dy: ell(p.t(.29+dx,.40+dy,.135),.033,.033,.026),(.17,.28,.09),(.41,.52,.18),.0075,tris=520)
add('pad','ink',lambda p: U(cyl(p.t(-.13,.27,.13),.062,.045,.022,'z'),cyl(p.t(.13,.27,.13),.062,.045,.022,'z')),(-.22,.18,.06),(.22,.36,.2),.0085,tris=3000)
# sign: arrow board, hangs from its top edge
arrow=[(-.86,-.30),(-.56,-.02),(.62,-.02),(.62,-.58),(-.56,-.58)]
def arr2(x,y): return poly(x,y,[(-.82,-.30),(-.55,-.07),(.57,-.07),(.57,-.53),(-.55,-.53)])-.055
add('sign','cream',lambda p: ext(arr2(p.x,p.y),np.abs(p.z)-.045,.02),(-.95,-.62,-.08),(.68,0.02,.08),.0125,tris=6000)
add('sign','green',lambda p: ext(arr2(p.x,p.y)+.038,np.abs(p.z)-.054,.012),(-.9,-.6,-.08),(.65,0.0,.08),.0115,tris=5000)
add('sign','chrome',lambda p: U(*[tor(p.t(x,.02+i*.075).ry(90*(i%2)),.032,.0095,'z') for x in(-.42,.42) for i in range(4)]),(-.5,-.05,-.06),(.5,.32,.06),.0068,tris=9000)
add('arm','rack',lambda p: U(cap(p,(-1.10,0,0),(1.30,0,0),.032),sph(p.t(-1.12,0,0),.05)),(-1.22,-.1,-.08),(1.36,.1,.08),.0125,tris=2500)
if __name__=='__main__':
    import chars; chars.build(add); pickle.dump(M,open('model.pkl','wb')); print('TOTAL',sum(len(m[2]) for m in M),sum(len(m[3]) for m in M))
