"""Geräusche für #22. Aufruf: PYTHON_MIT_SKIA tools/sfx_geld22.py. Zeiten kommen aus filme/geld22.py, die Liste geht nach public/ep-geld/sfx.json"""
import json,sys
from pathlib import Path
V=Path(__file__).resolve().parent.parent; sys.path.insert(0,str(V/'filme')); import geld22 as f
T,E,D,a,e=f.T,f.E,f.D,f.a,f.e; L=[]
def g(t,was,ziel,**k): L.append({'t':round(max(0,t),3),'was':was,'ziel':ziel,**k})
def wusch(t,was,ziel=-15,pan=(-.4,.4)): g(t,was,ziel,probe='389458',pan=list(pan),raum=.2)
def leise(t,was,ziel=-18,pan=(-.2,.2)): g(t,was,ziel,probe='402238',pan=list(pan),raum=.15)
def schlag(t,was,ziel=-10,f0=46,dur=.7): g(t,was,ziel,synth='boom',args={'dur':dur,'f0':f0})
def papier(t,was,ziel=-12,pan=0.): g(t,was,ziel,probe='344644',start=.05,dur=.32,weg=.12,pan=pan)
def plopp(t,was,ziel=-15,pan=0.): g(t,was,ziel,synth='plopp',pan=pan)
def syn(t,was,ziel,n,pan=0.,**k): g(t,was,ziel,synth=n,pan=pan,**k)
# 1 er, 2 sie
papier(.02,'Schein in der Hand',-17,.1); schlag(a(0,2),'Fresse',-9); plopp(a(0,4)-.1,'Blase',-14,-.2)
M0=T['muenze']; syn(M0,'Münze wird geschnippt',-10,'metall',args={'f0':2900,'aus':.5},raum=.15); leise(M0+.06,'Münze dreht sich',-14); wusch(M0+.36,'Münze kommt näher',-12,(-.2,.2)); schlag(a(1,1)+.16,'du',-9,48,.6)
plopp(a(1,3)-.1,'Blase',-14,-.2); leise(f.HA,'Hand kommt',-13); 
for i in range(5): syn(a(1,8)+.06*i+.1,f'Nagel {i+1} glänzt',-20,'pling',(-.3,-.15,0,.15,.3)[i])
K0=T['krallen']; syn(K0+.05,'Nägel kratzen',-6,'scratch',.1); g(K0+.12,'Papier reißt',-7,synth='riss',raum=.12); wusch(K0+.38,'Risse gehen auf',-14,(.3,-.3))
# 3 halb und halb, 4 Dispo
leise(f.ZU-.3,'Hälften fahren zusammen',-14,(-.5,.5)); syn(f.ZU-.02,'Hälften rasten ein',-9,'klatscher',raum=.08); schlag(f.ZU,'gleich',-10,44,.6)
U0=T['unternull']; wusch(U0+.02,'Sturz unter null',-9,(0.,0.)); schlag(E['unternull']-.10,'Aufprall im Minus',-7,38,1.); syn(f.DD+.03,'Zahl läuft',-17,'ticks',args={'n':9,'dt':.055})
syn(f.KO-.01,'Krone sitzt',-8,'metall',args={'f0':1900,'aus':.45},raum=.15); schlag(f.KO+.06,'König',-8,46,.7); syn(f.KO+.17,'Bon wird gedruckt',-15,'ticks',args={'n':10,'dt':.042,'f':1500})
# 5 leihen, 6 folgen
V0=T['verwandlung']; leise(V0+.06,'Krone zerfließt',-12); papier(E['verwandlung']-.18,'wird zum Schein',-13); papier(f.L1+.06,'Schein geht zu ihm',-12,.3); leise(f.L2,'Schein fliegt zurück',-11,(.4,-.4)); papier(f.L2+.5,'Schein ist zurück',-11,-.3); schlag(f.RU+.03,'selbst',-10,48,.6)
F0=T['kreisfahrt']; wusch(F0+.02,'in den Schein hinein',-10,(-.3,0.)); schlag(F0+.37,'Umkehr',-12,40,.6); leise(F0+.44,'und wieder heraus',-12)
g(f.TIPP,'Tippen auf Folgen',-9,treffer=3.12,probe='428634',start=3.05,dur=.22,hp=200,pan=.1); syn(f.TIPP+.1,'gefolgt',-16,'pling',raum=.1); g(a(4,0)+.32,'Pfeil zeichnet sich',-13,probe='46629',start=.05,dur=.4,weg=.06,pan=[.1,.5])
# 7 Laden, 8 Polizei
S0=T['strichcode']; syn(S0,'Bild wird Strichcode',-13,'ticks',args={'n':10,'dt':.03,'f':1900}); syn(S0+.34,'Scanner piept',-9,'klang',args={'f0':1980,'aus':.16}); wusch(S0+.34,'Scanner fährt',-15,(0.,0.)); schlag(a(5,2)+.04,'Laden',-11,48,.6); plopp(a(5,7)-.1,'Blase',-14,-.2)
B0=T['blende']; g(B0+.46*D['blende'],'Kamera löst aus',-4,treffer=1.02,probe='398412',start=.98,dur=.5,weg=.1); g(B0-.12,'Sirene',-12,probe='159755',start=.2,dur=1.5,auf=.05,weg=.5,pan=[-.5,.4],raum=.25); schlag(a(5,13)+.04,'Polizei',-9,42,.8); g(a(5,13)+.28,'Kamera blitzt noch mal',-9,treffer=1.02,probe='398412',start=.98,dur=.4,weg=.1)
# 9 geizig
W0=T['wischkarte']; papier(W0+.02,'Foto wird zur Karte',-12); wusch(W0+.18,'Foto fliegt weg',-12,(0.,.7)); leise(f.GZ-.14,'zwei Arme zeigen',-11,(-.6,.6)); schlag(f.GZ+.04,'geizig',-7,44,.8)
H0=T['buchstabe']; wusch(H0+.04,'durch das g',-10,(0.,0.))
# 10 drei Euro
for i in range(3): syn(f.MU[i][1]+.04,f'Euro {i+1} fällt',-9,'metall',(-.4,0,.4)[i],args={'f0':(2500,2800,3100)[i],'aus':.3},raum=.12)
leise(f.KS,'Handy kommt hoch',-13,(0.,0.))
for i,(z,*_) in enumerate(f.ML): syn(z+.02,f'Meldung {i+1}',-10,'senden' if i==0 else 'pling',.1,raum=.08); g(z+.02,f'Handy vibriert {i+1}',-13,probe='403565',start=.1,dur=.30,weg=.08)
X0=T['flut']
for j in range(9): syn(X0+.046*j*D['flut']+.05,f'Flut {j+1}',-15+.4*j,'plopp',(-.6,.6)[j%2])
wusch(X0+.02,'Meldungen fluten das Bild',-11,(-.6,.6)); g(f.DO,'Doppelmoral',-6,synth='plakette',raum=.1); schlag(f.DO+.02,'Schlag darunter',-7,42,.9); schlag(f.DO+.2,'moral',-8,50,.6)
# 12 Warum, 13 Nachfragen
Q0=T['kippt']; syn(Q0,'Balken knarrt',-10,'metall',args={'f0':700,'aus':.3}); wusch(Q0+.2,'Bild rutscht weg',-10,(-.1,.5)); schlag(Q0+.62,'schlägt auf',-12,40,.7); papier(E['kippt']-.2,'Schein in der Tasche',-15,.1)
R0=T['pupille']; leise(R0+.02,'Fahrt ins Auge',-9,(0.,0.)); schlag(R0+.45,'dunkel',-12,38,.9)
n=max(4,int((a(9,5)-a(9,1))/.085)); syn(a(9,1)+.05,'tippt',-17,'tipp',args={'n':n,'dt':.085}); syn(f.N1+.45,'löscht wieder',-16,'backspace',args={'n':max(4,int((e(9,7)-f.N1-.35)/.075))})
# 14 sieben von zehn
P0=T['tippblase']; wusch(P0+.05,'Blase wird Bild',-12,(0.,0.))
for i in range(10): plopp(P0+.3+.03*i,f'Kopf {i+1}',-21,(-.5,0,.5)[i%3])
for i in range(7): syn(f.ZI+.05*i,f'rot {i+1}',-17,'pling' if i==6 else 'plopp',(-.4,0,.4)[i%3])
schlag(f.ZI+.04,'sieben',-9,44,.7)
# 15 Nägel, Sneaker
N0=T['handzug']; syn(N0+.18,'Nägel greifen zu',-12,'scratch',.4,dur=.14); papier(N0+.24,'Blatt knistert',-10,.3); wusch(N0+.3,'Bild wird weggezogen',-10,(.1,.8)); syn(a(10,2)+.1,'eine Münze fällt heraus',-11,'metall',args={'f0':2700,'aus':.3}); leise(a(10,4)-.06,'Hand kommt',-13); papier(a(10,7)-.04,'Preisschild',-12,.3); syn(a(10,7)+.0,'45 Euro',-14,'pling',.3)
leise(f.HW,'Hand geht',-15,(0.,-.6)); schlag(f.SN,'Schuh landet',-6,44,.8); syn(f.SN,'Sohle klatscht',-9,'klatscher',raum=.1); papier(a(10,11)-.02,'Preisschild',-13,.1); syn(a(10,11)+.02,'180 Euro',-14,'pling',.1)
Y0=T['tritt']; wusch(Y0-.02,'Schuh kommt herunter',-12,(.3,0.)); schlag(Y0+.32*D['tritt'],'Tritt',-4,40,1.); syn(Y0+.32*D['tritt'],'Sohle klatscht',-8,'klatscher',raum=.1); papier(a(11,3)+.05,'Schein wechselt die Hand',-11,.2)
json.dump({'echt':True,'sfx':sorted(L,key=lambda q:q['t'])},open(V/'public/ep-geld/sfx.json','w'),ensure_ascii=False,indent=1); print(len(L),'Geräusche')
