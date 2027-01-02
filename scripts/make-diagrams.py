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
b.append(T(86,530,'Wait 6 ft (3 giant steps) back from the curb.',21,weight=700))
b.append(T(40,578,'Cross at least 10 ft (5 giant steps) in front',21,weight=700))
b.append(T(40,606,'of the bus, along the dotted line.',21,weight=700))
b.append(T(40,636,'Not to scale.',18,weight=600,fill='#5c4c45'))
svg('school-bus-danger-zone',720,650,'The danger zone around a school bus',
 'Top-down view of a school bus facing right. A shaded zone surrounds it: 10 feet on the left side, which is always dangerous because of passing cars, 10 feet on the right side, 10 feet behind, and up to 30 feet in front, where the first 10 feet are the most dangerous. A child waits 6 feet, or three giant steps, back from the curb. A dotted line shows crossing at least 10 feet, or five giant steps, in front of the bus. Not to scale.','\n'.join(b))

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
