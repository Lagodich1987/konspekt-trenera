import math
def arrow(x1,y1,x2,y2,cls='f',head='ha',size=9):
    ang=math.atan2(y2-y1,x2-x1)
    bx=x2-size*math.cos(ang); by=y2-size*math.sin(ang)
    lx=bx+size*0.55*math.cos(ang+math.pi/2); ly=by+size*0.55*math.sin(ang+math.pi/2)
    rx=bx+size*0.55*math.cos(ang-math.pi/2); ry=by+size*0.55*math.sin(ang-math.pi/2)
    return (f'<line class="{cls}" x1="{x1}" y1="{y1}" x2="{bx:.1f}" y2="{by:.1f}"/>'
            f'<polygon class="{head}" points="{x2},{y2} {lx:.1f},{ly:.1f} {rx:.1f},{ry:.1f}"/>')
def F(x1,y1,x2,y2): return arrow(x1,y1,x2,y2,'f','ha')
def R(x1,y1,x2,y2): return arrow(x1,y1,x2,y2,'r','hr')
def axis(x,y,r=7): return f'<circle class="ax" cx="{x}" cy="{y}" r="{r}"/>'
def t(x,y,s,cls='',anchor='middle'):
    c=f' class="{cls}"' if cls else ''
    return f'<text{c} x="{x}" y="{y}" text-anchor="{anchor}">{s}</text>'
def ln(x1,y1,x2,y2,cls='ln'): return f'<line class="{cls}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"/>'
def svg(w,h,body,label): return f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{label}">'+''.join(body)+'</svg>'
def tri(x,y): return f'<polygon class="ax" points="{x},{y} {x-11},{y+18} {x+11},{y+18}"/>'

def levers():
    b=[]
    rows=[('1 род: ось между силой и сопротивлением',160,(60,'R','down'),(260,'F','down')),
          ('2 род: груз ближе к оси, выигрыш в силе',40,(150,'R','down'),(265,'F','up')),
          ('3 род: мышца ближе к оси, выигрыш в скорости',40,(265,'R','down'),(100,'F','up'))]
    for i,(title,fx,(rx,_,_),(fx2,_,fd)) in enumerate(rows):
        y0=i*100; y=y0+62
        b+=[t(160,y0+18,title,'m'), ln(30,y,290,y), tri(fx,y+2), R(rx,y-34,rx,y-4), t(rx+14,y-18,'R','ra','start')]
        if fd=='down': b+=[F(fx2,y-34,fx2,y-4), t(fx2+14,y-18,'F','fa','start')]
        else: b+=[F(fx2,y+34,fx2,y+4), t(fx2+14,y+28,'F','fa','start')]
    return svg(320,300,b,'Три рода рычагов')

def elbow():
    b=[ln(60,30,60,150), ln(60,150,280,150), axis(60,150),
       F(92,150,92,72), t(102,80,'F мышцы','fa','start'),
       '<rect class="ax" x="268" y="138" width="24" height="24" rx="4"/>',
       R(280,166,280,222), t(300,242,'груз 10 кг = 100 Н','ra','end'),
       ln(60,186,92,186,'thin'), t(76,203,'3 см','m'),
       ln(60,262,280,262,'thin'), t(170,256,'30 см','m'),
       t(48,174,'ось','m','end')]
    return svg(320,275,b,'Сгибание в локте: плечи силы мышцы и гантели')

def moment_arm():
    b=[axis(80,170), ln(80,170,250,90), '<circle class="dot" cx="250" cy="90" r="5"/>',
       ln(250,20,250,230,'thin'), R(250,90,250,165), t(262,140,'F','ra','start'),
       ln(80,170,250,170,'f'), t(165,192,'плечо силы d','fa'),
       t(150,112,'сегмент','m'), t(80,206,'ось сустава','m'),
       t(240,40,'линия действия силы','m','end')]
    return svg(320,240,b,'Плечо силы: перпендикуляр от оси до линии силы')

def stability():
    b=[]
    b+=[ln(40,200,120,200), '<circle class="dot" cx="80" cy="80" r="7"/>', t(80,66,'ЦМ'),
        ln(80,80,80,200,'thin'), ln(80,80,120,200,'thin'), t(108,150,'α','m','start'),
        t(80,228,'проекция внутри опоры','m'), t(80,246,'устойчиво','fa')]
    b+=[ln(185,200,265,200), '<circle class="dot" cx="292" cy="80" r="7"/>', t(292,66,'ЦМ'),
        ln(292,80,292,200,'thin'), t(240,228,'проекция за краем','m'), t(240,246,'нужен шаг или упор','ra')]
    b+=[t(80,24,'α — угол устойчивости','m'), t(240,24,'ЦМ сместился','m')]
    return svg(320,256,b,'Центр масс и площадь опоры')

def squat():
    b=[]
    ank,kn,hip,sh=(60,232),(105,170),(52,135),(70,42)
    b+=[ln(40,234,100,234), ln(*ank,*kn), ln(*kn,*hip), ln(*hip,*sh),
        '<rect class="ax" x="55" y="34" width="30" height="12" rx="3"/>',
        ln(70,20,70,250,'thin'), axis(*kn,6), axis(*hip,6), axis(*ank,5),
        ln(kn[0],kn[1],70,kn[1],'f'), t(116,166,'d колена','fa','start'),
        ln(hip[0],hip[1],70,hip[1],'f'), t(44,130,'d таза','fa','end'),
        t(75,272,'колено-доминантный','m')]
    ank,kn,hip,sh=(212,232),(240,175),(168,140),(226,58)
    b+=[ln(196,234,256,234), ln(*ank,*kn), ln(*kn,*hip), ln(*hip,*sh),
        '<rect class="ax" x="211" y="50" width="30" height="12" rx="3"/>',
        ln(226,20,226,250,'thin'), axis(*kn,6), axis(*hip,6), axis(*ank,5),
        ln(kn[0],kn[1],226,kn[1],'f'), t(252,180,'d колена','fa','start'),
        ln(hip[0],hip[1],226,hip[1],'f'), t(160,144,'d таза','fa','end'),
        t(235,272,'тазо-доминантный','m')]
    return svg(320,282,b,'Плечи силы в колене и тазобедренном при разных приседах')

def flyes():
    b=[]
    b+=[axis(40,110), ln(40,110,160,140), '<circle class="dot" cx="160" cy="140" r="9"/>',
        ln(160,60,160,215,'thin'), R(160,150,160,205),
        ln(40,110,160,110,'f'), t(100,100,'d большое','fa'),
        t(90,30,'низ: руки разведены','m'), t(90,48,'момент максимальный','fa')]
    b+=[ln(250,190,250,80), axis(250,190), '<circle class="dot" cx="250" cy="72" r="9"/>',
        ln(250,40,250,225,'thin'), R(262,82,262,150), t(272,120,'F','ra','start'),
        t(250,30,'верх: над плечом','m'), t(250,248,'d ≈ 0','fa'), t(250,266,'момент почти исчез','m')]
    return svg(320,280,b,'Разведения с гантелями: плечо силы внизу и вверху')

SVGS={'levers':levers,'elbow':elbow,'moment_arm':moment_arm,'stability':stability,'squat':squat,'flyes':flyes}
if __name__=='__main__':
    import sys,re,glob
    for p in sys.argv[1:]:
        s=open(p).read()
        s2=re.sub(r'@@svg:(\w+)@@', lambda m: '```svg\n'+SVGS[m.group(1)]()+'\n```', s)
        open(p,'w').write(s2)
    # preview
    if not sys.argv[1:]:
        html='<html><head><link rel="stylesheet" href="style.css"></head><body><div class="md">'+''.join('<figure class="fig">'+f()+'<figcaption>'+k+'</figcaption></figure>' for k,f in SVGS.items())+'</div></body></html>'
        open('/home/claude/konspekt-trenera/_preview.html','w').write(html)
