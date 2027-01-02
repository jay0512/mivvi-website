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
