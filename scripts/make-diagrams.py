# Draws the blog diagrams in content/blog/diagrams/*.svg. Run: python3 scripts/make-diagrams.py
# Site colors only; ink text, never white or red text on yellow. Text is 18 units or more
# in a 720-wide drawing so it stays readable on a phone. Every label must match the post.
import math, os
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'content', 'blog', 'diagrams')
Y,INK,TEAL,PINK,CREAM,WHITE,RED='#FFC400','#1E1716','#63BFB3','#D59BB4','#FBEFD5','#FFFBF0','#FF4D4D'
def svg(name,w,h,title,desc,body):
    s=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-labelledby="{name}-t {name}-d" font-weight="700" fill="{INK}">
<title id="{name}-t">{title}</title>
<desc id="{name}-d">{desc}</desc>
{body}
</svg>
'''
    open(os.path.join(OUT,name+'.svg'),'w').write(s)
def wave(x0,x1,yc,amp,cycles,sign=1,steps=240):
    pts=[]
    for i in range(steps+1):
        x=x0+(x1-x0)*i/steps; y=yc-sign*amp*math.sin(2*math.pi*cycles*i/steps)
        pts.append(f'{x:.1f},{y:.1f}')
    return 'M'+' L'.join(pts)
def T(x,y,t,size=26,anchor='start',weight=None,fill=None):
    w=' font-weight="%s"'%weight if weight else ''
    f=' fill="%s"'%fill if fill else ''
    return '<text x="%s" y="%s" font-size="%s" text-anchor="%s"%s%s>%s</text>'%(x,y,size,anchor,w,f,t)

# 1. Noise canceling
b=[]
def sign(y,ch):
    return f'<circle cx="360" cy="{y}" r="22" fill="{Y}" stroke="{INK}" stroke-width="3"/>'+T(360,y+11,ch,32,'middle',900)
rows=[(98,40,'The noise around you',PINK,1,'Microphones hear it.',172),(306,248,'The opposite wave ("anti-noise")',TEAL,-1,'The headphones play it.',380)]
for yc,ty,label,col,sg,sub,sy in rows:
    b.append(T(40,ty,label,28,weight=900))
    b.append(f'<rect x="40" y="{yc-40}" width="640" height="80" rx="16" fill="{WHITE}" stroke="{INK}" stroke-width="3"/>')
    b.append(f'<path d="{wave(60,660,yc,26,4,sg)}" fill="none" stroke="{col}" stroke-width="9" stroke-linecap="round"/>')
    b.append(f'<path d="{wave(60,660,yc,26,4,sg)}" fill="none" stroke="{INK}" stroke-width="2.5" stroke-linecap="round"/>')
    b.append(T(680,sy,sub,22,'end',600))
b.append(sign(204,'+')); b.append(sign(414,'='))
b.append(T(40,462,'What reaches your ear',28,weight=900))
b.append(f'<rect x="40" y="480" width="640" height="80" rx="16" fill="{CREAM}" stroke="{INK}" stroke-width="3"/>')
b.append(f'<path d="{wave(60,660,520,3,4,1)}" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>')
svg('noise-canceling-waves',720,580,'How noise canceling works',
 'Top: a wavy line for the noise around you. Middle: the same wave flipped upside down, which the headphones play. Bottom: the two added together make an almost flat line, so much of the noise cancels.','\n'.join(b))

# 2. Prices: left digit
b=[]
def price_row(y0,a,b_,head,verdict):
    out=[T(40,y0,head,28,weight=900)]
    for i,p in enumerate([a,b_]):
        x=40+i*330
        out.append(f'<rect x="{x}" y="{y0+20}" width="300" height="110" rx="18" fill="{WHITE}" stroke="{INK}" stroke-width="3"/>')
        out.append(f'<rect x="{x+66}" y="{y0+36}" width="52" height="78" rx="10" fill="{Y}" stroke="{INK}" stroke-width="3"/>')
        out.append(T(x+28,y0+98,'$',60,weight=900))
        out.append(T(x+92,y0+98,p[1],60,'middle',900))
        out.append(T(x+124,y0+98,p[2:],60,weight=900,fill='#7a6d69'))
    out.append(T(40,y0+172,verdict,25,weight=700))
    return out
b+=price_row(50,'$2.99','$3.00','One cent apart, different first digit','→ $2.99 felt cheaper. The eye stops at 2 vs. 3.')
y=360
b.append(T(360,272,'Where $2.99 really is, and where it feels',22,'middle',700))
b.append(f'<line x1="60" y1="{y}" x2="660" y2="{y}" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')
for v,lab in [(2.0,'$2'),(2.5,'$2.50'),(3.0,'$3')]:
    x=60+(v-2)*600
    b.append(f'<line x1="{x}" y1="{y-14}" x2="{x}" y2="{y+14}" stroke="{INK}" stroke-width="4"/>'+T(x,y+46,lab,24,'middle',800))
x299=60+0.99*600
b.append(f'<path d="M{x299-8:.1f},{y-20} C {x299-100:.1f},{y-78} 190,{y-78} 92,{y-24}" fill="none" stroke="{INK}" stroke-width="3" stroke-dasharray="8 7"/>')
b.append(f'<path d="M92,{y-24} l20,-1 M92,{y-24} l9,-17" stroke="{INK}" stroke-width="3" fill="none" stroke-linecap="round"/>')
b.append(f'<circle cx="{x299:.1f}" cy="{y}" r="11" fill="{PINK}" stroke="{INK}" stroke-width="3"/>')
b.append(T(x299-26,y+46,'$2.99 is here',22,'end',900))
b+=price_row(470,'$3.59','$3.60','One cent apart, same first digit','→ No real difference. Both start with 3.')
svg('prices-left-digit',720,670,'Why $2.99 feels cheaper than $3.00',
 'Two price tags, $2.99 and $3.00, with the first digit highlighted: 2 and 3. On a number line from $2 to $3, $2.99 sits right next to $3, but a dashed arrow shows it feels close to $2. Below, $3.59 and $3.60 share the first digit 3, and the 9 ending made no real difference.','\n'.join(b))

# 3. School bus danger zone (top-down, front to the right; the bus's left side at the top, curb at the bottom)
b=[]
RT=lambda x,y,t,size=18: f'<text x="{x}" y="{y}" font-size="{size}" text-anchor="middle" font-weight="800" transform="rotate(-90 {x} {y})">{t}</text>'
b.append(T(40,42,'The danger zone: where the driver',26,weight=900))
b.append(T(40,74,"can't see your child",26,weight=900))
b.append(T(375,172,'Left side, 10 ft: always dangerous (passing cars)',20,'middle',800))
b.append(f'<rect x="110" y="190" width="530" height="220" rx="22" fill="{PINK}" fill-opacity=".45" stroke="{INK}" stroke-width="3" stroke-dasharray="10 8"/>')
b.append(f'<rect x="430" y="190" width="70" height="220" fill="{RED}" fill-opacity=".35"/>')
b.append(f'<rect x="170" y="250" width="260" height="100" rx="16" fill="{Y}" stroke="{INK}" stroke-width="4"/>')
b.append(f'<rect x="388" y="262" width="28" height="76" rx="6" fill="{WHITE}" stroke="{INK}" stroke-width="3"/>')
b.append(T(282,310,'SCHOOL BUS',26,'middle',900))
b.append(RT(146,300,'10 ft behind'))
b.append(RT(458,300,'First 10 ft:')); b.append(RT(482,300,'most dangerous'))
b.append(T(572,290,'Up to 30 ft',20,'middle',800)); b.append(T(572,316,'in front',20,'middle',800))
b.append(T(300,392,'Right side, 10 ft',20,'middle',800))
b.append(f'<path d="M515,446 V182" stroke="{INK}" stroke-width="4" stroke-dasharray="3 10" stroke-linecap="round"/>')
b.append(f'<rect x="0" y="446" width="720" height="16" fill="#cfc3b0" stroke="{INK}" stroke-width="3"/>')
b.append(T(700,492,'Curb',22,'end',800))
b.append(f'<circle cx="62" cy="522" r="13" fill="{TEAL}" stroke="{INK}" stroke-width="3"/>')
b.append(T(86,530,'Wait 10 ft (5 giant steps) back from the curb.',21,weight=700))
b.append(T(40,578,'Cross at least 10 ft (5 giant steps) in front',21,weight=700))
b.append(T(40,606,'of the bus, along the dotted line.',21,weight=700))
b.append(T(40,636,'Not to scale.',18,weight=600,fill='#5c4c45'))
svg('school-bus-danger-zone',720,650,'The danger zone around a school bus',
 'Top-down view of a school bus facing right. A shaded zone surrounds it: 10 feet on the left side, which is always dangerous because of passing cars, 10 feet on the right side, 10 feet behind, and up to 30 feet in front, where the first 10 feet are the most dangerous. A child waits 10 feet, or five giant steps, back from the curb. A dotted line shows crossing at least 10 feet, or five giant steps, in front of the bus. Not to scale.','\n'.join(b))

# 4. Airplane window: corners + panes
b=[]
b.append(T(40,44,'Why round?',30,weight=900))
sx,sy,sw,sh=70,110,220,170
b.append(f'<rect x="{sx}" y="{sy}" width="{sw}" height="{sh}" fill="{TEAL}" stroke="{INK}" stroke-width="5"/>')
for (x,y) in [(sx,sy),(sx+sw,sy),(sx,sy+sh),(sx+sw,sy+sh)]:
    b.append(f'<circle cx="{x}" cy="{y}" r="22" fill="{RED}" fill-opacity=".55"/>')
    for k in range(8):
        a=k*math.pi/4; b.append(f'<line x1="{x+28*math.cos(a):.1f}" y1="{y+28*math.sin(a):.1f}" x2="{x+40*math.cos(a):.1f}" y2="{y+40*math.sin(a):.1f}" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>')
b.append(T(sx+sw/2,352,'Sharp corners:',24,'middle',900))
b.append(T(sx+sw/2,382,'stress piles up in one spot',22,'middle',700))
rx_,rw=460,200
b.append(f'<rect x="{rx_}" y="{sy}" width="{rw}" height="{sh}" rx="66" fill="{TEAL}" stroke="{INK}" stroke-width="5"/>')
for d in (18,34):
    b.append(f'<rect x="{rx_-d}" y="{sy-d}" width="{rw+2*d}" height="{sh+2*d}" rx="{66+d}" fill="none" stroke="{Y}" stroke-width="6"/>')
    b.append(f'<rect x="{rx_-d}" y="{sy-d}" width="{rw+2*d}" height="{sh+2*d}" rx="{66+d}" fill="none" stroke="{INK}" stroke-width="1.5" stroke-dasharray="3 9"/>')
b.append(T(rx_+rw/2,352,'Curves:',24,'middle',900))
b.append(T(rx_+rw/2,382,'stress flows around the edge',22,'middle',700))
b.append(f'<line x1="40" y1="420" x2="680" y2="420" stroke="{INK}" stroke-width="2" stroke-dasharray="4 8"/>')
b.append(T(40,470,'The three panes, seen from the side',30,weight=900))
b.append(T(40,520,'Cabin',24,weight=900)); b.append(T(680,520,'Outside',24,'end',900))
top,bot=540,740; mid=(top+bot)/2
b.append(f'<rect x="140" y="{top}" width="22" height="{bot-top}" rx="8" fill="{WHITE}" stroke="{INK}" stroke-width="3"/>')
b.append(f'<rect x="350" y="{top}" width="30" height="{mid-14-top}" rx="8" fill="{TEAL}" stroke="{INK}" stroke-width="3"/>')
b.append(f'<rect x="350" y="{mid+14}" width="30" height="{bot-mid-14}" rx="8" fill="{TEAL}" stroke="{INK}" stroke-width="3"/>')
b.append(f'<rect x="560" y="{top}" width="46" height="{bot-top}" rx="8" fill="{TEAL}" stroke="{INK}" stroke-width="3"/>')
b.append(f'<path d="M190,{mid} H546" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>')
b.append(f'<path d="M550,{mid} l-18,-11 v22 z" fill="{INK}"/>')
b.append(T(182,mid+36,'Air at',20,weight=800)); b.append(T(182,mid+60,'cabin pressure',20,weight=800))
for cx,a,c in [(151,'Inner','scratch pane'),(365,'Middle','tiny breather hole'),(583,'Outer','takes the pressure')]:
    b.append(T(cx,bot+40,a,22,'middle',900)); b.append(T(cx,bot+66,c,20,'middle',700))
svg('airplane-window-corners-panes',720,820,'Why airplane windows are round, and what the tiny hole does',
 'Top: a square window with stress bursts at all four sharp corners, next to a rounded window with lines flowing smoothly around its curved edge. Bottom: a side view of the three panes, from the cabin outward. The inner scratch pane is nearest the cabin, the middle pane has a tiny breather hole, and the outer pane takes the pressure. An arrow shows the air between the panes, at cabin pressure, passing through the hole to the outer pane.','\n'.join(b))

# 5. Elevator buttons
b=[]
def button(cx,cy,kind):
    o=[f'<circle cx="{cx}" cy="{cy}" r="78" fill="{CREAM}" stroke="{INK}" stroke-width="5"/>',f'<line x1="{cx}" y1="{cy-38}" x2="{cx}" y2="{cy+38}" stroke="{INK}" stroke-width="5"/>']
    if kind=='open':
        o.append(f'<path d="M{cx-42},{cy} l30,-22 v44 z M{cx+42},{cy} l-30,-22 v44 z" fill="{INK}"/>')
    else:
        o.append(f'<path d="M{cx-42},{cy-22} l30,22 l-30,22 z M{cx+42},{cy-22} l-30,22 l30,22 z" fill="{INK}"/>')
    return '\n'.join(o)
b.append(f'<rect x="40" y="30" width="300" height="420" rx="22" fill="{TEAL}" stroke="{INK}" stroke-width="4"/>')
b.append(button(190,150,'open'))
b.append(T(190,280,'Door open',30,'middle',900)); b.append(T(190,320,'Works. It holds',24,'middle',700)); b.append(T(190,350,'the doors for',24,'middle',700)); b.append(T(190,380,'someone coming.',24,'middle',700))
b.append(f'<rect x="380" y="30" width="300" height="420" rx="22" fill="{PINK}" stroke="{INK}" stroke-width="4"/>')
b.append(button(530,150,'close'))
b.append(T(530,280,'Door close',30,'middle',900)); b.append(T(530,320,'In many US',24,'middle',700)); b.append(T(530,350,"elevators, it won't",24,'middle',700)); b.append(T(530,380,'close them faster.',24,'middle',700))
b.append(T(40,500,'Doors must stay fully open at least 3 seconds',23,weight=700))
b.append(T(40,530,'after a call from inside the car (2010 ADA Standards).',23,weight=700))
b.append(T(40,570,'In firefighter mode, the doors close only while',23,weight=700))
b.append(T(40,600,'a firefighter holds the close button down.',23,weight=700))
svg('elevator-buttons',720,620,'Which elevator button actually works',
 'Two elevator buttons. Left, the door-open button, with arrows pointing apart: it works and holds the doors for someone coming. Right, the door-close button, with arrows pointing together: in many US elevators it will not close the doors faster. Below: doors must stay fully open at least 3 seconds after a call from inside the car under the 2010 ADA Standards, and in firefighter mode the doors close only while a firefighter holds the close button.','\n'.join(b))
print('done')

# ---------- Batch 1: body and health ----------
def box(x,y,w,h,fill=WHITE,rx=18,sw=3): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{INK}" stroke-width="{sw}"/>'
def arrow(x1,y1,x2,y2,w=5):
    a=math.atan2(y2-y1,x2-x1); hx,hy=x2-18*math.cos(a),y2-18*math.sin(a)
    l=(hx-11*math.sin(a),hy+11*math.cos(a)); r=(hx+11*math.sin(a),hy-11*math.cos(a))
    return f'<line x1="{x1}" y1="{y1}" x2="{hx:.1f}" y2="{hy:.1f}" stroke="{INK}" stroke-width="{w}" stroke-linecap="round"/><path d="M{x2},{y2} L{l[0]:.1f},{l[1]:.1f} L{r[0]:.1f},{r[1]:.1f} z" fill="{INK}"/>'
def num(cx,cy,n,fill=Y): return f'<circle cx="{cx}" cy="{cy}" r="22" fill="{fill}" stroke="{INK}" stroke-width="3"/>'+T(cx,cy+9,str(n),24,'middle',900)

# 1. Voice: two paths
b=[T(40,44,'When you talk, you hear yourself two ways',28,weight=900)]
def head(cx,cy):
    return (f'<circle cx="{cx}" cy="{cy}" r="92" fill="{CREAM}" stroke="{INK}" stroke-width="4"/>'
            f'<path d="M{cx-92},{cy+4} q-16,8 0,16" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
            f'<path d="M{cx+70},{cy-20} a22,26 0 1 1 0,44" fill="{PINK}" stroke="{INK}" stroke-width="4"/>'
            f'<circle cx="{cx+54}" cy="{cy+2}" r="9" fill="{INK}"/>')
hx,hy=200,230
b.append(head(hx,hy))
b.append(f'<path d="M{hx-100},{hy+26} C {hx-90},{hy+170} {hx+120},{hy+160} {hx+84},{hy+34}" fill="none" stroke="{TEAL}" stroke-width="9" stroke-linecap="round"/>')
b.append(f'<path d="M{hx-100},{hy+26} C {hx-90},{hy+170} {hx+120},{hy+160} {hx+84},{hy+34}" fill="none" stroke="{INK}" stroke-width="2.5" stroke-dasharray="10 8"/>')
b.append(f'<path d="M{hx-74},{hy+12} H{hx+44}" stroke="{PINK}" stroke-width="12" stroke-linecap="round"/><path d="M{hx-74},{hy+12} H{hx+44}" stroke="{INK}" stroke-width="2.5"/>')
b.append(T(40,440,'Through the air',22,weight=900)); b.append(T(40,466,'(dashed)',20,weight=600))
b.append(T(40,104,'Through your bones (solid):',22,weight=900)); b.append(T(40,130,'your skull boosts the low notes',20,weight=700))
b.append(f'<line x1="372" y1="90" x2="372" y2="500" stroke="{INK}" stroke-width="2" stroke-dasharray="4 8"/>')
b.append(T(400,104,'A recording',24,weight=900)); b.append(T(400,130,'gets the air only',20,weight=700))
mx,my=600,250
b.append(f'<rect x="{mx-28}" y="{my-70}" width="56" height="96" rx="28" fill="{TEAL}" stroke="{INK}" stroke-width="4"/>')
b.append(f'<path d="M{mx-44},{my} a44,44 0 0 0 88,0" fill="none" stroke="{INK}" stroke-width="4"/><line x1="{mx}" y1="{my+44}" x2="{mx}" y2="{my+84}" stroke="{INK}" stroke-width="4"/><line x1="{mx-30}" y1="{my+84}" x2="{mx+30}" y2="{my+84}" stroke="{INK}" stroke-width="4"/>')
for i,r in enumerate((30,60,90)):
    b.append(f'<path d="M{430+i*0},{my-10} m0,0" />')
b.append(f'<path d="M420,{my-18} C 470,{my-60} 520,{my-40} {mx-40},{my-20}" fill="none" stroke="{TEAL}" stroke-width="9" stroke-linecap="round"/><path d="M420,{my-18} C 470,{my-60} 520,{my-40} {mx-40},{my-20}" fill="none" stroke="{INK}" stroke-width="2.5" stroke-dasharray="10 8"/>')
b.append(T(400,400,"That's also what",22,weight=800)); b.append(T(400,428,'other people hear.',22,weight=800))
b.append(T(40,530,'So your recorded voice sounds higher and thinner',22,weight=800)); b.append(T(40,558,'than the one in your head.',22,weight=800))
svg('voice-two-paths',720,580,'Why your voice sounds different on a recording',
 'Left: a head talking, with two paths to the ear. A dashed path goes through the air from the mouth around to the ear. A solid path goes straight through the head, through the bones, which boost the low notes. Right: a microphone picks up only the dashed air path, which is also what other people hear.','\n'.join(b))

# 2. Fingers: the nerve chain
b=[T(40,44,'Wrinkles are made by your nerves',28,weight=900)]
steps=[('Warm water on your fingers',TEAL),('Nerves send a signal, on their own',PINK),('Tiny blood vessels in the fingertip narrow',Y),('The skin folds into wrinkles',TEAL)]
for i,(t,c) in enumerate(steps):
    y=80+i*100
    b.append(box(40,y,640,72,c)); b.append(num(84,y+36,i+1,WHITE)); b.append(T(124,y+45,t,24,weight=800))
    if i<3: b.append(arrow(360,y+74,360,y+98,4))
b.append(box(40,488,640,104,CREAM))
b.append(T(64,526,'Nerve supply cut or numbed?',24,weight=900))
b.append(T(64,560,'The finger stays smooth, even after a long soak.',22,weight=700))
b.append(T(64,586,'(Lewis and Pickering, 1930s)',18,weight=600,fill='#5c4c45'))
svg('fingers-wrinkle-nerves',720,610,'How your nerves make your fingers wrinkle in water',
 'Four steps: warm water on your fingers, nerves send a signal on their own, tiny blood vessels in the fingertip narrow, and the skin folds into wrinkles. Below: if the nerve supply is cut or numbed, the finger stays smooth even after a long soak, as Lewis and Pickering saw in the 1930s.','\n'.join(b))

# 3. Knuckles: joint before and at the pop
b=[T(40,44,'What makes the pop',28,weight=900)]
def joint(x0,gap,cavity):
    o=[f'<rect x="{x0}" y="150" width="90" height="110" rx="40" fill="{WHITE}" stroke="{INK}" stroke-width="4"/>',
       f'<rect x="{x0+90+gap}" y="150" width="90" height="110" rx="40" fill="{WHITE}" stroke="{INK}" stroke-width="4"/>']
    o.insert(0,f'<rect x="{x0+50}" y="130" width="{80+gap}" height="150" rx="30" fill="{TEAL}" fill-opacity=".6" stroke="{INK}" stroke-width="3" stroke-dasharray="8 6"/>')
    if cavity: o.append(f'<ellipse cx="{x0+90+gap/2}" cy="205" rx="{gap/2-4}" ry="34" fill="{CREAM}" stroke="{INK}" stroke-width="3"/>')
    return '\n'.join(o)
b.append(joint(50,14,False)); b.append(T(147,320,'Before',24,'middle',900)); b.append(T(147,348,'Joint fluid fills the gap',20,'middle',700))
b.append(arrow(300,205,380,205,5)); b.append(T(340,180,'Pull',20,'middle',900))
b.append(joint(410,70,True)); b.append(T(535,320,'The pop',24,'middle',900)); b.append(T(535,348,'A gas-filled space forms',20,'middle',700))
b.append(T(535,110,'surfaces separate all at once',20,'middle',700))
b.append(box(40,390,640,150,CREAM))
b.append(T(64,428,'A 2015 MRI study saw the space form at the moment',22,weight=800))
b.append(T(64,456,'of the pop, in less than 310 milliseconds.',22,weight=800))
b.append(T(64,496,'The older idea, still on many pages:',20,weight=700))
b.append(T(64,522,'bubbles bursting in the fluid.',20,weight=700))
svg('knuckle-pop-joint',720,560,'What happens inside a knuckle when it pops',
 'Left: two bone ends with joint fluid in the gap between them. An arrow labeled pull. Right: the bone ends separate all at once and a gas-filled space forms in the fluid, which is the pop. Below: a 2015 MRI study saw the space form at the moment of the pop, in less than 310 milliseconds. The older idea, bubbles bursting in the fluid, is still on many pages.','\n'.join(b))

# 4. Hypnic jerk timeline
b=[T(40,44,'The jerk comes as you drift off',28,weight=900)]
y=200
b.append(f'<path d="M60,{y-70} C 200,{y-70} 260,{y+40} 380,{y+50} S 600,{y+70} 660,{y+70}" fill="none" stroke="{TEAL}" stroke-width="10" stroke-linecap="round"/>')
b.append(f'<path d="M60,{y-70} C 200,{y-70} 260,{y+40} 380,{y+50} S 600,{y+70} 660,{y+70}" fill="none" stroke="{INK}" stroke-width="2.5"/>')
b.append(T(60,y-90,'Awake',22,weight=900)); b.append(T(660,y+110,'Light sleep',22,'end',900))
jx,jy=300,y+20
b.append(f'<path d="M{jx-40},{jy} l16,-60 l14,44 l16,-70 l14,56 l14,-36" fill="none" stroke="{RED}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>')
b.append(T(jx+30,jy-96,'Jerk!',26,'middle',900))
b.append(T(40,y+170,'Reported in 60% to 70% of people,',24,weight=800))
b.append(T(40,y+200,'usually only now and then.',24,weight=800))
b.append(T(40,y+252,'More often with:',22,weight=900))
for i,t in enumerate(['Caffeine','Hard exercise','Too little sleep','Stress']):
    cx,cy=40+(i%2)*320,y+272+(i//2)*56
    b.append(f'<rect x="{cx}" y="{cy}" width="300" height="44" rx="22" fill="{Y}" stroke="{INK}" stroke-width="3"/>'+T(cx+150,cy+29,t,20,'middle',800))
svg('hypnic-jerk-timeline',720,590,'When a hypnic jerk happens',
 'A line slopes down from awake to light sleep. A red zigzag labeled jerk sits where you drift off, between the two. Below: reported in 60% to 70% of people, usually only now and then. More often with caffeine, hard exercise, too little sleep and stress.','\n'.join(b))

# 5. Runny nose
b=[T(40,44,'Your nose is a heater and humidifier',28,weight=900)]
b.append(box(40,110,170,120,WHITE)); b.append(T(125,158,'Cold, dry',22,'middle',900)); b.append(T(125,186,'air in',22,'middle',900))
b.append(arrow(214,170,262,170,5))
b.append(box(266,90,220,160,PINK)); b.append(T(376,130,'Nose',26,'middle',900))
b.append(T(376,166,'about 26–30°C',20,'middle',800)); b.append(T(376,192,'(79–86°F)',20,'middle',700)); b.append(T(376,226,'about 100% humid',20,'middle',800))
b.append(arrow(490,170,538,170,5))
b.append(box(542,110,138,120,TEAL)); b.append(T(611,158,'Warm,',22,'middle',900)); b.append(T(611,186,'wet air',22,'middle',900)); b.append(T(611,214,'to lungs',20,'middle',700))
b.append(f'<path d="M376,262 c-16,26 -16,44 0,52 c16,-8 16,-26 0,-52 z" fill="{TEAL}" stroke="{INK}" stroke-width="3"/>')
b.append(T(410,292,'Nerves tell the nose to make',22,weight=800)); b.append(T(410,320,'extra fluid: the drip',22,weight=800))
b.append(box(40,370,640,110,CREAM))
b.append(T(64,414,'You can lose up to 300–400 mL of fluid a day',22,weight=800))
b.append(T(64,444,'through your nose (about 10–14 fl oz).',22,weight=800))
svg('runny-nose-heater',720,500,'Why your nose runs in the cold',
 'Cold, dry air goes into the nose, which warms it to about 26 to 30 degrees Celsius, 79 to 86 Fahrenheit, and makes it about 100% humid before it goes to the lungs. Nerves tell the nose to make extra fluid, which drips. You can lose up to 300 to 400 milliliters of fluid a day through your nose, about 10 to 14 fluid ounces.','\n'.join(b))

# 6. Mosquito cues
b=[T(40,44,'How a mosquito finds you',28,weight=900)]
cues=[('Carbon dioxide in your breath','sensed by its antennae',TEAL),('Your body heat','',PINK),('How your skin smells','sensed by its palps',Y)]
y=80
for t,s_,c in cues:
    h=74 if s_ else 56
    b.append(box(40,y,640,h,c)); b.append(T(64,y+(34 if s_ else 37),t,24,weight=900))
    if s_: b.append(T(64,y+60,s_,20,weight=700))
    y+=h+18
b.append(T(40,390,'Skin smell made the big difference in a 2022 study:',22,weight=900))
base=600
b.append(f'<rect x="60" y="430" width="560" height="60" rx="10" fill="{PINK}" stroke="{INK}" stroke-width="3"/>')
b.append(T(80,470,'Top volunteer: about 100 times as appealing',22,weight=900))
b.append(f'<rect x="60" y="506" width="6" height="60" rx="2" fill="{PINK}" stroke="{INK}" stroke-width="3"/>')
b.append(T(84,546,'Least attractive volunteer',22,weight=800))
svg('mosquito-cues',720,590,'How mosquitoes find people, and how big the difference can be',
 'Three cues female mosquitoes use: carbon dioxide in your breath, sensed by the antennae, your body heat, and how your skin smells, sensed by the palps. Below, from a 2022 study: a long bar for the top volunteer, about 100 times as appealing to mosquitoes as the least attractive volunteer, shown as a tiny bar.','\n'.join(b))

# 7. Five-second rule
b=[T(40,44,"Germs don't wait five seconds",28,weight=900)]
b.append(box(40,72,640,70,Y)); b.append(T(64,116,'Bacteria can move onto food in under 1 second.',24,weight=900))
b.append(T(40,190,'Wetter food picked up more',24,weight=900))
foods=[('Watermelon','most; up to about 97% in some tests',600),('Bread, buttered bread','less',330),('Gummy candy','least',170)]
for i,(f_,note,w) in enumerate(foods):
    y=210+i*66
    b.append(f'<rect x="40" y="{y}" width="{w}" height="50" rx="10" fill="{PINK}" stroke="{INK}" stroke-width="3"/>')
    b.append(T(56,y+33,f_,21,weight=900))
    if w<560: b.append(T(40+w+16,y+33,note,20,weight=700))
b.append(T(220,243,'most: up to about 97% in some tests',19,weight=700))
b.append(T(40,445,'Surface matters too',24,weight=900))
b.append(box(40,462,310,100,TEAL)); b.append(T(195,500,'Tile, wood, steel',22,'middle',900)); b.append(T(195,530,'passed on more',20,'middle',700))
b.append(box(370,462,310,100,CREAM)); b.append(T(525,500,'Carpet',22,'middle',900)); b.append(T(525,528,'passed on fewer',20,'middle',700)); b.append(T(525,552,'(still not clean)',18,'middle',600))
b.append(T(40,596,'Bar lengths show the order, not exact amounts.',18,weight=600,fill='#5c4c45'))
svg('five-second-rule-transfer',720,612,'What the five-second rule tests found',
 'Bacteria can move onto food in under one second. Wetter food picked up more: watermelon the most, up to about 97% in some tests, then bread and buttered bread, and gummy candy the least. Surfaces matter too: tile, wood and steel passed on more bacteria, and carpet passed on fewer, though carpet is still not clean. The bars show the order, not exact amounts.','\n'.join(b))
print('batch 1 done')

# ---------- Batch 2: food and home ----------
# 1. Chicken: the splash zone
b=[T(40,44,'Rinsing spreads it around',28,weight=900)]
b.append(f'<rect x="60" y="150" width="300" height="160" rx="26" fill="{WHITE}" stroke="{INK}" stroke-width="4"/>')
b.append(f'<rect x="90" y="176" width="240" height="110" rx="20" fill="{CREAM}" stroke="{INK}" stroke-width="3"/>')
b.append(f'<path d="M210,150 v-50 h40" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>')
b.append(f'<ellipse cx="210" cy="246" rx="70" ry="30" fill="{PINK}" stroke="{INK}" stroke-width="3"/>')
b.append(T(210,254,'Raw chicken',18,'middle',900))
for dx,dy,r in [(60,-40,7),(110,-70,6),(160,-60,8),(220,-30,6),(130,-20,5)]:
    b.append(f'<circle cx="{300+dx}" cy="{200+dy}" r="{r}" fill="{TEAL}" stroke="{INK}" stroke-width="2"/>')
b.append(f'<path d="M280,190 C 360,90 460,90 520,170" fill="none" stroke="{INK}" stroke-width="3" stroke-dasharray="6 7"/>')
b.append(f'<path d="M520,170 l-4,-20 l-14,14 z" fill="{INK}"/>')
b.append(f'<path d="M470,200 h140 l-18,90 h-104 z" fill="{TEAL}" stroke="{INK}" stroke-width="4"/>')
for k in range(4): b.append(f'<circle cx="{500+k*28}" cy="190" r="16" fill="#8fcf8f" stroke="{INK}" stroke-width="2.5"/>')
b.append(T(540,330,'Salad nearby',22,'middle',900))
b.append(T(210,346,'Sink',22,'middle',900))
b.append(box(40,380,640,144,CREAM))
b.append(T(64,418,'2019 test kitchens (USDA and NC State):',22,weight=900))
b.append(T(64,450,'In the group given no tips, nearly 30% of rinsers',21,weight=700)); b.append(T(64,476,'got chicken germs in their salad.',21,weight=700))
b.append(T(64,506,'1 in 7 still had germs in the sink after cleaning it.',21,weight=700))
b.append(box(40,544,640,80,Y))
b.append(T(64,592,'What makes it safe: cook it to 165°F (74°C) inside.',23,weight=900))
svg('chicken-splash-zone',720,646,'Why rinsing raw chicken spreads germs',
 'Raw chicken in a sink under the tap, with water droplets splashing across to a colander of salad nearby. In 2019 test kitchens run by the USDA and NC State, among people given no food safety tips, nearly 30% of those who rinsed their chicken got its germs in their salad, and 1 in 7 still had germs in the sink after cleaning it. What makes chicken safe is cooking it to 165 degrees Fahrenheit, 74 Celsius, inside.','\n'.join(b))

# 2. Onions: the tear chain
b=[T(40,44,'From knife to tears',28,weight=900)]
steps=[('You cut: the cells break open',WHITE),('An enzyme (alliinase) makes an acid',TEAL),('A second enzyme turns it into a gas',PINK),('The gas reaches your eyes: tears',Y)]
for i,(t,c) in enumerate(steps):
    y=80+i*92
    b.append(box(40,y,640,68,c)); b.append(num(84,y+34,i+1,WHITE)); b.append(T(124,y+43,t,23,weight=800))
    if i<3: b.append(arrow(360,y+70,360,y+90,4))
b.append(T(40,480,'Sharp knives help',24,weight=900))
b.append(f'<rect x="40" y="500" width="16" height="50" rx="4" fill="{TEAL}" stroke="{INK}" stroke-width="3"/>'); b.append(T(70,533,'Sharp blade',21,weight=800))
b.append(f'<rect x="40" y="566" width="640" height="50" rx="8" fill="{PINK}" stroke="{INK}" stroke-width="3"/>'); b.append(T(58,599,'Blunt blade: up to 40 times more droplets',21,weight=900))
b.append(T(40,648,'Cornell study. Faster cuts also threw out about 4 times more.',18,weight=600,fill='#5c4c45'))
svg('onion-tear-chain',720,665,'How cutting an onion makes you cry',
 'Four steps: you cut and the cells break open, an enzyme called alliinase makes an acid, a second enzyme turns it into a gas, and the gas reaches your eyes and makes tears. Below: in a Cornell study, a blunt blade threw out up to 40 times more droplets than a sharp one, and faster cuts about 4 times more.','\n'.join(b))

# 3. Date labels
b=[T(40,44,'What the date on the package means',28,weight=900)]
cards=[('Best if Used By',TEAL,'Quality, not safety.','Look, smell, check storage.'),
       ('Use by, on infant formula',PINK,'Follow it every time.','The only date US law requires.')]
for i,(h,c,l1,l2) in enumerate(cards):
    x=40+i*330
    b.append(box(x,80,310,200,c)); b.append(f'<rect x="{x+20}" y="100" width="270" height="56" rx="8" fill="{WHITE}" stroke="{INK}" stroke-width="3" stroke-dasharray="6 5"/>')
    b.append(T(x+155,136,h,20 if len(h)>18 else 22,'middle',900)); b.append(T(x+155,200,l1,21,'middle',900)); b.append(T(x+155,232,l2,19,'middle',700))
b.append(T(40,330,'Storage matters as much as the date',24,weight=900))
b.append(box(40,350,310,100,WHITE)); b.append(T(195,390,'Fridge',22,'middle',900)); b.append(T(195,424,'40°F (4°C) or below',21,'middle',800))
b.append(box(370,350,310,100,WHITE)); b.append(T(525,390,'Freezer',22,'middle',900)); b.append(T(525,424,'0°F (-18°C) or below',21,'middle',800))
b.append(T(40,490,'Sell By, Best By and other phrases are up to the company.',19,weight=700))
svg('food-date-labels',720,510,'What food date labels mean in the US',
 'Two labels. Best if Used By is about quality, not safety: look, smell and check how the food was stored. Use by on infant formula: follow it every time; it is the only date US law requires. Below: storage matters as much as the date. Keep the fridge at 40 degrees Fahrenheit, 4 Celsius, or below, and the freezer at 0 Fahrenheit, minus 18 Celsius, or below. Phrases like Sell By and Best By are up to the company.','\n'.join(b))

# 4. Airplane food
b=[T(40,44,'At cruising altitude, your taste dims',28,weight=900)]
b.append(f'<path d="M40,170 Q40,90 140,90 H620 Q680,90 680,150 V190 Q680,230 620,230 H140 Q40,230 40,170 z" fill="{WHITE}" stroke="{INK}" stroke-width="4"/>')
for k in range(7): b.append(f'<rect x="{170+k*64}" y="120" width="34" height="42" rx="15" fill="{TEAL}" stroke="{INK}" stroke-width="3"/>')
b.append(T(360,210,'The cabin',22,'middle',900))
facts=[('Pressure like','6,000–8,000 ft up'),('Air only','10–20% humid'),('Loud','engine noise')]
for i,(a,c) in enumerate(facts):
    x=40+i*220
    b.append(box(x,262,200,86,CREAM)); b.append(T(x+100,296,a,19,'middle',800)); b.append(T(x+100,326,c,18,'middle',900))
b.append(T(40,400,'How much less intense (Fraunhofer tests for Lufthansa)',21,weight=900))
for i,(lab,lo,hi,c) in enumerate([('Salt',20,30,PINK),('Sugar',15,20,Y)]):
    y=424+i*70
    b.append(T(40,y+34,lab,22,weight=900))
    b.append(f'<rect x="130" y="{y}" width="540" height="48" rx="8" fill="{CREAM}" stroke="{INK}" stroke-width="2"/>')
    b.append(f'<rect x="130" y="{y}" width="{540*hi/40:.0f}" height="48" rx="8" fill="{c}" stroke="{INK}" stroke-width="3"/>')
    b.append(T(150,y+32,f'{lo}–{hi}% less',21,weight=900))
svg('airplane-cabin-taste',720,580,'Why food tastes blander on a plane',
 'A plane cabin. Its pressure is like being 6,000 to 8,000 feet up, the air is only 10 to 20% humid, and there is loud engine noise. Below, from Fraunhofer tests for Lufthansa: salt tasted 20 to 30% less intense and sugar 15 to 20% less intense.','\n'.join(b))

# 5. Thermostat night setback
b=[T(40,44,'Where the saving comes from',28,weight=900)]
x0,x1,yHi,yLo=90,680,130,290
b.append(f'<line x1="{x0}" y1="330" x2="{x1}" y2="330" stroke="{INK}" stroke-width="3"/>')
b.append(f'<line x1="{x0}" y1="100" x2="{x0}" y2="330" stroke="{INK}" stroke-width="3"/>')
b.append(T(80,yHi+8,'68°F',20,'end',900)); b.append(T(80,yLo+8,'60°F',20,'end',900))
path=f'M{x0},{yHi} H180 C 240,{yHi} 250,{yLo} 320,{yLo} H520 C 560,{yLo} 570,{yHi} 600,{yHi} H{x1}'
b.append(f'<path d="M320,{yHi} H520 V{yLo} H320 z" fill="{Y}" fill-opacity=".55"/>')
b.append(T(420,220,'You save',22,'middle',900)); b.append(T(420,248,'while it stays low',20,'middle',700))
b.append(f'<path d="{path}" fill="none" stroke="{PINK}" stroke-width="8" stroke-linecap="round"/><path d="{path}" fill="none" stroke="{INK}" stroke-width="2"/>')
b.append(T(140,360,'Evening',19,'middle',700)); b.append(T(420,360,'Night (8 hours)',19,'middle',800)); b.append(T(640,360,'Morning',19,'middle',700))
b.append(box(40,392,640,104,CREAM))
b.append(T(64,428,'Reheating uses about what you saved as it cooled.',21,weight=800))
b.append(T(64,458,'Set it back 7–10°F for 8 hours: up to 10% a year',21,weight=900))
b.append(T(64,484,'off heating and cooling (US Department of Energy).',21,weight=800))
b.append(T(40,530,'Heat pump? Change it by less than 3°F at a time.',21,weight=900))
svg('thermostat-night-setback',720,550,'How turning the heat down at night saves money',
 'A line for indoor temperature over the night. It starts at 68 degrees Fahrenheit in the evening, drops to 60 for 8 hours at night, and rises back to 68 in the morning. The flat low part is shaded and labeled you save while it stays low. Reheating uses about what you saved as the house cooled. Setting it back 7 to 10 degrees for 8 hours can save up to 10% a year on heating and cooling, according to the US Department of Energy. With a heat pump, change it by less than 3 degrees at a time.','\n'.join(b))

# 6. Standby power
b=[T(40,44,'Plugged in, doing nothing, all year',28,weight=900)]
b.append(T(40,104,'Empty phone charger: 0.1 watt or less',22,weight=900))
b.append(f'<rect x="40" y="122" width="8" height="56" rx="2" fill="{TEAL}" stroke="{INK}" stroke-width="2"/>'); b.append(T(64,158,'about 16 cents a year',22,weight=800))
b.append(T(40,232,'Cable box on standby: about 15 watts',22,weight=900))
b.append(f'<rect x="40" y="250" width="640" height="56" rx="8" fill="{PINK}" stroke="{INK}" stroke-width="3"/>'); b.append(T(60,286,'about $24.49 a year: about 150 times as much',22,weight=900))
b.append(T(40,336,'Bar lengths not to scale; the real gap is even bigger.',18,weight=600,fill='#5c4c45'))
b.append(box(40,364,640,118,CREAM))
b.append(T(64,402,'Check the things that wait for a remote or a voice:',21,weight=900))
b.append(T(64,434,'cable and satellite boxes, game consoles.',21,weight=700))
b.append(T(64,464,'Standby is 5–10% of home energy use (US DOE).',21,weight=700))
b.append(T(40,516,'Using 18.64 cents per kWh, the US average for October 2026.',18,weight=600,fill='#5c4c45'))
svg('standby-power-costs',720,536,'What things cost when they sit on standby all year',
 'An empty phone charger draws 0.1 watt or less, about 16 cents a year, shown as a tiny bar. A cable box on standby draws about 15 watts, about 24 dollars and 49 cents a year, about 150 times as much, shown as a long bar. Check the things that wait for a remote or a voice, like cable and satellite boxes and game consoles. Standby is 5 to 10% of home energy use, according to the US Department of Energy. Costs use 18.64 cents per kilowatt-hour, the US average for October 2026.','\n'.join(b))

# 7. Smart TV ACR
b=[T(40,44,'How a smart TV knows what you watch',28,weight=900)]
b.append(f'<rect x="40" y="90" width="250" height="160" rx="14" fill="{INK}"/><rect x="54" y="104" width="222" height="132" rx="6" fill="{TEAL}"/>')
b.append(f'<rect x="140" y="250" width="50" height="18" fill="{INK}"/><rect x="110" y="266" width="110" height="10" rx="4" fill="{INK}"/>')
for k in range(3): b.append(f'<rect x="{82+k*56}" y="{130+k*12}" width="50" height="36" rx="4" fill="{WHITE}" stroke="{INK}" stroke-width="2.5"/>')
b.append(T(165,220,'samples of the picture',17,'middle',800))
b.append(arrow(300,170,400,170,5)); b.append(T(350,150,'sent',18,'middle',800))
b.append(box(410,110,270,120,PINK)); b.append(T(545,160,'Matched against',21,'middle',800)); b.append(T(545,190,'shows, movies, ads',21,'middle',900))
b.append(T(545,262,'Used for ads and',19,'middle',800)); b.append(T(545,286,'recommendations',19,'middle',800))
b.append(box(40,314,640,80,Y)); b.append(T(64,348,'Up to 7,200 images an hour (The Markup).',22,weight=900)); b.append(T(64,378,'It also sees your cable box, antenna and console.',20,weight=700))
b.append(T(40,436,'To turn it off, look in settings for:',22,weight=900))
for i,t in enumerate(['Viewing Information','Live Plus','Viewing Data','ACR']):
    cx,cy=40+(i%2)*320,456+(i//2)*56
    b.append(f'<rect x="{cx}" y="{cy}" width="300" height="44" rx="22" fill="{WHITE}" stroke="{INK}" stroke-width="3"/>'+T(cx+150,cy+29,t,20,'middle',800))
svg('smart-tv-acr',720,590,'How smart TV tracking, called ACR, works',
 'A TV takes small samples of the picture and sends them off, where they are matched against a database of shows, movies and ads, and used for ads and recommendations. Some TVs capture up to 7,200 images an hour, according to The Markup, and it also sees what comes from your cable box, antenna and game console. To turn it off, look in settings for Viewing Information, Live Plus, Viewing Data or ACR.','\n'.join(b))
print('batch 2 done')

# ---------- shared helpers for later batches ----------
def steps_list(b,items,y0=80,h=64,gap=18,fs=22,colors=(WHITE,TEAL,PINK,Y)):
    for i,t in enumerate(items):
        y=y0+i*(h+gap); c=colors[i%len(colors)]
        b.append(box(40,y,640,h,c)); b.append(num(84,y+h/2,i+1,WHITE)); b.append(T(124,y+h/2+8,t,fs,weight=800))
        if i<len(items)-1: b.append(arrow(360,y+h+1,360,y+h+gap-1,3))
    return y0+len(items)*(h+gap)-gap
def phone(x,y,w=60,h=104,fill=TEAL):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="{INK}"/><rect x="{x+6}" y="{y+10}" width="{w-12}" height="{h-24}" rx="4" fill="{fill}"/>'
def waves_from(cx,cy,n=3,r0=18,step=14,ang=0,spread=50):
    o=[]
    for k in range(n):
        r=r0+k*step; a1=math.radians(ang-spread); a2=math.radians(ang+spread)
        o.append(f'<path d="M{cx+r*math.cos(a1):.1f},{cy+r*math.sin(a1):.1f} A{r},{r} 0 0 1 {cx+r*math.cos(a2):.1f},{cy+r*math.sin(a2):.1f}" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>')
    return ''.join(o)
GREY='#5c4c45'

# ---------- Batch 3: phones ----------
# 1. Find My offline
b=[T(40,44,'How a lost phone with no signal gets found',26,weight=900)]
b.append(phone(60,110,fill=PINK)); b.append(waves_from(124,160,ang=0))
b.append(T(90,250,'Your lost phone',19,'middle',900)); b.append(T(90,274,'sends a Bluetooth',18,'middle',700)); b.append(T(90,296,'signal',18,'middle',700))
b.append(phone(270,110)); b.append(T(300,250,"A stranger's",19,'middle',900)); b.append(T(300,274,'Apple device nearby',18,'middle',700))
b.append(arrow(340,160,440,160,4)); b.append(T(390,140,'encrypted',17,'middle',800))
b.append(f'<path d="M470,190 a30,30 0 0 1 20,-52 a38,38 0 0 1 72,-6 a30,30 0 0 1 28,58 z" fill="{WHITE}" stroke="{INK}" stroke-width="3"/>')
b.append(T(530,230,"Apple's servers",19,'middle',900))
b.append(arrow(530,245,530,300,4))
b.append(box(430,310,250,60,Y)); b.append(T(555,348,'Only you can see it',20,'middle',900))
b.append(box(40,400,640,120,CREAM))
b.append(T(64,438,'The stranger never sees your location, and',21,weight=800)); b.append(T(64,466,'the signal changes about every 15 minutes.',21,weight=800))
b.append(T(64,500,'Some iPhones: found for up to 24 hours after turning off.',20,weight=700))
svg('find-my-offline',720,540,'How Find My locates a phone with no signal',
 "Your lost phone sends a short-range Bluetooth signal. A stranger's Apple device nearby picks it up and sends its location, encrypted, to Apple's servers, and only you can see it. The stranger never sees your location, and the signal changes about every 15 minutes. Some iPhones can be found for up to 24 hours after being turned off.",'\n'.join(b))

# 2. Indoor location
b=[T(40,44,'Indoors, your phone listens for other signals',26,weight=900)]
b.append(f'<circle cx="620" cy="100" r="26" fill="{Y}" stroke="{INK}" stroke-width="3"/><rect x="580" y="92" width="80" height="16" fill="{Y}" stroke="{INK}" stroke-width="3"/>')
b.append(T(570,106,'GPS satellite',18,'end',800))
b.append(f'<path d="M585,125 L470,200" stroke="{INK}" stroke-width="3" stroke-dasharray="6 6"/>')
b.append(f'<path d="M456,186 l28,28 M484,186 l-28,28" stroke="{RED}" stroke-width="6" stroke-linecap="round"/>')
b.append(T(490,250,'Blocked by the roof',18,weight=800))
b.append(f'<path d="M60,230 L250,140 L440,230 z" fill="{PINK}" stroke="{INK}" stroke-width="4"/><rect x="80" y="230" width="340" height="200" fill="{WHITE}" stroke="{INK}" stroke-width="4"/>')
b.append(phone(220,300))
b.append(f'<path d="M110,270 q20,-20 40,0 M120,282 q10,-10 20,0" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/><circle cx="130" cy="294" r="4" fill="{INK}"/>')
b.append(T(130,330,'Wi-Fi',19,'middle',900))
b.append(f'<rect x="340" y="280" width="30" height="40" rx="6" fill="{TEAL}" stroke="{INK}" stroke-width="3"/>'); b.append(T(355,350,'Bluetooth',17,'middle',900)); b.append(T(355,370,'beacon',17,'middle',900))
b.append(f'<path d="M560,430 L600,300 L640,430 M572,390 h56 M585,345 h30" fill="none" stroke="{INK}" stroke-width="4"/>'); b.append(T(600,290,'Cell tower',18,'middle',900))
b.append(T(40,480,'Outdoors, GPS is good to about 16 feet (4.9 m).',21,weight=900))
b.append(T(40,512,'Indoors, Wi-Fi, cell towers and Bluetooth fill in.',21,weight=800))
svg('indoor-location-signals',720,532,'How your phone finds you indoors without GPS',
 "A GPS satellite's signal is blocked by a house roof. Inside, the phone uses Wi-Fi, a Bluetooth beacon and a cell tower nearby. Outdoors, GPS on a phone is good to about 16 feet, 4.9 meters. Indoors, Wi-Fi, cell towers and Bluetooth fill in.",'\n'.join(b))

# 3. Maps traffic
b=[T(40,44,'How Google Maps colors the road',26,weight=900)]
segs=[(40,260,'#6fbf6f','Moving'),(260,480,'#f5a623','Slower'),(480,680,RED,'Stopped')]
for x1,x2,c,l in segs:
    b.append(f'<rect x="{x1}" y="170" width="{x2-x1}" height="40" fill="{c}" stroke="{INK}" stroke-width="3"/>')
    b.append(T((x1+x2)/2,244,l,20,'middle',900))
for i,x in enumerate([90,190,320,390,430,520,570,620,660]):
    gap=70 if x<260 else (40 if x<480 else 22)
    b.append(phone(x-14,100,28,48))
    b.append(f'<line x1="{x}" y1="150" x2="{x}" y2="168" stroke="{INK}" stroke-width="2" stroke-dasharray="3 3"/>')
b.append(T(40,88,'Phones with location on send anonymous speed data',19,weight=800))
b.append(box(40,280,310,110,WHITE)); b.append(T(195,322,'Live speeds',21,'middle',900)); b.append(T(195,352,'right now',21,'middle',900))
b.append(box(370,280,310,110,WHITE)); b.append(T(525,322,'plus what this road',21,'middle',900)); b.append(T(525,352,'usually does then',21,'middle',900))
b.append(arrow(360,394,360,432,4))
b.append(box(40,440,640,66,Y)); b.append(T(360,481,'Your predicted arrival time',22,'middle',900))
b.append(T(40,540,'Drivers add what phones can\'t: crashes, closed lanes.',20,weight=800))
svg('maps-traffic-colors',720,560,'How Google Maps knows about traffic',
 "Phones with location turned on send anonymous speed data. A road is colored green where traffic is moving, orange where it is slower and red where it has stopped. Live speeds are combined with what the road usually does at that time to predict your arrival time. Drivers add what phones can't, such as crashes and closed lanes.",'\n'.join(b))

# 4. Battery in the cold
b=[T(40,44,'Why a cold phone shuts off early',26,weight=900)]
def batt(x,label,fill,dots,slow):
    o=[f'<rect x="{x}" y="90" width="290" height="150" rx="16" fill="{fill}" stroke="{INK}" stroke-width="4"/>',f'<rect x="{x+290}" y="140" width="14" height="50" rx="4" fill="{INK}"/>']
    for k,(dx,dy) in enumerate(dots):
        o.append(f'<circle cx="{x+dx}" cy="{90+dy}" r="11" fill="{WHITE}" stroke="{INK}" stroke-width="3"/>')
        if not slow: o.append(f'<path d="M{x+dx+16},{90+dy} h26" stroke="{INK}" stroke-width="3" stroke-linecap="round"/><path d="M{x+dx+46},{90+dy} l-8,-6 v12 z" fill="{INK}"/>')
    o.append(T(x+145,278,label,22,'middle',900)); return ''.join(o)
b.append(batt(40,'Warm: charge flows fast',TEAL,[(40,40),(80,100),(140,60),(190,110),(220,40)],False))
b.append(batt(370,'Cold: charge moves slowly',CREAM,[(40,40),(80,100),(140,60),(190,110),(220,40)],True))
for (x,y) in [(410,110),(610,120),(500,215)]: b.append(f'<path d="M{x},{y-12} v24 M{x-10},{y-6} l20,12 M{x-10},{y+6} l20,-12" stroke="{INK}" stroke-width="2.5" stroke-linecap="round"/>')
b.append(box(40,310,640,110,WHITE))
b.append(T(64,348,'A phone needs bursts of power right away. A cold',21,weight=800)); b.append(T(64,376,'battery can\'t keep up, so it can shut off at 40%.',21,weight=800))
b.append(T(64,404,'Warm it up and the charge comes back.',21,weight=900))
b.append(box(40,440,640,70,Y)); b.append(T(64,484,'Made for 32°F to 95°F (0°C to 35°C).',22,weight=900))
svg('battery-cold',720,530,'Why a phone battery dies early in the cold',
 "Two batteries. Warm: the charge flows fast. Cold: the charge moves slowly. A phone needs bursts of power right away, and a cold battery can't keep up, so the phone can shut off while it still shows 40%. Warm it up and the charge comes back. Phones are made for 32 to 95 degrees Fahrenheit, 0 to 35 Celsius.",'\n'.join(b))

# 5. System Data
b=[T(40,44,'What is in System Data?',26,weight=900)]
parts=[('Apps',150,TEAL),('Photos',170,PINK),('Messages',90,Y),('System',100,WHITE),('System Data',130,CREAM)]
x=40
for lab,w,c in parts:
    b.append(f'<rect x="{x}" y="90" width="{w}" height="60" fill="{c}" stroke="{INK}" stroke-width="3"/>')
    b.append(T(x+w/2,176,lab,17 if len(lab)>8 else 18,'middle',900)); x+=w
b.append(f'<rect x="{x-130}" y="84" width="130" height="72" fill="none" stroke="{INK}" stroke-width="6"/>')
b.append(f'<path d="M{x-65},190 L{x-65},220 L520,220" fill="none" stroke="{INK}" stroke-width="3"/>')
items=[('Built-in extras','Siri voices, fonts, dictionaries'),('Logs and caches','so apps and photos load faster'),('The Spotlight index','so search is quick'),('System files','like the Keychain, where passwords live')]
for i,(h,s_) in enumerate(items):
    y=240+i*72
    b.append(box(40,y,640,60,WHITE if i%2 else CREAM)); b.append(T(64,y+38,h,21,weight=900)); b.append(T(300,y+38,s_,19,weight=700))
b.append(box(40,540,640,70,Y)); b.append(T(64,570,"There's no button to clear it. Your iPhone",20,weight=900)); b.append(T(64,596,'clears caches on its own when it needs space.',20,weight=800))
svg('system-data-storage',720,630,'What is inside System Data on an iPhone',
 "A storage bar split into Apps, Photos, Messages, System and System Data, with System Data highlighted. Inside it: built-in extras like Siri voices, fonts and dictionaries; logs and caches, so apps and photos load faster; the Spotlight index, so search is quick; and system files like the Keychain, where passwords live. There's no button to clear it; your iPhone clears caches on its own when it needs space.",'\n'.join(b))

# 6. Shazam
b=[T(40,44,'How Shazam matches a song',26,weight=900)]
import random; random.seed(7)
b.append(T(40,96,'1. Keep only the loudest points of the sound',21,weight=900))
b.append(f'<rect x="40" y="110" width="640" height="120" rx="10" fill="{INK}"/>')
pts=[(random.randint(60,660),random.randint(125,215)) for _ in range(34)]
for (x,y) in pts: b.append(f'<circle cx="{x}" cy="{y}" r="5" fill="{Y}"/>')
b.append(T(40,254,'time →',17,weight=700,fill=GREY)); b.append(T(680,254,'a "constellation" of dots',17,'end',700,fill=GREY))
b.append(T(40,306,'2. Slide your clip along each song until the dots line up',21,weight=900))
b.append(f'<rect x="40" y="322" width="640" height="100" rx="10" fill="{WHITE}" stroke="{INK}" stroke-width="3"/>')
song=[(x,y) for (x,y) in pts]
sy=lambda y: 335+(y-125)*0.85
for (x,y) in song: b.append(f'<circle cx="{x}" cy="{sy(y):.0f}" r="5" fill="{INK}"/>')
cx0,cx1=300,460
b.append(f'<rect x="{cx0}" y="314" width="{cx1-cx0}" height="116" rx="10" fill="{TEAL}" fill-opacity=".35" stroke="{INK}" stroke-width="4"/>')
for (x,y) in song:
    if cx0<x<cx1: b.append(f'<circle cx="{x}" cy="{sy(y):.0f}" r="11" fill="none" stroke="{RED}" stroke-width="3"/>')
b.append(T(380,456,'Your clip: a few seconds',18,'middle',900))
b.append(box(40,480,640,80,Y)); b.append(T(64,514,'Match! Noise adds dots but doesn\'t move the song\'s.',20,weight=900)); b.append(T(64,542,'Live versions and humming won\'t line up.',19,weight=700))
svg('shazam-fingerprint',720,580,'How Shazam recognizes a song',
 "Step 1: keep only the loudest points of the sound, shown as a constellation of dots over time. Step 2: slide your clip of a few seconds along each song until the dots line up. When they do, it's a match. Noise adds dots but doesn't move the song's dots. Live versions and humming won't line up.",'\n'.join(b))

# 7. Airplane mode
b=[T(40,44,'Why phones are off in the air',26,weight=900)]
b.append(f'<path d="M300,100 h140 l30,-24 h16 l-14,30 h40 l10,-10 h12 l-6,20 l6,20 h-12 l-10,-10 h-40 l14,30 h-16 l-30,-24 h-140 q-14,-8 0,-16 z" fill="{WHITE}" stroke="{INK}" stroke-width="3"/>')
b.append(phone(356,88,18,28,PINK))
for tx in (80,240,400,560,660):
    b.append(f'<path d="M{tx-22},360 L{tx},270 L{tx+22},360 M{tx-14},330 h28" fill="none" stroke="{INK}" stroke-width="4"/>')
    b.append(f'<line x1="365" y1="120" x2="{tx}" y2="268" stroke="{RED}" stroke-width="2.5" stroke-dasharray="6 6"/>')
b.append(f'<line x1="30" y1="362" x2="690" y2="362" stroke="{INK}" stroke-width="3"/>')
b.append(T(40,96,'From high up, one phone',19,weight=900)); b.append(T(40,120,'reaches many towers',19,weight=800)); b.append(T(40,144,'at once',19,weight=800))
b.append(box(40,392,640,120,CREAM))
b.append(T(64,430,'US rule (FCC): phones off once the plane leaves',21,weight=900)); b.append(T(64,458,'the ground, to protect networks below.',21,weight=800))
b.append(T(64,492,'Pilots sometimes hear a buzz in their headsets too.',20,weight=700))
svg('airplane-mode-towers',720,532,'Why airlines still ask for airplane mode',
 "A plane in the sky with a phone inside. Dashed lines run from the phone to five cell towers on the ground: from high up, one phone reaches many towers at once. The US FCC rule says phones must be off once the plane leaves the ground, to protect networks below. Pilots sometimes hear a buzz in their headsets too.",'\n'.join(b))

# 8. Selling your old phone
b=[T(40,44,'Before you sell your old phone, in this order',26,weight=900)]
end=steps_list(b,['Keep the old phone for a few days','Check everything arrived on the new one','Move login codes and WhatsApp chats yourself','Sign out of your Apple or Google account','Erase it from Settings','Take out the SIM and any memory card'],h=58,gap=16,fs=21,colors=(WHITE,TEAL,PINK,Y,CREAM,TEAL))
b.append(box(40,end+24,640,66,RED)); b.append(T(64,end+66,'Never give a buyer a code texted to your phone.',21,weight=900,fill=INK))
svg('sell-phone-steps',720,end+110,'Steps before you sell your old phone',
 'Six steps in order: keep the old phone for a few days; check everything arrived on the new one; move login codes and WhatsApp chats yourself; sign out of your Apple or Google account; erase it from Settings; take out the SIM and any memory card. And never give a buyer a code texted to your phone.','\n'.join(b))
print('batch 3 done')

# ---------- Batch 4: money and safety ----------
# 1. Tap to pay
b=[T(40,44,'Swipe vs. tap',26,weight=900)]
def card(x,y,fill):
    return f'<rect x="{x}" y="{y}" width="150" height="96" rx="12" fill="{fill}" stroke="{INK}" stroke-width="3"/><rect x="{x+18}" y="{y+30}" width="30" height="24" rx="4" fill="{Y}" stroke="{INK}" stroke-width="2"/>'
b.append(box(40,74,310,300,WHITE)); b.append(T(195,110,'Magnetic stripe',22,'middle',900))
b.append(card(120,130,CREAM)); b.append(f'<rect x="120" y="150" width="150" height="18" fill="{INK}"/>')
for i in range(3): b.append(box(70,236+i*32,250,26,PINK,8,2)+T(195,255+i*32,'Same data every time',16,'middle',800))
b.append(T(195,358,'A copy works again',19,'middle',900))
b.append(box(370,74,310,300,WHITE)); b.append(T(525,110,'Chip tap',22,'middle',900))
b.append(card(450,130,TEAL)); b.append(waves_from(610,178,ang=0,r0=10,step=10))
for i,c in enumerate(['1st','2nd','3rd']): b.append(box(400,236+i*32,250,26,Y,8,2)+T(525,255+i*32,f'{c} tap: a new one-time code',16,'middle',800))
b.append(T(525,358,'A copied code is useless',19,'middle',900))
b.append(box(40,396,640,118,CREAM))
b.append(T(64,432,'Phone or watch? It pays with a stand-in number,',21,weight=900)); b.append(T(64,458,'not your real card number.',21,weight=800))
b.append(T(64,494,'Within 2 inches. One card at a time. No double charge.',19,weight=700))
svg('tap-vs-swipe',720,534,'Why tapping a card is safer than swiping',
 "Left: a magnetic stripe sends the same data every time, so a copy works again. Right: a chip tap sends a new one-time code for every payment, so a copied code is useless. A phone or watch pays with a stand-in number, not your real card number. The card must be within 2 inches, the reader talks to one card at a time, and a double tap won't charge you twice.",'\n'.join(b))

# 2. QR code
b=[T(40,44,'Why a damaged QR code still works',26,weight=900)]
random.seed(3)
def qr(x,y,s=200,damage=None):
    o=[f'<rect x="{x}" y="{y}" width="{s}" height="{s}" fill="{WHITE}" stroke="{INK}" stroke-width="3"/>']
    n=21; c=s/n
    for i in range(n):
        for j in range(n):
            corner=(i<7 and j<7) or (i>=n-7 and j<7) or (i<7 and j>=n-7)
            if corner: continue
            if random.random()<.45: o.append(f'<rect x="{x+i*c:.1f}" y="{y+j*c:.1f}" width="{c:.1f}" height="{c:.1f}" fill="{INK}"/>')
    for (i,j) in [(0,0),(n-7,0),(0,n-7)]:
        o.append(f'<rect x="{x+i*c+c/2:.1f}" y="{y+j*c+c/2:.1f}" width="{6*c:.1f}" height="{6*c:.1f}" fill="none" stroke="{INK}" stroke-width="{c:.1f}"/><rect x="{x+(i+2)*c:.1f}" y="{y+(j+2)*c:.1f}" width="{3*c:.1f}" height="{3*c:.1f}" fill="{INK}"/>')
    if damage: o.append(damage)
    return ''.join(o)
b.append(qr(60,90,220,f'<path d="M200,220 q40,-30 80,10 v70 h-90 q-20,-40 10,-80 z" fill="{CREAM}" stroke="{INK}" stroke-width="3" stroke-dasharray="6 5"/>'))
b.append(T(170,344,'Torn or dirty?',20,'middle',900)); b.append(T(170,368,'Spare data fills the gap',19,'middle',700))
b.append(T(370,110,'How much can be lost',21,weight=900))
for i,(lv,pc) in enumerate([('L',7),('M',15),('Q',25),('H',30)]):
    y=130+i*56
    b.append(T(370,y+30,lv,22,weight=900)); b.append(f'<rect x="400" y="{y}" width="{pc*6}" height="40" rx="6" fill="{TEAL if lv!="M" else Y}" stroke="{INK}" stroke-width="3"/>'); b.append(T(410+pc*6,y+28,f'about {pc}%',19,weight=800))
b.append(T(370,370,'M is the most common.',18,weight=700,fill=GREY))
b.append(box(40,400,640,130,PINK))
b.append(T(64,440,'Scam to watch for: a sticker over the real code',21,weight=900))
b.append(T(64,470,'on a parking meter. Check the link before you pay.',21,weight=800))
b.append(T(64,506,'Scammers call it quishing: QR code phishing.',19,weight=700))
svg('qr-error-correction',720,550,'Why a damaged QR code still scans, and the scam to watch for',
 'A QR code with a torn patch still scans, because spare data fills the gap. How much can be lost depends on the level: L about 7%, M about 15%, the most common, Q about 25%, and H about 30%. The scam to watch for: a sticker over the real code on a parking meter, called quishing, or QR code phishing. Check the link before you pay.','\n'.join(b))

# 3. Incognito
b=[T(40,44,'What a private window hides, and from whom',26,weight=900)]
b.append(box(40,76,310,250,TEAL)); b.append(T(195,114,'Hidden from people',21,'middle',900)); b.append(T(195,140,'who use this device',21,'middle',900))
for i,t in enumerate(['History','Cookies','Form entries']): b.append(T(195,186+i*36,'✓ '+t,21,'middle',800))
b.append(box(370,76,310,250,PINK)); b.append(T(525,114,'Still can see',21,'middle',900)); b.append(T(525,140,'what you do',21,'middle',900))
for i,t in enumerate(['Websites you visit','Google and other services','Your school or employer','Your internet provider']): b.append(T(525,186+i*34,t,19,'middle',800))
b.append(box(40,346,640,90,Y)); b.append(T(64,382,'Still on the device after you close it:',21,weight=900)); b.append(T(64,414,'downloads and bookmarks.',21,weight=800))
svg('incognito-who-sees',720,456,'What private browsing hides and who can still see',
 'Hidden from people who use this device: history, cookies and form entries. Still can see what you do: websites you visit, Google and other services, your school or employer, and your internet provider. Still on the device after you close the window: downloads and bookmarks.','\n'.join(b))

# 4. CAPTCHA
b=[T(40,44,'What the "I\'m not a robot" box checks',26,weight=900)]
b.append(box(40,80,300,90,WHITE)); b.append(f'<rect x="64" y="108" width="34" height="34" rx="4" fill="{WHITE}" stroke="{INK}" stroke-width="3"/><path d="M70,125 l9,9 l16,-18" fill="none" stroke="{TEAL}" stroke-width="6" stroke-linecap="round"/>')
b.append(T(114,133,"I'm not a robot",21,weight=800))
b.append(T(370,104,'Google looks at how you behave',20,weight=900)); b.append(T(370,130,'before, during and after the click,',19,weight=700)); b.append(T(370,156,'plus your device and connection.',19,weight=700))
b.append(arrow(190,176,190,214,4))
b.append(box(40,220,300,84,TEAL)); b.append(T(190,256,'Sure you\'re human?',20,'middle',900)); b.append(T(190,284,"You're through",20,'middle',800))
b.append(box(370,220,310,84,PINK)); b.append(T(525,256,'Not sure?',20,'middle',900)); b.append(T(525,284,'You get the picture puzzle',19,'middle',800))
b.append(box(40,326,640,120,CREAM))
b.append(T(64,362,'Some sites never show a puzzle (reCAPTCHA v3).',21,weight=900))
b.append(T(64,392,'Each visit gets a score from 0.0 (likely a bot)',20,weight=700)); b.append(T(64,420,'to 1.0 (likely a person).',20,weight=700))
b.append(T(40,480,'The photos were a "classic" hard problem for computers in 2014.',18,weight=600,fill=GREY))
svg('captcha-checks',720,500,'What the I am not a robot checkbox actually checks',
 "An I'm not a robot checkbox. Google looks at how you behave before, during and after the click, plus your device and connection. If it's sure you're human, you're through. If not, you get the picture puzzle. Some sites never show a puzzle: reCAPTCHA v3 gives each visit a score from 0.0, likely a bot, to 1.0, likely a person. In 2014 the photos were a classic hard problem for computers.",'\n'.join(b))

# 5. Key fob chin
b=[T(40,44,'Using your head as an antenna',26,weight=900)]
b.append(f'<circle cx="170" cy="200" r="90" fill="{CREAM}" stroke="{INK}" stroke-width="4"/>')
b.append(f'<circle cx="200" cy="180" r="8" fill="{INK}"/><path d="M230,236 q-20,14 -44,6" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')
b.append(f'<rect x="226" y="268" width="36" height="58" rx="12" fill="{INK}"/><circle cx="244" cy="290" r="8" fill="{Y}"/>')
b.append(T(120,340,'Key fob to your chin',19,'middle',900))
b.append(T(165,272,'mostly water',17,'middle',800,fill=GREY))
b.append(waves_from(260,200,n=4,r0=60,step=26,ang=0,spread=40))
b.append(T(490,120,'Your head helps pass',20,weight=900)); b.append(T(490,146,'the signal on',20,weight=900))
b.append(f'<path d="M560,330 h120 v-40 l-20,-30 h-80 l-20,30 z" fill="{TEAL}" stroke="{INK}" stroke-width="4"/><circle cx="580" cy="332" r="14" fill="{INK}"/><circle cx="660" cy="332" r="14" fill="{INK}"/>')
b.append(box(40,370,640,120,Y))
b.append(T(64,408,'One test: at least 20 m (about 65 ft) more range.',21,weight=900))
b.append(T(64,438,"Experts don't fully agree: part of it may be",20,weight=700)); b.append(T(64,464,'how you hold the key.',20,weight=700))
svg('key-fob-head',720,510,'Why holding a key fob to your chin can add range',
 "A head with a key fob held to the chin. The head is mostly water, and it helps pass the radio signal on toward a car. One test found at least 20 meters, about 65 feet, more range. Experts don't fully agree: part of it may be how you hold the key.",'\n'.join(b))

# 6. Cheap gas
b=[T(40,44,'Same gas, different additives',26,weight=900)]
b.append(box(40,80,200,110,WHITE)); b.append(T(140,130,'Refinery',22,'middle',900)); b.append(T(140,160,'batches mix',18,'middle',700))
b.append(arrow(244,135,300,135,4))
b.append(box(304,80,170,110,CREAM)); b.append(T(389,130,'Shared',21,'middle',900)); b.append(T(389,158,'pipelines',21,'middle',900))
b.append(arrow(478,135,530,135,4))
b.append(box(534,80,146,110,TEAL)); b.append(T(607,122,'Each brand',18,'middle',900)); b.append(T(607,148,'adds its own',18,'middle',800)); b.append(T(607,172,'additives',18,'middle',800))
b.append(T(40,244,'Intake-valve deposits after 4,000 test miles (AAA, 2016)',20,weight=900))
b.append(f'<rect x="40" y="264" width="30" height="50" rx="6" fill="{TEAL}" stroke="{INK}" stroke-width="3"/>'); b.append(T(84,298,'Top Tier gas',21,weight=900))
b.append(f'<rect x="40" y="330" width="570" height="50" rx="6" fill="{PINK}" stroke="{INK}" stroke-width="3"/>'); b.append(T(58,364,'Gas that wasn\'t Top Tier: about 19 times more',21,weight=900))
b.append(box(40,404,640,96,CREAM))
b.append(T(64,440,'Top Tier = more detergent than the legal minimum.',21,weight=900)); b.append(T(64,472,'Price doesn\'t tell you. Look for the Top Tier sign.',21,weight=800))
svg('gas-top-tier',720,520,'Is cheap gas worse? What makes brands differ',
 "Gas from different refineries is sent through shared pipelines where batches mix, and each brand adds its own additives at the end. In AAA's 2016 test, after 4,000 test miles, gas that wasn't Top Tier left about 19 times more intake-valve deposits than Top Tier gas. Top Tier means more detergent than the legal minimum. Price doesn't tell you; look for the Top Tier sign.",'\n'.join(b))

# 7. AI voice scam
b=[T(40,44,'If a call sounds like family asking for money',26,weight=900)]
b.append(T(40,92,'Warning signs',22,weight=900))
for i,t in enumerate(['A crisis','Hurry','Secrecy','Odd way to pay']):
    cx,cy=40+(i%2)*320,108+(i//2)*54
    b.append(f'<rect x="{cx}" y="{cy}" width="300" height="42" rx="21" fill="{PINK}" stroke="{INK}" stroke-width="3"/>'+T(cx+150,cy+28,t,17 if len(t)>20 else 20,'middle',800))
end=steps_list(b,['Hang up','Call back on the number saved in your phone','Or ask for the family code word'],y0=246,h=58,gap=16,fs=21,colors=(Y,TEAL,WHITE))
b.append(box(40,end+22,640,124,CREAM))
b.append(T(64,end+58,'Odd ways to pay: gift cards, crypto, wire transfers.',20,weight=900)); b.append(T(64,end+88,'About 3 seconds of audio can be enough to clone',20,weight=800)); b.append(T(64,end+114,'a voice. The caller ID can be faked too.',20,weight=800))
svg('voice-scam-steps',720,end+166,'What to do if a call sounds like family asking for money',
 'Warning signs: a crisis, hurry, secrecy, and an odd way to pay, like gift cards, cryptocurrency or a wire transfer. What to do: hang up, call back on the number saved in your phone, or ask for the family code word. About 3 seconds of audio can be enough to clone a voice, and the caller ID can be faked too.','\n'.join(b))
print('batch 4 done')

# ---------- Batch 5: AI and more ----------
# 1. AI shopping split
b=[T(40,44,'Who does what when AI shops for you',26,weight=900)]
b.append(box(40,76,310,250,TEAL)); b.append(T(195,114,'The AI',24,'middle',900))
for i,t in enumerate(['Searches','Compares prices','Makes a shortlist']): b.append(T(195,164+i*40,t,21,'middle',800))
b.append(box(370,76,310,250,Y)); b.append(T(525,114,'You',24,'middle',900))
for i,t in enumerate(['Go to the shop yourself','Check the web address','Tap "buy" yourself']): b.append(T(525,164+i*40,t,20,'middle',800))
b.append(T(40,370,'What researchers saw AI agents fall for',21,weight=900))
for i,t in enumerate(['A fake shop','A fake bank email','Hidden instructions']):
    x=40+i*216
    b.append(f'<rect x="{x}" y="388" width="204" height="48" rx="24" fill="{PINK}" stroke="{INK}" stroke-width="3"/>'+T(x+102,419,t,18,'middle',800))
b.append(T(40,480,'Turn off saved cards in any browser an AI agent uses.',20,weight=900))
svg('ai-shopping-split',720,500,'Who should do what when an AI agent shops for you',
 'The AI searches, compares prices and makes a shortlist. You go to the shop yourself, check the web address and tap buy yourself. Researchers saw AI agents fall for a fake shop, a fake bank email and hidden instructions. Turn off saved cards in any browser an AI agent uses.','\n'.join(b))

# 2. AI toys
b=[T(40,44,"Where your child's words go",26,weight=900)]
b.append(f'<circle cx="110" cy="170" r="54" fill="{PINK}" stroke="{INK}" stroke-width="4"/><circle cx="72" cy="124" r="20" fill="{PINK}" stroke="{INK}" stroke-width="4"/><circle cx="148" cy="124" r="20" fill="{PINK}" stroke="{INK}" stroke-width="4"/><circle cx="92" cy="162" r="6" fill="{INK}"/><circle cx="128" cy="162" r="6" fill="{INK}"/><rect x="96" y="184" width="28" height="14" rx="4" fill="{INK}"/>')
b.append(T(110,256,'The toy hears',19,'middle',900)); b.append(T(110,280,'(microphone)',18,'middle',700))
b.append(arrow(176,170,250,170,4)); b.append(T(213,150,'internet',16,'middle',800))
b.append(f'<path d="M270,200 a30,30 0 0 1 20,-52 a38,38 0 0 1 72,-6 a30,30 0 0 1 28,58 z" fill="{WHITE}" stroke="{INK}" stroke-width="3"/>')
b.append(T(330,236,"A company's",19,'middle',900)); b.append(T(330,260,'AI chatbot',19,'middle',900))
b.append(arrow(400,170,470,170,4))
b.append(box(476,120,204,100,CREAM)); b.append(T(578,160,'Words saved,',19,'middle',900)); b.append(T(578,186,'sometimes shared',19,'middle',800)); b.append(T(578,208,'with others',19,'middle',800))
b.append(f'<path d="M330,280 C 330,320 110,320 110,300" fill="none" stroke="{INK}" stroke-width="3" stroke-dasharray="6 6"/>'); b.append(T(220,340,'The answer comes back out loud',18,'middle',800))
b.append(box(40,370,640,130,Y))
b.append(T(64,408,'Child 5 or under? Experts say skip AI toys.',22,weight=900))
b.append(T(64,440,'Older? Test it yourself first, turn off',20,weight=800)); b.append(T(64,466,'always-listening, and opt out of data collection.',20,weight=800))
svg('ai-toy-data',720,520,"Where an AI toy sends your child's words",
 "A plush toy hears your child through a microphone and sends the words over the internet to a company's AI chatbot. The words are saved and sometimes shared with others, and the answer comes back out loud. If your child is 5 or under, experts say skip AI toys. If older, test it yourself first, turn off always-listening and opt out of data collection.",'\n'.join(b))

# 3. Blood test report
b=[T(40,44,'Before you share a blood test report',26,weight=900)]
b.append(f'<rect x="40" y="76" width="330" height="400" rx="10" fill="{WHITE}" stroke="{INK}" stroke-width="4"/>')
for i,(lab,w) in enumerate([('Name',200),('ID',140),('Address',220)]):
    y=104+i*40; b.append(T(60,y+20,lab,17,weight=800)); b.append(f'<rect x="150" y="{y}" width="{w-20}" height="26" rx="4" fill="{INK}"/>')
b.append(f'<line x1="56" y1="230" x2="354" y2="230" stroke="{INK}" stroke-width="2"/>')
for i,(t,v) in enumerate([('Hemoglobin','13.8'),('Glucose','96'),('Cholesterol','182'),('TSH','2.1')]):
    y=268+i*48; b.append(f'<rect x="56" y="{y-30}" width="298" height="40" rx="6" fill="{TEAL}" fill-opacity=".55"/>'); b.append(T(70,y-3,t,18,weight=800)); b.append(T(340,y-3,v,18,'end',900))
b.append(T(205,466,'Cover these. Keep the tests.',16,'middle',800,fill=GREY))
b.append(box(394,76,286,180,TEAL)); b.append(T(537,112,'Ask it to',21,'middle',900))
for i,t in enumerate(['explain the words','list questions for','your doctor']): b.append(T(537,152+i*30,t,19,'middle',800))
b.append(box(394,272,286,100,PINK)); b.append(T(537,310,"Don't ask it",21,'middle',900)); b.append(T(537,340,"what's wrong with you",19,'middle',800))
b.append(box(394,388,286,88,Y)); b.append(T(537,424,'Marked urgent?',20,'middle',900)); b.append(T(537,452,'Call your doctor',19,'middle',800))
b.append(T(40,512,'Example numbers. Use the normal range on your own report.',18,weight=600,fill=GREY))
svg('blood-test-share',720,530,'What to cover and what to ask before sharing a blood test report with a chatbot',
 "A lab report with the name, ID and address blacked out and the test names and numbers kept, with example values. Ask the chatbot to explain the words and list questions for your doctor. Don't ask it what's wrong with you. If a result is marked urgent, call your doctor. Use the normal range printed on your own report.",'\n'.join(b))

# 4. New Year timeline
b=[T(40,44,'How January 1 became New Year\'s Day',26,weight=900)]
ev=[('222 BC','Rome: new officials start March 15',WHITE),('153 BC','Rome moves it to January 1',Y),('45 BC','Caesar\'s calendar keeps January 1',TEAL),('After Rome','Many places use Dec. 25 or March 25',PINK),('1582','Pope Gregory\'s calendar; Jan. 1 spreads',TEAL),('1752','Britain and its colonies switch',Y)]
b.append(f'<line x1="150" y1="90" x2="150" y2="{90+(len(ev)-1)*76}" stroke="{INK}" stroke-width="4"/>')
for i,(d,t,c) in enumerate(ev):
    y=90+i*76
    b.append(f'<circle cx="150" cy="{y}" r="14" fill="{c}" stroke="{INK}" stroke-width="3"/>')
    b.append(T(124,y+8,d,20,'end',900)); b.append(box(180,y-26,500,52,c,14,3)); b.append(T(200,y+8,t,20,weight=800))
b.append(T(40,90+len(ev)*76-10,'Britain also dropped 11 days: Sept. 2, 1752 was followed by Sept. 14.',18,weight=700,fill=GREY))
svg('new-year-timeline',720,90+len(ev)*76+10,"How January 1 became New Year's Day",
 "A timeline. 222 BC: in Rome, new officials start their year on March 15. 153 BC: Rome moves it to January 1. 45 BC: Caesar's calendar keeps January 1. After Rome falls, many places use December 25 or March 25. 1582: Pope Gregory's calendar, and January 1 spreads. 1752: Britain and its colonies switch. Britain also dropped 11 days: September 2, 1752 was followed by September 14.",'\n'.join(b))

# 5. Cats knead
b=[T(40,44,'Why cats knead',26,weight=900)]
def paw(cx,cy,fill=PINK,s=1):
    o=[f'<ellipse cx="{cx}" cy="{cy+14*s}" rx="{26*s}" ry="{22*s}" fill="{fill}" stroke="{INK}" stroke-width="3"/>']
    for dx,dy in [(-26,-16),(-9,-28),(9,-28),(26,-16)]: o.append(f'<ellipse cx="{cx+dx*s}" cy="{cy+dy*s}" rx="{9*s}" ry="{11*s}" fill="{fill}" stroke="{INK}" stroke-width="3"/>')
    return ''.join(o)
b.append(box(40,76,310,200,CREAM)); b.append(paw(195,140)); b.append(T(195,220,'As a kitten',22,'middle',900)); b.append(T(195,250,'kneading helps milk flow',19,'middle',700))
b.append(arrow(356,176,364,176,4))
b.append(box(370,76,310,200,CREAM)); b.append(paw(525,140,TEAL)); b.append(T(525,220,'As an adult',22,'middle',900)); b.append(T(525,250,'the habit stays for life',19,'middle',700))
b.append(T(40,320,'When your cat kneads on you, it may be',21,weight=900))
for i,(h,s_) in enumerate([('Feeling safe and calm','a habit from kittenhood'),('Leaving its scent','from glands in its paw pads'),('Saying you belong',"a sign you're in its group")]):
    y=340+i*70
    b.append(box(40,y,640,58,[WHITE,TEAL,Y][i])); b.append(T(64,y+37,h,21,weight=900)); b.append(T(330,y+37,s_,17,weight=700))
svg('cats-knead',720,560,'Why cats knead',
 "As a kitten, kneading helps the mother's milk flow. As an adult, the habit stays for life. When your cat kneads on you, it may be feeling safe and calm, a habit from kittenhood; leaving its scent, from glands in its paw pads; or saying you belong, a sign you're in its group.",'\n'.join(b))

# 6. Pen cap hole
b=[T(40,44,'Why pen caps have a hole',26,weight=900)]
b.append(f'<path d="M120,90 h60 v40 l10,180 q0,20 -20,20 h-40 q-20,0 -20,-20 l10,-180 z" fill="{TEAL}" stroke="{INK}" stroke-width="4"/>')
b.append(f'<rect x="138" y="84" width="24" height="30" rx="8" fill="{WHITE}" stroke="{INK}" stroke-width="3"/>')
b.append(T(150,370,'The vent at the top',19,'middle',900))
b.append(f'<path d="M330,80 v120 q0,40 40,60 q40,-20 40,-60 v-120" fill="none" stroke="{INK}" stroke-width="4"/>')
b.append(f'<path d="M370,260 v80 M370,300 l-60,40 M370,300 l60,40" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>')
b.append(f'<path d="M370,260 v80 M370,300 l-60,40 M370,300 l60,40" fill="none" stroke="{PINK}" stroke-width="6" stroke-linecap="round"/>')
b.append(f'<rect x="352" y="254" width="36" height="30" rx="6" fill="{TEAL}" stroke="{INK}" stroke-width="3"/>')
b.append(f'<path d="M370,235 v25" stroke="{INK}" stroke-width="3" stroke-dasharray="4 4"/>'); b.append(f'<path d="M370,296 v30" stroke="{INK}" stroke-width="3" stroke-dasharray="4 4"/>')
b.append(T(440,272,'A stuck cap can still',19,weight=900)); b.append(T(440,296,'let some air through',19,weight=900))
b.append(T(370,70,'Airway',18,'middle',800))
b.append(box(40,400,640,130,PINK))
b.append(T(64,438,'It is still an emergency. Can\'t breathe, talk or',21,weight=900)); b.append(T(64,466,'cough? Call 911 and start choking first aid.',21,weight=900))
b.append(T(64,504,'Safety standard ISO 11540 asks for the vent.',19,weight=700))
svg('pen-cap-vent',720,550,'Why pen caps have a hole',
 "A pen cap with a vent hole at the top. Next to it, a simple airway with a cap stuck where it branches: the vent can still let some air through. It is still an emergency: if someone can't breathe, talk or cough, call 911 and start choking first aid. The safety standard ISO 11540 asks for the vent.",'\n'.join(b))
print('batch 5 done')

# static-winter-dry-air
b=[T(40,44,'Why winter air gives you more static shocks',26,weight=900)]
def person(cx,top,fill):
    return (f'<circle cx="{cx}" cy="{top+26}" r="24" fill="{fill}" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{cx-26}" y="{top+56}" width="52" height="88" rx="18" fill="{fill}" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{cx-22}" y="{top+140}" width="18" height="50" rx="6" fill="{fill}" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{cx+4}" y="{top+140}" width="18" height="50" rx="6" fill="{fill}" stroke="{INK}" stroke-width="3"/>')
def minus(x,y): return f'<circle cx="{x}" cy="{y}" r="11" fill="{Y}" stroke="{INK}" stroke-width="2.5"/><path d="M{x-6},{y} h12" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'
def drop(x,y): return f'<path d="M{x},{y-14} C {x+11},{y} {x+9},{y+10} {x},{y+10} C {x-9},{y+10} {x-11},{y} {x},{y-14} z" fill="{TEAL}" stroke="{INK}" stroke-width="2.5"/>'
# panels
b.append(box(40,76,310,330,WHITE)); b.append(box(370,76,310,330,CREAM))
b.append(T(195,114,'Humid air',24,'middle',900)); b.append(T(525,114,'Dry winter air',24,'middle',900))
b.append(person(150,150,TEAL)); b.append(person(480,150,PINK))
for (x,y) in [(150,240),(138,200)]: b.append(minus(x,y))
for (x,y) in [(230,170),(262,220),(228,270),(290,180),(300,300)]: b.append(drop(x,y))
b.append(f'<path d="M180,225 C 205,215 215,205 222,190" fill="none" stroke="{INK}" stroke-width="3" stroke-dasharray="5 6"/>')
for (x,y) in [(468,200),(492,200),(468,230),(492,230),(480,260),(468,290),(492,290),(480,170)]: b.append(minus(x,y))
# doorknob + spark
b.append(f'<rect x="600" y="160" width="34" height="170" rx="4" fill="{WHITE}" stroke="{INK}" stroke-width="3"/>')
b.append(f'<circle cx="590" cy="262" r="16" fill="{GREY}" stroke="{INK}" stroke-width="3"/>')
b.append(f'<path d="M520,262 l14,-12 l6,14 l14,-14 l6,14 l14,-12" fill="none" stroke="{INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>')
b.append(T(195,372,'Water carries charge away',20,'middle',800))
b.append(T(525,372,'Charge builds, then zaps',20,'middle',800))
b.append(box(40,426,640,132,Y))
b.append(T(64,464,'Heated winter air gets very dry. In one home:',21,weight=900))
b.append(T(64,496,'57% outside at -9°C (16°F) became about 7% inside',20,weight=800))
b.append(T(64,526,'at 20°C (68°F). Rubbing socks on carpet adds charge.',20,weight=800))
b.append(box(40,578,640,110,WHITE))
b.append(T(64,614,'Fewer zaps:',21,weight=900))
b.append(T(64,646,'Touch metal with a key or knuckle. Run a humidifier.',20,weight=800))
b.append(T(64,674,'EPA: keep indoor humidity at 50% or lower.',20,weight=800))
svg('static-winter-dry-air',720,708,'Why winter air gives you more static shocks',
 'Two panels. In humid air, a person carries only a little extra charge, because water droplets in the air carry the charge away. In dry winter air, charge builds up on the person until it jumps to a metal doorknob as a spark. Heated winter air gets very dry: in one home, air at 57 percent relative humidity outside at minus 9 degrees Celsius, 16 degrees Fahrenheit, became about 7 percent inside at 20 degrees Celsius, 68 degrees Fahrenheit. Rubbing socks on carpet adds charge. For fewer zaps, touch metal with a key or a knuckle and run a humidifier. The EPA says to keep indoor humidity at 50 percent or lower.','\n'.join(b))

# windshield-fog-fix
b=[T(40,44,'Why a windshield fogs, and how to clear it',26,weight=900)]
# side view: cabin | glass | outside
b.append(box(40,76,640,250,WHITE))
b.append(f'<path d="M58,76 H453 V326 H58 A18,18 0 0 1 40,308 V94 A18,18 0 0 1 58,76 z" fill="{CREAM}"/>')
b.append(f'<rect x="440" y="92" width="26" height="218" rx="6" fill="{TEAL}" stroke="{INK}" stroke-width="3"/>')
b.append(box(40,76,640,250,'none'))
b.append(T(64,116,'Inside the car',22,weight=900)); b.append(T(656,116,'Outside',22,'end',900))
b.append(T(64,150,'Warm, damp air',20,weight=800)); b.append(T(64,176,'(breath, wet coats)',20,weight=700,fill=GREY))
for (x,y) in [(120,230),(190,210),(260,250),(330,220),(380,270)]:
    b.append(f'<path d="M{x},{y-12} C {x+9},{y} {x+8},{y+9} {x},{y+9} C {x-8},{y+9} {x-9},{y} {x},{y-12} z" fill="{TEAL}" stroke="{INK}" stroke-width="2.5"/>')
b.append(arrow(300,180,428,180,4))
for (x,y) in [(432,140),(432,200),(432,250),(432,290)]: b.append(f'<circle cx="{x}" cy="{y}" r="6" fill="{WHITE}" stroke="{INK}" stroke-width="2"/>')
b.append(T(560,176,'Cold air',20,'middle',800)); b.append(T(560,202,'chills the glass',20,'middle',800))
b.append(T(453,350,'Water condenses on the cold glass: fog',20,'middle',900))
steps=['Press the windshield defrost button','Turn the A/C on: it dries the air','Set the temperature to warm, not cold','Turn off recirculation: fresh air is drier','Still foggy? Crack a window']
end=steps_list(b,steps,y0=378,h=54,gap=12,fs=20,colors=(Y,TEAL,WHITE,PINK,CREAM))
b.append(T(40,end+38,'Fog on the outside (hot, humid days)? Use the wipers.',20,weight=900))
svg('windshield-fog-fix',720,end+58,'Why a windshield fogs, and how to clear it',
 'A side view of a windshield. Inside the car, warm, damp air from breath and wet coats moves toward the glass. Outside, cold air chills the glass. Water condenses on the cold glass as fog. To clear it: 1, press the windshield defrost button. 2, turn the A/C on, because it dries the air. 3, set the temperature to warm, not cold. 4, turn off recirculation, because fresh air is drier. 5, if it is still foggy, crack a window. If the fog is on the outside, on hot, humid days, use the wipers.','\n'.join(b))

# warm-up-car-30-seconds
b=[T(40,44,'Warming up a car on a cold morning',28,weight=900)]
for i,(c,l1,l2) in enumerate([(WHITE,'Start','the car'),(Y,'Wait about','30 seconds'),(TEAL,'Drive','gently')]):
    x=40+i*226
    b.append(box(x,84,188,130,c)); b.append(num(x+94,84,i+1,WHITE))
    b.append(T(x+94,150,l1,22,'middle',900)); b.append(T(x+94,180,l2,22,'middle',900))
    if i<2: b.append(arrow(x+192,149,x+222,149,4))
b.append(T(40,256,'Clear snow and ice off the windows first.',21,weight=800))
b.append(box(40,284,640,96,PINK))
b.append(T(64,320,'Idling: 0 miles per gallon. 10 minutes wastes',21,weight=900))
b.append(T(64,352,'over a quarter litre (over 1 cup) of fuel.',21,weight=800))
b.append(box(40,398,640,96,TEAL))
b.append(T(64,434,'Driving: the engine and the part that cleans',21,weight=900))
b.append(T(64,466,'the exhaust warm up faster than at idle.',21,weight=800))
b.append(box(40,516,640,96,CREAM))
b.append(T(64,552,'Never run a car in a garage attached to the',21,weight=900))
b.append(T(64,584,'house, even with the door open (CDC).',21,weight=900))
svg('warm-up-car-30-seconds',720,632,'How long to warm up a car in winter',
 'Three steps: 1, start the car. 2, wait about 30 seconds. 3, drive gently. Clear snow and ice off the windows first. Idling gets 0 miles per gallon, and 10 minutes of idling wastes over a quarter litre, over 1 cup, of fuel. Driving warms up the engine and the part that cleans the exhaust faster than idling. Never run a car in a garage attached to the house, even with the door open, according to the CDC.','\n'.join(b))

# space-heater-safety-rules
b=[T(40,44,'Using a space heater more safely',28,weight=900)]
cx,cy=190,230
b.append(f'<circle cx="{cx}" cy="{cy}" r="140" fill="{CREAM}" stroke="{INK}" stroke-width="3" stroke-dasharray="10 8"/>')
b.append(f'<rect x="{cx-40}" y="{cy-72}" width="80" height="104" rx="12" fill="{Y}" stroke="{INK}" stroke-width="4"/>')
for k in range(4): b.append(f'<line x1="{cx-24}" y1="{cy-50+k*20}" x2="{cx+24}" y2="{cy-50+k*20}" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')
b.append(f'<line x1="{cx+44}" y1="{cy}" x2="{cx+140}" y2="{cy}" stroke="{INK}" stroke-width="3"/>')
b.append(T(cx+92,cy+28,'3 feet',20,'middle',900))
b.append(T(cx,cy+74,'Nothing that',19,'middle',800)); b.append(T(cx,cy+96,'can burn',19,'middle',800))
# wall outlet vs power strip
b.append(box(380,92,300,120,TEAL))
b.append(T(530,130,'Plug it straight',22,'middle',900)); b.append(T(530,158,'into a wall outlet',22,'middle',900))
b.append(T(530,190,'Its own outlet',19,'middle',700))
b.append(box(380,232,300,96,PINK))
b.append(T(530,270,'No extension cord,',21,'middle',900)); b.append(T(530,300,'no power strip',21,'middle',900))
# buying and bedtime
b.append(box(40,400,640,120,WHITE))
b.append(T(64,438,'Buy one with a testing lab label,',21,weight=900))
b.append(T(64,468,'overheat protection and a switch that',21,weight=800))
b.append(T(64,498,'turns it off if it tips over.',21,weight=800))
b.append(box(40,540,640,76,Y))
b.append(T(360,587,'Going to sleep or leaving? Turn it off.',22,'middle',900))
svg('space-heater-safety-rules',720,636,'Space heater safety rules',
 'A space heater in the middle of a circle with a 3-foot radius: keep anything that can burn at least 3 feet away. Plug it straight into a wall outlet, on its own outlet, with no extension cord and no power strip. Buy one with a testing lab label, overheat protection and a switch that turns it off if it tips over. Going to sleep or leaving the room? Turn it off.','\n'.join(b))

# ice-slippery-temperature
b=[T(40,44,'How slippery ice is at different temperatures',25,weight=900)]
b.append(T(40,74,'Steel ball sliding on ice, 2018 lab test',19,weight=700,fill=GREY))
x0,x1,yt,yb=110,660,110,420
b.append(f'<line x1="{x0}" y1="{yb}" x2="{x1}" y2="{yb}" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')
b.append(f'<line x1="{x0}" y1="{yb}" x2="{x0}" y2="{yt}" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')
b.append(f'<text x="70" y="{(yt+yb)/2}" font-size="20" text-anchor="middle" font-weight="800" transform="rotate(-90 70 {(yt+yb)/2})">Friction (more is less slippery)</text>')
xa,xm,xz=150,500,630
b.append(f'<path d="M{xa},140 C 230,150 300,340 {xm},380 C 560,370 600,330 {xz},300" fill="none" stroke="{TEAL}" stroke-width="12" stroke-linecap="round"/>')
b.append(f'<path d="M{xa},140 C 230,150 300,340 {xm},380 C 560,370 600,330 {xz},300" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>')
b.append(f'<circle cx="{xa}" cy="140" r="12" fill="{PINK}" stroke="{INK}" stroke-width="3"/>')
b.append(T(174,132,'Very cold: high friction',20,weight=800))
b.append(f'<circle cx="{xm}" cy="380" r="14" fill="{Y}" stroke="{INK}" stroke-width="3"/>')
b.append(T(300,232,'Slipperiest: about 19°F',21,weight=900))
b.append(T(300,258,'(speed skating rink temperature)',18,weight=700))
b.append(arrow(430,270,488,362,3))
b.append(f'<circle cx="{xz}" cy="300" r="12" fill="{PINK}" stroke="{INK}" stroke-width="3"/>')
b.append(T(668,160,'Near 32°F: ice is',19,'end',800)); b.append(T(668,184,'softer, the ball',19,'end',800)); b.append(T(668,208,'digs in',19,'end',800))
b.append(arrow(626,218,630,284,3))
for x,c,f in [(xa,'-100°C','-148°F'),(xm,'-7°C','19°F'),(xz,'0°C','32°F')]:
    b.append(f'<line x1="{x}" y1="{yb-10}" x2="{x}" y2="{yb+10}" stroke="{INK}" stroke-width="4"/>')
    b.append(T(x,yb+40,f,21,'middle',900)); b.append(T(x,yb+66,c,19,'middle',700,fill=GREY))
b.append(T(40,yb+110,'Not to scale. Shows the shape of the results only.',18,weight=600,fill=GREY))
svg('ice-slippery-temperature',720,yb+130,'How slippery ice is at different temperatures',
 'A line chart, not to scale, from a 2018 lab test of a steel ball sliding on ice. At minus 148 degrees Fahrenheit, or minus 100 Celsius, friction is high. As the ice warms, friction drops fast, reaching its lowest point at about 19 degrees Fahrenheit, or minus 7 Celsius, the temperature speed skating rinks use. Near 32 degrees Fahrenheit, or 0 Celsius, friction rises again because the ice is softer and the ball digs in.','\n'.join(b))

# resolution-approach-goals
b=[T(40,46,'How you word a resolution matters',28,weight=900)]
b.append(T(40,80,'Successful after one year, 2020 Swedish study',20,weight=700,fill=GREY))
rows=[(120,'Start something ("approach")','e.g. "I will eat fruit several times a day"',58.9,TEAL),
      (290,'Stop something ("avoidance")','e.g. cut out sweets',47.1,PINK)]
for y,h,ex,pct,c in rows:
    b.append(T(40,y+10,h,24,weight=900))
    b.append(T(40,y+40,ex,19,weight=700))
    b.append(box(40,y+60,640,64,CREAM,14,3))
    w=round(640*pct/100)
    b.append(box(40,y+60,w,64,c,14,3))
    b.append(T(40+w+16,y+103,f'{pct}%',26,weight=900))
b.append(f'<line x1="40" y1="470" x2="680" y2="470" stroke="{INK}" stroke-width="2" stroke-dasharray="4 8"/>')
b.append(T(40,506,"You can't erase a habit, but you can replace it.",21,weight=800))
svg('resolution-approach-goals',720,530,'How you word a resolution matters',
 'A bar chart from a 2020 Swedish study of New Year\'s resolutions. After one year, 58.9% of people whose goal was to start something, such as "I will eat fruit several times a day," were successful. Only 47.1% of people whose goal was to stop something, such as cutting out sweets, were successful. Below: you can\'t erase a habit, but you can replace it.','\n'.join(b))

# cold-weather-sick-viruses
b=[T(40,46,'How winter helps viruses reach you',28,weight=900)]
items=[('Chilled nose','fewer decoy sacs to trap viruses (lab study)',PINK),
       ('Cooler nose temperature','the cold virus copies itself better (mouse cells)',WHITE),
       ('Cold, dry air','flu spread more easily (guinea pig study)',TEAL),
       ('More time indoors','closer to other people and their germs',Y)]
for i,(h,s_,c) in enumerate(items):
    y=76+i*104
    b.append(box(40,y,640,88,c)); b.append(num(84,y+44,i+1,WHITE))
    b.append(T(124,y+38,h,23,weight=900)); b.append(T(124,y+68,s_,19,weight=700))
b.append(box(40,500,640,84,CREAM))
b.append(T(360,536,"The cold itself doesn't make you sick.",22,'middle',900))
b.append(T(360,566,'A virus has to reach you first.',20,'middle',700))
svg('cold-weather-sick-viruses',720,604,'How winter helps viruses reach you',
 "Four ways winter helps viruses. One: a chilled nose makes fewer decoy sacs that trap viruses, in a lab study. Two: at the cooler temperature inside the nose, the cold virus copies itself better, in mouse cells. Three: flu spread more easily in cold, dry air, in a guinea pig study. Four: people spend more time indoors, closer to other people and their germs. Bottom: the cold itself doesn't make you sick. A virus has to reach you first.",'\n'.join(b))

# wet-phone-steps
b=[T(40,44,'What to do with a wet phone',26,weight=900)]
b.append(T(40,90,'Do',24,weight=900))
end=steps_list(b,['Unplug every cable and charger.','Tap out water, charging port down.','Leave it in a dry place with moving air.','iPhone: wait at least 5 hours to charge.'],y0=106,h=60,gap=16,fs=21,colors=(WHITE,TEAL,WHITE,Y))
y0=end+50
b.append(T(40,y0,"Don't",24,weight=900))
def nope(x,y,t1,t2=None):
    o=[box(x,y,310,76,PINK)]
    o.append(f'<circle cx="{x+36}" cy="{y+38}" r="18" fill="{WHITE}" stroke="{INK}" stroke-width="3"/><path d="M{x+28},{y+30} l16,16 M{x+44},{y+30} l-16,16" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')
    if t2: o.append(T(x+66,y+34,t1,20,weight=900)); o.append(T(x+66,y+60,t2,18,weight=700))
    else: o.append(T(x+66,y+45,t1,20,weight=900))
    return ''.join(o)
g=y0+16
b.append(nope(40,g,'Put it in rice')); b.append(nope(370,g,'Use heat','like a hair dryer'))
b.append(nope(40,g+92,'Use compressed air')); b.append(nope(370,g+92,'Poke the port','Apple: no cotton swabs'))
H=g+92+76+30
b.append(T(40,H-6,'Samsung: have a wet Galaxy checked at a service center.',18,weight=700,fill=GREY))
svg('wet-phone-steps',720,H+14,'What to do with a wet phone, and what to skip',
 "Do: 1. Unplug every cable and charger. 2. Tap out the water with the charging port facing down. 3. Leave the phone in a dry place with moving air. 4. For an iPhone, wait at least 5 hours before charging it with a cable. Don't: put it in rice, use heat like a hair dryer, use compressed air, or poke the port; Apple says no cotton swabs. Samsung says to have a wet Galaxy phone checked at a service center.",'\n'.join(b))

# mpemba-head-start
b=[T(40,44,"Why hot water shouldn't win",26,weight=900)]
X0,X1,YT,YB=110,680,90,380   # plot area
Ta,Th,Tc,k=-12.0,80.0,30.0,1.0
def tp(T_): return YT+(Th-T_)/(Th-0)*(YB-YT)          # 80 at top, 0 at bottom
t_end=math.log((Th-Ta)/(0-Ta))/k
def xp(t): return X0+t/t_end*(X1-X0-20)
def curve(T0,t0):
    pts=[]; tt=0; n=120; tmax=math.log((T0-Ta)/(0-Ta))/k
    for i in range(n+1):
        t=tmax*i/n; T_=Ta+(T0-Ta)*math.exp(-k*t); pts.append(f'{xp(t0+t):.1f},{tp(T_):.1f}')
    return 'M'+' L'.join(pts), t0+tmax
t1=math.log((Th-Ta)/(Tc-Ta))/k
# axes
b.append(f'<path d="M{X0},{YT-20} V{YB+20} H{X1}" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')
b.append(T(X0-14,YT,'Hotter',18,'end',800)); b.append(T(X0-14,YB+6,'0°C',18,'end',800)); b.append(T(X0-14,YB+28,'(32°F)',18,'end',700))
b.append(T(X1,YB+52,'time →',18,'end',800))
# freezing line and cold start line
b.append(f'<line x1="{X0}" y1="{YB}" x2="{X1}" y2="{YB}" stroke="{TEAL}" stroke-width="3" stroke-dasharray="8 7"/>')
yc=tp(Tc)
b.append(f'<line x1="{X0}" y1="{yc:.1f}" x2="{X1}" y2="{yc:.1f}" stroke="{INK}" stroke-width="2" stroke-dasharray="4 8"/>')
ph,eh=curve(Th,0); pc,ec=curve(Tc,0)
b.append(f'<path d="{ph}" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round"/><path d="{ph}" fill="none" stroke="{PINK}" stroke-width="6" stroke-linecap="round"/>')
b.append(f'<path d="{pc}" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round"/><path d="{pc}" fill="none" stroke="{TEAL}" stroke-width="6" stroke-linecap="round"/>')
b.append(f'<circle cx="{xp(0):.1f}" cy="{tp(Th):.1f}" r="9" fill="{PINK}" stroke="{INK}" stroke-width="3"/>'); b.append(T(xp(0)+20,tp(Th)+6,'Hot water',20,weight=900))
b.append(f'<circle cx="{xp(0):.1f}" cy="{yc:.1f}" r="9" fill="{TEAL}" stroke="{INK}" stroke-width="3"/>')
b.append(T(xp(0)+20,yc-14,'Cold water',20,weight=900))
# mark where hot reaches cold start
xh=xp(t1); b.append(f'<circle cx="{xh:.1f}" cy="{yc:.1f}" r="9" fill="{Y}" stroke="{INK}" stroke-width="3"/>')
for i,t in enumerate(['Here the hot water reaches',"the cold water's starting point.",'Then it has the same path left.']): b.append(T(xh+14,yc-70+i*24,t,18,weight=800))
# box
b.append(box(40,450,640,96,Y))
b.append(T(64,488,'Hot water could win only if something else differs:',20,weight=900))
b.append(T(64,526,'evaporation, dissolved gases, convection, supercooling',19,weight=800))
svg('mpemba-head-start',720,566,"Why hot water shouldn't freeze faster than cold water",
 "A graph of temperature over time. A hot water line starts high and curves down. A cold water line starts lower. The hot water first has to cool to the cold water's starting point, then it has the same path left to 0°C, 32°F, so it reaches freezing later. Hot water could win only if something else differs: evaporation, dissolved gases, convection or supercooling.",'\n'.join(b))

# brain-freeze-chain
b=[T(40,44,'How brain freeze happens',26,weight=900)]
steps=[('Very cold food, drink or air','touches the roof of your mouth.'),
 ('Blood vessels widen.','An artery at the front of the brain fills up.'),
 ('Pain shows up in your forehead','or temples, through the trigeminal nerve.'),
 ('Warm the spot: press your tongue up','or sip a lukewarm drink.')]
y0,h,gap=70,92,26
for i,(a,s_) in enumerate(steps):
    y=y0+i*(h+gap); c=[WHITE,PINK,Y,TEAL][i]
    b.append(box(40,y,640,h,c)); b.append(num(84,y+h/2,i+1,WHITE))
    b.append(T(124,y+38,a,22,weight=900)); b.append(T(124,y+70,s_,20,weight=700))
    if i<len(steps)-1: b.append(arrow(360,y+h+2,360,y+h+gap-2,3))
yl=y0+4*(h+gap)
b.append(T(40,yl+16,'The pain usually fades in a few seconds to 2 minutes.',20,weight=800))
svg('brain-freeze-chain',720,yl+40,'How brain freeze happens',
 'Four steps. One: very cold food, drink or air touches the roof of your mouth. Two: blood vessels widen, and an artery at the front of the brain fills with blood. Three: pain shows up in your forehead or temples, through the trigeminal nerve. Four: warm the spot by pressing your tongue to the roof of your mouth or sipping a lukewarm drink. The pain usually fades in a few seconds to 2 minutes.','\n'.join(b))

# lunar-new-year-2027-moons
b=[T(40,46,'How Lunar New Year 2027 is found',28,weight=900)]
x0,x1=110,610; ly=230
def dx(day): return x0+(x1-x0)*day/46
b.append(f'<line x1="{x0-40}" y1="{ly}" x2="{x1+50}" y2="{ly}" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')
# sun: winter solstice
sx=dx(0)
for k in range(8):
    a=k*math.pi/4; b.append(f'<line x1="{sx+30*math.cos(a):.1f}" y1="{ly+30*math.sin(a):.1f}" x2="{sx+42*math.cos(a):.1f}" y2="{ly+42*math.sin(a):.1f}" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')
b.append(f'<circle cx="{sx}" cy="{ly}" r="22" fill="{Y}" stroke="{INK}" stroke-width="3"/>')
# new moons
for d,fill in [(17,INK),(46,INK)]:
    b.append(f'<circle cx="{dx(d):.1f}" cy="{ly}" r="24" fill="{fill}" stroke="{INK}" stroke-width="3"/>')
b.append(f'<circle cx="{dx(46):.1f}" cy="{ly}" r="36" fill="none" stroke="{PINK}" stroke-width="7"/>')
# labels above
b.append(T(sx,130,'Dec. 22, 2026',22,'middle',900)); b.append(T(sx,160,'Winter solstice',20,'middle',700))
b.append(T(dx(17),130,'Jan. 8, 2027',22,'middle',900)); b.append(T(dx(17),160,'New moon 1',20,'middle',700))
b.append(T(dx(46),130,'Feb. 6, 2027',22,'middle',900)); b.append(T(dx(46),160,'New moon 2',20,'middle',700))
# labels below
b.append(T(dx(17),306,'12th lunar',20,'middle',700)); b.append(T(dx(17),332,'month starts',20,'middle',700))
b.append(T(dx(46),306,'Lunar New Year:',20,'middle',900)); b.append(T(dx(46),332,'Year of the Goat',20,'middle',700))
# year length bars
b.append(f'<line x1="40" y1="372" x2="680" y2="372" stroke="{INK}" stroke-width="2" stroke-dasharray="4 8"/>')
b.append(T(40,418,'Why the date moves: 12 Moon months are short',24,weight=900))
L=450/365*1/0.86
b.append(T(40,464,'Solar year',20,weight=800))
b.append(box(230,440,round(365*L*0.86),36,TEAL,10))
b.append(T(230+round(365*L*0.86)-12,465,'About 365 days',20,'end',800))
b.append(T(40,520,'12 Moon months',20,weight=800))
b.append(box(230,496,round(354*L*0.86),36,Y,10))
b.append(T(230+round(354*L*0.86)-12,521,'About 354 days',20,'end',800))
b.append(T(680,578,'More than 10 days short each year,',20,'end',700))
b.append(T(680,606,'so leap months are added: 7 in 19 years.',20,'end',700))
svg('lunar-new-year-2027-moons',720,632,'How the date of Lunar New Year 2027 is found',
 'A timeline. December 22, 2026 is the winter solstice. January 8, 2027 is the first new moon after it, and the 12th lunar month starts. February 6, 2027 is the second new moon, circled: Lunar New Year, the Year of the Goat. Below, two bars compare a solar year of about 365 days with 12 Moon months of about 354 days. The Moon months are more than 10 days short each year, so leap months are added: 7 in 19 years.','\n'.join(b))

# cash-rounding-nickel
b=[T(40,46,'How a cash total rounds to 5 cents',28,weight=900)]
rows=[('1 or 2','Round down to 0','$4.92 → $4.90',WHITE),('3 or 4','Round up to 5','$4.93 → $4.95',TEAL),('6 or 7','Round down to 5','$4.97 → $4.95',WHITE),('8 or 9','Round up to next 10','$4.98 → $5.00',TEAL)]
b.append(T(60,96,'Last digit',20,weight=800,fill=GREY)); b.append(T(230,96,'What happens',20,weight=800,fill=GREY)); b.append(T(660,96,'Example',20,'end',800,fill=GREY))
for i,(d,rule,ex,c) in enumerate(rows):
    y=112+i*78
    b.append(box(40,y,640,64,c,14))
    b.append(box(56,y+12,130,40,Y,10,3)); b.append(T(121,y+40,d,22,'middle',900))
    b.append(T(230,y+41,rule,22,weight=800))
    b.append(T(660,y+41,ex,22,'end',900))
y=112+4*78+10
b.append(box(40,y,640,96,CREAM,14))
b.append(T(60,y+38,'Card, check or gift card: no rounding.',22,weight=900))
b.append(T(60,y+72,'You pay the exact cent.',22,weight=700))
b.append(T(40,y+140,'Rounding is allowed, not required. It uses the final',20,weight=700,fill=GREY))
b.append(T(40,y+168,'total, including taxes.',20,weight=700,fill=GREY))
svg('cash-rounding-nickel',720,y+190,'How a cash total rounds to the nearest 5 cents',
 'A table of the last digit of a cash total. 1 or 2: round down to 0, so $4.92 becomes $4.90. 3 or 4: round up to 5, so $4.93 becomes $4.95. 6 or 7: round down to 5, so $4.97 becomes $4.95. 8 or 9: round up to the next 10, so $4.98 becomes $5.00. Card, check or gift card payments have no rounding, and you pay the exact cent. Rounding is allowed, not required, and uses the final total, including taxes.','\n'.join(b))

# path-act-refund-hold
b=[T(40,46,'A refund that claims EITC or ACTC',28,weight=900)]
items=[('Filing season opens','The IRS hasn\'t announced the 2027 date.',WHITE),
 ('You file','File online and choose direct deposit.',TEAL),
 ('The hold','The IRS can\'t send the whole refund yet.',PINK),
 ('Feb. 15','Earliest date the law allows the refund.',Y),
 ('Late February','Check Where\'s My Refund for your date.',TEAL),
 ('Your bank','It may need time. Weekends and holidays add days.',WHITE)]
x=150
b.append(f'<line x1="{x}" y1="96" x2="{x}" y2="{96+(len(items)-1)*92}" stroke="{INK}" stroke-width="4"/>')
for i,(d,t,c) in enumerate(items):
    y=96+i*92
    b.append(f'<circle cx="{x}" cy="{y}" r="14" fill="{c}" stroke="{INK}" stroke-width="3"/>')
    b.append(box(180,y-34,500,68,c,14,3))
    b.append(T(200,y-6,d,21,weight=900)); b.append(T(200,y+22,t,19,weight=700))
    b.append(T(124,y+8,str(i+1),22,'end',900))
svg('path-act-refund-hold',720,96+(len(items)-1)*92+58,'How the PATH Act hold works for an EITC or ACTC refund',
 'A timeline in six steps. 1: the filing season opens; the IRS has not announced the 2027 date. 2, you file online and choose direct deposit. 3, the hold: the IRS cannot send the whole refund yet. 4, February 15: the earliest date the law allows the refund. 5, late February: check Where\'s My Refund for your date. 6, your bank may need time, and weekends and holidays add days.','\n'.join(b))
