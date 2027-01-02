# Draws img/seals.svg: thirteen pieces of sacred geometry, worked out with a compass and a ruler, one symbol each.
from math import cos,sin,pi,sqrt
P=lambda r,a,c=24:(c+r*cos(a),c+r*sin(a))
f=lambda v:f'{v:.2f}'.rstrip('0').rstrip('.')
C=lambda x,y,r,e='':f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}"{e}/>'
poly=lambda pts,close=True,e='':f'<path d="M'+'L'.join(f'{f(x)} {f(y)}' for x,y in pts)+('Z' if close else '')+f'"{e}/>'
up=-pi/2; ring=lambda n,r,a=up:[P(r,a+2*pi*k/n) for k in range(n)]
F=' fill="currentColor" fill-opacity=".22"'; T=' stroke-width=".7"'; S={}
S['seed']=C(24,24,7.3,F)+''.join(C(x,y,7.3) for x,y in ring(6,7.3))+C(24,24,14.6)+C(24,24,21)
fl=[(24,24)]+ring(6,5.25)+[(24+5.25*(a+b/2),24+5.25*b*sqrt(3)/2) for a in range(-2,3) for b in range(-2,3) if max(abs(a),abs(b),abs(a+b))==2]
S['flower']=''.join(C(x,y,5.25,T) for x,y in fl)+C(24,24,15.75)+C(24,24,21,F)
m=[(24,24)]+ring(6,8.6)+ring(6,17.2)
S['metatron']=''.join(poly([m[i],m[j]],0,' stroke-width=".5"') for i in range(13) for j in range(i+1,13))+''.join(C(x,y,3.6,F) for x,y in m)
S['merkaba']=poly(ring(3,21),1,F)+poly(ring(3,21,pi/2),1,F)+poly(ring(6,21),1,T)+C(24,24,6)
sr=[(18,-15,12),(15,13,-16),(12.5,-9,16),(11,9,-11),(8.5,-5,8),(6.5,6,-5)]
S['sri']=''.join(poly([(24-w,24+b),(24+w,24+b),(24,24+t)],1,' stroke-width="1"') for w,t,b in sr)+C(24,24,1.6,' fill="currentColor"')+C(24,24,19)+C(24,24,22,' stroke-dasharray="3.5 2"')
S['vesica']=C(17,24,14)+C(31,24,14)+f'<path d="M24 11.88A14 14 0 0 1 24 36.12A14 14 0 0 1 24 11.88Z"{F}/>'+C(24,24,4)
S['torus']=''.join(C(x,y,10.5,' stroke-width=".8"') for x,y in ring(14,10.5))+C(24,24,21)
sp=[P(1.1*1.17435**k,up+k*pi/6) for k in range(0,19)]
S['spiral']=poly(sp,0,' stroke-width="2.4"')+''.join(C(*P(1.1*1.17435**k,up+k*pi/6),.35+k*.11,' fill="currentColor" stroke="none"') for k in range(6,19,2))+C(24,24,21.5,T)
t=[(24,4),(13,11),(35,11),(13,22),(35,22),(24,27),(13,33),(35,33),(24,37),(24,45)]
S['tree']=''.join(poly([t[a],t[b]],0,' stroke-width=".8"') for a,b in [(0,1),(0,2),(1,2),(1,3),(2,4),(3,4),(0,5),(1,5),(2,5),(3,5),(4,5),(3,6),(4,7),(5,6),(5,7),(6,7),(5,8),(6,8),(7,8),(8,9)])+''.join(C(x,y,3,' fill="#150a3a"') for x,y in t)
n=ring(9,20); S['ennead']=''.join(poly([n[k],n[k+3],n[k+6]],1,F.replace('.22','.1')) for k in range(3))+C(24,24,20)+''.join(C(x,y,2,' fill="currentColor"') for x,y in n)
p=ring(5,20); S['pentacle']=poly([p[i] for i in (0,2,4,1,3)],1,F)+poly(p,1,T)+C(24,24,22)
h=ring(7,20); S['seven']=poly([h[i*3%7] for i in range(7)],1,F)+poly([h[i*2%7] for i in range(7)],1,T)+C(24,24,22)
a=ring(6,20); b=ring(3,10.5); S['solid']=poly(a)+poly(b,1,F)+''.join(poly([b[i],a[(2*i+k)%6]],0,T) for i in range(3) for k in (-1,0,1))
open('img/seals.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg">'+''.join(f'<symbol id="{k}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round">{v}</symbol>' for k,v in S.items())+'</svg>\n')
print(list(S))
