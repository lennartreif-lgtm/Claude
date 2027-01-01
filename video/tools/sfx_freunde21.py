"""Geräusche für #21. Aufruf: PYTHON_MIT_SKIA tools/sfx_freunde21.py. Zeiten kommen aus filme/freunde21.py, die Liste geht nach public/ep-freunde/sfx.json"""
import json,sys
from pathlib import Path
V=Path(__file__).resolve().parent.parent; sys.path.insert(0,str(V/'filme')); import freunde21 as f
T,E,D,a,e=f.T,f.E,f.D,f.a,f.e; L=[]
def g(t,was,ziel,**k): L.append({'t':round(max(0,t),3),'was':was,'ziel':ziel,**k})
def wusch(t,was,ziel=-15,pan=(-.4,.4)): g(t,was,ziel,probe='389458',pan=list(pan),raum=.2)
def leise(t,was,ziel=-18,pan=(-.2,.2)): g(t,was,ziel,probe='402238',pan=list(pan),raum=.15)
def schlag(t,was,ziel=-10,f0=46,dur=.7): g(t,was,ziel,synth='boom',args={'dur':dur,'f0':f0})
def stimmen(v,b,was,ziel,start): g(v,was,ziel,probe='266191',start=start,dur=round(b-v,3),auf=.12,weg=.35,lp=2600,bett=True,breit=True)
def papier(t,was,ziel=-12,pan=0.): g(t,was,ziel,probe='344644',start=.05,dur=.32,weg=.12,pan=pan)
def tick(t,was,ziel=-15,pan=0.): g(t,was,ziel,treffer=.714,probe='249931',start=.68,dur=.2,pan=pan)
glas=lambda t,z=-12: g(t,'Gläser stoßen an',z,probe='404477',dur=.8,weg=.4,pan=.2,raum=.12)
# Kneipe, die Wand fällt
stimmen(0,T['kulisse']+.5,'Kneipe',-23,1.); schlag(a(0,2),'Fresse',-9); glas(a(0,9)+.12)
W0=T['schwapp']; wusch(W0+.05,'Bier schwappt durchs Bild',-10,(-.2,.2)); [g(W0+z,'Bier schwappt',-15,synth='tropfen',args={'f0':h},pan=p) for z,h,p in ((.2,520,-.3),(.42,660,.2),(.62,820,.3))]
g(a(1,1)+.1,'Kuss',-13,synth='plopp',pan=-.4)
K0=T['kulisse']; leise(K0-.04,'Wand kippt',-12,(.4,.1)); g(K0+.56*D['kulisse'],'Freunde schlagen als Pappe auf',-5,synth='plakette',raum=.15); schlag(K0+.56*D['kulisse'],'Schlag darunter',-7,40,.9); g(E['kulisse']-.28,'Herz',-16,synth='plopp',pan=.3)
# Chat
V0=T['verwandlung']; leise(V0+.08,'Herz zerfließt',-13); g(E['verwandlung']-.12,'Frage kommt',-14,synth='plopp'); g(E['verwandlung']+.02,'Antwort kommt',-13,synth='plopp',pan=.2)
B0=T['blase']; wusch(B0+.02,'Blase wächst',-11,(.2,0.)); schlag(a(2,5)+.07,'dich',-8,46,.6); schlag(a(2,8)+.07,'euch',-10,50,.5)
S0=T['strich']; wusch(S0-.08,'euch wird weggeschnippt',-13,(0.,.7)); g(S0,'Strich zeichnet',-9,probe='46629',start=0.,dur=.42,weg=.05,pan=[.5,-.4]); g(S0+.4,'Strich zeichnet weiter',-10,probe='46629',start=.1,dur=.38,weg=.08,pan=[-.4,.3]); schlag(a(3,3)+.06,'Stress',-12,50,.5); g(a(3,9)-.02,'Schweißtropfen',-16,synth='plopp',pan=-.3)
# Folgen, Kreise
F0=T['falten']; papier(F0+.22,'erste Falte',-8,-.1); papier(F0+.55,'zweite Falte',-8,.1); leise(F0+.78,'dreht sich',-14); g(E['falten']-.03,'liegt in der Hand',-12,synth='klatscher',raum=.08,pan=.3)
g(f.TIPP,'Tippen auf Folgen',-9,treffer=3.12,probe='428634',start=3.05,dur=.22,hp=200,pan=.2); g(f.TIPP+.1,'gefolgt',-16,synth='pling',raum=.1)
g(a(4,0)+.34,'Pfeil zeichnet sich',-13,probe='46629',start=.05,dur=.4,weg=.06,pan=[.1,.5]); H0=T['hinein']; wusch(H0+.05,'Kamera ins Handy',-11,(0.,0.))
for i in range(5): g(T['hinein']+.24+.07*i,f'Person {i+1}',-20,synth='plopp',pan=[-.4,0,.4,-.2,.2][i])
v=a(5,9)-.1; leise(v+.1,'zwei fallen heraus',-12,(-.2,.2)); g(v+.36,'leer',-15,synth='klatscher',pan=0.); g(a(5,11)-.03,'Schatz kommt dazu',-13,synth='plopp'); schlag(a(6,1)+.05,'fehlen',-10,44,.7)
Q0=T['kreise']; leise(Q0+.08,'Löcher werden Welt',-11); schlag(a(6,3)+.1,'wir',-8,42,.8)
# Riss, Nacht
R0=T['riss']; g(R0,'Bild reißt',-5,synth='riss',raum=.12); wusch(R0+.05,'Hälften fliegen weg',-13,(.1,-.1)); g(a(7,4)-.12,'Handy vibriert',-14,probe='403565',start=.1,dur=.32,weg=.08,pan=.1); g(a(7,10)-.12,'Handy vibriert noch mal',-14,probe='403565',start=.1,dur=.32,weg=.08,pan=-.1)
A0=T['ausschlag']; wusch(A0+.02,'Ausschläge füllen das Bild',-9,(-.5,.5)); g(a(8,2)+.08,'Doppelmoral',-6,synth='plakette',raum=.1); schlag(a(8,2)+.1,'Schlag darunter',-7,42,.9)
schlag(a(8,2)+.28,'moral',-8,50,.6)
for i in range(3): g(a(3,5)+.12+.2*i,f'Staffel {i+1}',-15,synth='plopp',pan=(-.3,0,.3)[i])
# Warum, Pause
leise(T['pullover']+.05,'Kamera zurück',-12,(0.,0.)); leise(T['balken']+.08,'Kordeln werden Balken',-12); g(E['balken']-.08,'Pause',-10,synth='schalter')
for i in (0,1): g(a(10,6+i)+.02,f'Herz {i+1}',-15,synth='plopp',pan=(-.4,.4)[i])
wusch(T['tueren']+.05,'Fenster gehen auf',-13,(-.1,.1))
for i in (0,1): g(f.SI+.02*i,f'Blaulicht {i+1} rastet ein',-9,synth='klatscher',raum=.08,pan=(-.3,.3)[i])
schlag(a(11,5)+.1,'Notdienst',-9,46,.7)
# wieder Kneipe
L0=T['platz']; leise(L0+.08,'Freunde rücken an ihren Platz',-13,(-.3,.3)); g(L0+.55*D['platz'],'Tresen steht',-12,synth='klatscher',raum=.1); wusch(L0+.3,'er und sie kommen dazu',-14,(-.6,-.1)); stimmen(L0+.5*D['platz'],f.GES,'Kneipe',-23,9.); schlag(a(12,8)+.02,'wir',-9,46,.6); glas(a(12,9)-.05,-10); leise(a(13,0)-.05,'Platz wird frei',-19)
json.dump({'echt':True,'sfx':sorted(L,key=lambda q:q['t'])},open(V/'public/ep-freunde/sfx.json','w'),ensure_ascii=False,indent=1); print(len(L),'Geräusche')
