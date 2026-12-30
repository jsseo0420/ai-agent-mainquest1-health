# 통과한 시작·끝 그림(.media/)을 만화 컷 4장면(14초) 영상으로 잇는다. Python + numpy + ffmpeg만 쓴다. 비용은 들지 않는다.
#
#   python scripts/media-cuts.py sheet  <slug...>   .media/<slug>/cuts.jpg로 미리 보기
#   python scripts/media-cuts.py render <slug...>   public/videos/scenes, public/images/scenes에 저장
#
# 장면 구도와 빛나는 근육 위치는 scripts/media-cuts.json에 적는다. 좌표는 그림을 1344x756으로 줄였을 때 기준이다.
#   muscle 근육 테두리들, D 움직이는 방향, bbox 사람과 기구 [x0, x1, y0, y1], f0·f1 1·2번째 장면에서 볼 곳,
#   move 움직이는 범위 [x0, x1, y0, y1] (없으면 전체). 두 그림이 조금 다른 탓에 가만히 있어야 할 다리·발이 번질 때 쓴다
#   f2 근육을 가까이 보는 3번째 장면에서 볼 곳(없으면 근육 근처). 기구가 잘릴 때 쓴다
#   soft 주황색 가장자리가 번지는 폭(없으면 14). 작은 근육은 4~7로 줄여 옷·배경으로 새지 않게 한다
#   on "A"이면 시작 자세에서 빛난다(데드리프트처럼 시작에서 힘을 쓰거나, 끝 자세에서 근육이 가려질 때)
import json,os,subprocess,sys
from math import cos,pi
import numpy as np
W,H=2688,1512
P=os.path.dirname(os.path.dirname(os.path.abspath(__file__))).replace('\\','/')+'/'
def box(a,r):
    for ax in(0,1):
        c=np.cumsum(np.pad(a,[(r+1,r) if i==ax else (0,0) for i in range(a.ndim)],mode='edge'),axis=ax,dtype=np.float64);n=2*r+1
        a=((np.take(c,range(n,c.shape[ax]),ax)-np.take(c,range(0,c.shape[ax]-n),ax))/n).astype(np.float32)
    return a
def png(a,f):
    a=np.clip(a,0,255).astype(np.uint8);subprocess.run(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{a.shape[1]}x{a.shape[0]}','-i','-','-frames:v','1','-q:v','3',f],input=a.tobytes())
def spline(P,n=8):
    o=[];m=len(P)
    for i in range(m):
        p0,p1,p2,p3=P[i-1],P[i],P[(i+1)%m],P[(i+2)%m]
        for j in range(n):
            t=j/n;o.append(.5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3))
    return np.array(o)
BG0=19.;R=P+'public/'
sm=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
e=lambda t:.5-.5*cos(pi*min(max(t,0),1));mx=lambda a,b,t:[p+(q-p)*t for p,q in zip(a,b)]
def load(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'scale={W}:{H}:flags=lanczos','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE).stdout,np.uint8).reshape(H,W,3).astype(np.float32)
def pm(polys,f=14):
    M=np.zeros((H,W),np.float32)
    for pts in polys:
        P=spline(np.array(pts,float));X0,Y0=(P.min(0)-20).astype(int);X1,Y1=(P.max(0)+20).astype(int);yy,xx=np.mgrid[Y0*2:Y1*2,X0*2:X1*2]/2.;ins=np.zeros(xx.shape,bool);d=np.full(xx.shape,1e9)
        for i in range(len(P)):
            a=P[i];b=P[(i+1)%len(P)]
            if a[1]!=b[1]:ins^=((a[1]>yy)!=(b[1]>yy))&(xx<(b[0]-a[0])*(yy-a[1])/(b[1]-a[1])+a[0])
            v=b-a;h=np.clip(((xx-a[0])*v[0]+(yy-a[1])*v[1])/(v@v+1e-9),0,1);d=np.minimum(d,np.hypot(xx-a[0]-v[0]*h,yy-a[1]-v[1]*h))
        s=(slice(Y0*2,Y1*2),slice(X0*2,X1*2));M[s]=np.maximum(M[s],sm(np.where(ins,d,-d)/f+.5))
    return M
def glow(I,M,u):
    if u<=0:return I
    ys,xs=np.where(M>0);s=(slice(ys.min(),ys.max()+1),slice(xs.min(),xs.max()+1));G=I.copy();r=I[s]/255;L=r@np.array([.3,.59,.11],np.float32);k=sm((L-.30)/.15)[...,None]
    q=np.clip((L-.05)/.16,0,1.25);cl=np.stack([.60+.40*q,.12+.36*q+.12*q*q,.02+.12*q],-1);sk=np.stack([.16+1.9*L,.02+.30*L+.95*L*L,.01+.06*L+.55*L**3],-1)
    m=(M[s]*u*.9)[...,None];G[s]=np.clip(r*(1-m)+(cl*(1-k)+sk*k)*m,0,1)*255;return G
def samp(im,x,y,s,O=720,OH=None,fade=(754,46)):
    OH=OH or O;v=(np.arange(OH)+.5)/O*s+y;gx=np.clip(((np.arange(O)+.5)/O*s+x)*2-.5,0,W-1.01);gy=np.clip(v*2-.5,0,H-1.01)
    ix=gx.astype(int);iy=gy.astype(int);fx=(gx-ix)[None,:,None];fy=(gy-iy)[:,None,None];P=im[iy];Q=im[iy+1]
    o=(P[:,ix]*(1-fx)+P[:,ix+1]*fx)*(1-fy)+(Q[:,ix]*(1-fx)+Q[:,ix+1]*fx)*fy;k=(sm((fade[0]-v)/fade[1])*sm((v+6)/40))[:,None,None]
    return np.clip(o*k+BG0*(1-k)+.5,0,255).astype(np.uint8)
def render(frame,n,name,thumb):
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','720x720','-r','24','-i','-','-c:v','libx264','-preset','slow','-crf','25','-pix_fmt','yuv420p','-force_key_frames',','.join(str(3.5*i) for i in range(n//84)),'-movflags','+faststart',R+f'videos/scenes/{name}.mp4'],stdin=subprocess.PIPE)
    for i in range(n):p.stdin.write(frame(i).tobytes())
    p.stdin.close();p.wait();png(frame(0),R+f'images/scenes/{name}.jpg');png(thumb,R+f'images/scenes/{name}-thumb.jpg')
BH,BW=H//2,W//2
def passed(s,k):
    for n in(1,2,3):
        j=P+f'.media/{s}/{k}-{n}.json'
        if os.path.exists(j) and json.load(open(j,encoding='utf-8')).get('verdict')=='pass':return P+f'.media/{s}/{k}-{n}.jpg'
def view(cx,cy,s,at=.42):
    x=cx-s/2;return (min(max(x,0),BW-s),max(cy-at*s,0),s)
def small(a):return a[:H//2*2:2,:W//2*2:2]
class Cut:
    def __init__(z,s,cfg):
        z.A=load(passed(s,'start'));B=load(passed(s,'end'))
        d=np.abs(z.A-B).max(2);d=box(d,3);m=sm((d-12)/14);m=np.maximum(box(m,14)*3,0).clip(0,1);m=box(m,10)
        if "move" in cfg:
            a0,a1,b0,b1=cfg["move"];xx=np.arange(W)/2;yy=np.arange(H)/2
            m=m*(sm((xx-a0)/30)*sm((a1-xx)/30)*(sm((yy-b0)/30)*sm((b1-yy)/30))[:,None]).astype(np.float32)
        z.stat=float((m>.5).mean())
        z.M=m[...,None];z.B=z.A*(1-z.M)+B*z.M;z.Mb=box(m,60)[...,None].clip(0,.34)/.34
        z.D=cfg['D'];z.G=pm([p for p in cfg['muscle']],cfg.get('soft',14))
        x0,x1,y0,y1=cfg['bbox'];z.bb=cfg['bbox'];z.on=cfg.get('on','B');s=min(max((y1-y0)/.78,x1-x0+40,620),900);z.F=view((x0+x1)/2,y0,s,.05)
        z.c0=view(*cfg['f0'],max(.52*s,330));z.c1=view(*cfg['f1'],max(.56*s,350))
        pts=np.concatenate([np.array(p,float) for p in cfg['muscle']]);q=(pts.min(0)+pts.max(0))/2;z.c2=view(*cfg.get("f2",(q[0]*.8+(x0+x1)/2*.2,q[1])),max(.6*s,380))
        z.Bg=glow(z.B,z.G,.95) if z.on=='B' else z.B;z.Ag=glow(z.A,z.G,.95) if z.on=='A' else z.A
        z.As,z.Bs,z.Bgs,z.Ms=[small(q) for q in(z.Ag,z.B,z.Bg,z.Mb)]
    def smear(z,I,p,L,n=16):
        a=np.zeros_like(I)
        for i in range(n):
            q=p+(i/(n-1)-.5)*L;dx=int(round(z.D[0]*q));dy=int(round(z.D[1]*q));yy=np.clip(np.arange(BH)-dy,0,BH-1);xx=np.clip(np.arange(BW)-dx,0,BW-1);a+=I[yy][:,xx]
        return a/n
    def move(z,t,g=False):
        p=e(t);v=4*t*(1-t);r=float(sm((p-.3)/.4));B=z.Bgs if g else z.Bs
        o=z.smear(z.As,p*.5,.45*v)*(1-r)+z.smear(B,-(1-p)*.5,.45*v)*r;o=z.As*(1-z.Ms)+o*z.Ms
        k=float(np.clip(v*4,0,1));sharp=z.As if t<.5 else B;o=sharp*(1-k)+o*k;return np.repeat(np.repeat(o,2,0),2,1)
    def frame(z,i):
        s,k=divmod(i,84);t=k/83
        if z.on=='A' and s:
            if s==1:return samp(glow(z.A,z.G,.95*e((k-22)/24)),*mx(z.c2,(z.c2[0]+z.c2[2]*.05,z.c2[1]+z.c2[2]*.04,z.c2[2]*.9),e(t)))
            if s==2:
                if k<14:return samp(z.Ag,*z.F)
                return samp(z.move((k-13)/15),*z.F) if k<28 else samp(z.B,*mx(z.F,(z.F[0]+z.F[2]*.06,z.F[1]+z.F[2]*.03,z.F[2]*.88),e((k-34)/45)))
            if k<16:return samp(z.B,*z.F)
            return samp(z.move(1-(k-15)/21),*z.F) if k<36 else samp(z.Ag,*z.F)
        if s==0:return samp(z.A,*mx(z.c0,z.F,e((t-.2)/.65)))
        if s==1:return samp(z.A,*mx(z.c1,(z.c1[0]+z.c1[2]*.05,z.c1[1]+z.c1[2]*.04,z.c1[2]*.9),e(t)))
        if s==2:
            if k<14:return samp(z.A,*z.F)
            if k<28:return samp(z.move((k-13)/15),*z.F)
            return samp(glow(z.B,z.G,.95*e((k-27)/16)-(.12*(1-cos((k-60)/7)) if k>60 else 0)),*mx(z.F,z.c2,e((k-34)/38)))
        if k<16:return samp(z.Bg,*z.F)
        if k<36:return samp(z.move(1-(k-15)/21,True),*z.F)
        return samp(z.A,*z.F)
    def thumb(z):
        x0,x1,y0,y1=z.bb;h=max(y1-y0,(x1-x0)*.75)+36;h=min(max(h,400),750);w=h/.75;x=(x0+x1)/2-w/2;y=min(max((y0+y1)/2-h/2,0),754-h);return samp(z.Ag if z.on=='A' else glow(z.B,z.G,1),x,y,w,800,600)
if __name__=='__main__':
    C=json.load(open(P+'scripts/media-cuts.json',encoding='utf-8'))
    for s in sys.argv[2:]:
        z=Cut(s,C[s])
        if sys.argv[1]=='sheet':
            fr=[z.frame(i)[::2,::2] for i in(0,83,125,189,193,240,283)]+[z.thumb()[::2,::2]]
            fr=[np.pad(f[:360,:400],((0,360-min(360,f.shape[0])),(0,400-min(400,f.shape[1])),(0,0))) for f in fr];png(np.concatenate([np.concatenate(fr[:4],1),np.concatenate(fr[4:],1)],0),P+f'.media/{s}/cuts.jpg');print(s,'changed %.2f'%z.stat)
        else:render(z.frame,336,s,z.thumb());print(s,'done',flush=True)
