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
def tipp(t,was,pan=.1): g(t,was,-9,treffer=3.12,probe='428634',start=3.05,dur=.22,hp=200,pan=pan)
# 1 Anfang
papier(.02,'Schein in der Hand',-17,.1); schlag(a(0,2),'Fresse',-9); plopp(a(0,4)-.1,'Blase',-14,-.2); papier(.5,'Schein wird weggezogen',-15,.1)
# 2 Kalender
t=T['wende']; d=D['wende']; leise(t+.05,'beide gehen zur Seite',-13,(0.,.4)); wusch(t+.25,'Schein dreht sich',-12,(-.1,.2)); papier(t+.52*d,'wird zum Kalender',-11); plopp(t+.9*d,'hängt am Nagel',-16)
for i,z in enumerate(f.BL): papier(z-.02,f'Blatt {i+1} fällt',-11+i*.7,(-.3,.3)[i%2])
schlag(a(1,5)+.02,'vier',-10,48,.6); leise(f.CH,'Kalender fällt',-12,(0.,0.)); plopp(f.CH+.3,'er kommt hoch',-16); syn(a(1,10)+.08,'Brille sitzt',-9,'klatscher',raum=.08); schlag(a(1,10)+.02,'chillen',-9,44,.7)
# 3 Automat
t=T['linse']; wusch(t+.04,'Fahrt ins Brillenglas',-9,(0.,0.)); schlag(E['linse']-.18,'angekommen',-13,40,.6)
for i,z in enumerate(f.NO): syn(z,f'Automat zahlt {i+1}',-16,'ticks',-.3,args={'n':6,'dt':.04}); papier(z+.5,f'Schein {i+1} in der Hand',-13,.2)
schlag(a(2,8)+.02,'zahle',-10,46,.6); t=T['auszug']; syn(t,'Auszug wird gedruckt',-12,'ticks',-.2,args={'n':11,'dt':.04,'f':1500}); wusch(t+.34*D['auszug'],'Auszug füllt das Bild',-11,(-.3,0.)); schlag(E['auszug']-.08,'Minus',-8,38,1.)
# 4 Dispo, Raten, König
syn(f.DD+.03,'Zahl läuft',-17,'ticks',args={'n':9,'dt':.055}); schlag(a(2,14)+.02,'Raten',-9,46,.6); syn(a(2,14)+.12,'Bon wird gedruckt',-15,'ticks',.3,args={'n':8,'dt':.042,'f':1700}); syn(f.KO-.01,'Krone sitzt',-8,'metall',args={'f0':1900,'aus':.45},raum=.15); schlag(f.KO+.06,'König',-8,46,.7)
# 5 Folgen
t=T['krone']; wusch(t+.04,'dunkle Welt schrumpft',-11,(0.,-.2)); leise(t+.2,'Krone fliegt',-14,(0.,.5)); syn(E['krone']-.10,'Krone im Feld',-15,'metall',.5,args={'f0':2300,'aus':.25}); tipp(f.TIPP,'Tippen auf Folgen'); syn(f.TIPP+.1,'gefolgt',-16,'pling',raum=.1); g(a(3,0)+.32,'Pfeil zeichnet sich',-13,probe='46629',start=.05,dur=.4,weg=.06,pan=[.1,.5])
# 6 sieben von zehn
t=T['teilung']; leise(t+.04,'Profil rutscht weg',-13); 
for i in range(10): plopp(t+.16+.045*i,f'Kopf {i+1}',-19,(-.5,0,.5)[i%3])
for i in range(7): syn(f.ZI+.05*i,f'rot {i+1}',-18,'pling' if i==6 else 'plopp',(-.4,0,.4)[i%3])
schlag(f.ZI+.02,'sieben',-9,44,.7)
# 7 keiner redet
t=T['sammeln']; leise(t+.03,'laufen zusammen',-12,(.3,-.1)); [plopp(t+.3+.05*i,f'Punkt {i+1}',-17,(-.2,0,.2)[i%3]) for i in range(6)]; z0=a(4,7)+.42; n=max(4,int((f.ND-z0)/.07)); syn(z0,'tippt',-16,'tipp',args={'n':n,'dt':.07}); z1=f.ND+.28; syn(z1,'löscht wieder',-15,'backspace',args={'n':max(4,int((T['muenzen']-.06-z1)/.06))}); schlag(a(4,10),'Geld',-11,46,.5)
# 8 drei Euro, Anfrage
t=T['muenzen']; leise(t+.03,'Punkte springen',-13); [syn(t+.42+.07*i,f'Euro {i+1}',-10,'metall',(-.4,0,.4)[i],args={'f0':(2500,2800,3100)[i],'aus':.3},raum=.12) for i in range(3)]; schlag(a(5,4)+.02,'drei',-10,48,.6)
leise(f.KS,'Handy kommt hoch',-12,(0.,0.)); syn(f.TN+.02,'Anfrage kommt an',-8,'senden',.1,raum=.08); g(f.TN+.02,'Handy vibriert',-12,probe='403565',start=.1,dur=.30,weg=.08); leise(f.TO,'Anfrage geht auf',-15,(0.,0.)); tipp(f.TS,'Tippen auf Senden'); syn(f.TS+.12,'gesendet',-13,'pling'); leise(f.TV,'Verlauf',-14,(.4,-.2)); schlag(a(6,2)+.02,'fünfzig',-8,42,.8)
# 9 Waage
t=T['rotpunkt']; wusch(t+.06,'Rot füllt das Bild',-10,(-.3,.1)); schlag(t+.5*D['rotpunkt'],'Rot',-10,40,.8); syn(f.FR-.06,'Waage kippt',-12,'metall',-.2,args={'f0':700,'aus':.3}); schlag(f.FR+.3,'Freundschaft unten',-8,42,.8); papier(f.FALL,'Schein rutscht',-10,.4); leise(f.FALL+.1,'Schein fällt',-12,(.4,.5)); schlag(a(6,17)+.04,'behalten',-9,46,.6)
# 10 peinlich
t=T['pullover']; wusch(t+.10,'Kamera zurück',-10,(0.,0.)); papier(f.REIN-.04,'Schein in der Tasche',-14,.1); schlag(a(7,1)+.02,'peinlich',-6,40,1.)
# 11 weiterschicken, Anfang
t=T['handy']; wusch(t+.08,'Bild wird Handy',-12,(.2,-.2)); syn(t+.55*D['handy'],'Hand greift',-13,'klatscher',raum=.08); leise(a(8,0)+.1,'Feld kommt',-15); tipp(f.TG,'Bruder ausgewählt',-.2); syn(f.TG+.14,'gesendet',-10,'senden',raum=.08); schlag(a(8,7)+.02,'lange',-10,46,.6); leise(T['loop'],'nächstes Video',-12,(0.,0.)); wusch(T['loop']+.12,'hinein ins Handy',-10,(0.,0.))
json.dump({'echt':True,'sfx':sorted(L,key=lambda q:q['t'])},open(V/'public/ep-geld/sfx.json','w'),ensure_ascii=False,indent=1); print(len(L),'Geräusche')
