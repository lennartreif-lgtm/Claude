"""Geräusche für #23 (Malle). Aufruf: PYTHON_MIT_SKIA tools/sfx_malle23.py. Zeiten kommen aus filme/malle23.py, die Liste geht nach public/ep-malle/sfx.json"""
import json,sys
from pathlib import Path
V=Path(__file__).resolve().parent.parent; sys.path.insert(0,str(V/'filme')); import malle23 as f
T,E,D,a,e=f.T,f.E,f.D,f.a,f.e; L=[]; LEISER=2.5 # Nutzer, 02.01.2027: Sprecher lauter und deutlicher
def g(t,was,ziel,**k): L.append({'t':round(max(0,t),3),'was':was,'ziel':ziel-LEISER,**k})
def wusch(t,was,ziel=-15,pan=(-.4,.4)): g(t,was,ziel,probe='389458',pan=list(pan),raum=.2)
def leise(t,was,ziel=-18,pan=(-.2,.2)): g(t,was,ziel,probe='402238',pan=list(pan),raum=.15)
def schlag(t,was,ziel=-10,f0=46,dur=.7): g(t,was,ziel,synth='boom',args={'dur':dur,'f0':f0})
def papier(t,was,ziel=-12,pan=0.): g(t,was,ziel,probe='344644',start=.05,dur=.32,weg=.12,pan=pan)
def plopp(t,was,ziel=-15,pan=0.): g(t,was,ziel,synth='plopp',pan=pan)
def syn(t,was,ziel,n,pan=0.,**k): g(t,was,ziel,synth=n,pan=pan,**k)
def tipp(t,was,pan=.1): g(t,was,-9,treffer=3.12,probe='428634',start=3.05,dur=.22,hp=200,pan=pan)
def strahl(t,b,was,ziel=-19,tief=1.,pan=-.15): g(t,was,ziel,synth='plaetschern',args={'dur':round(max(.25,b-t),3),'tief':tief},pan=pan)
def stempel(t,was): syn(t-.02,was,-6,'stempel'); schlag(t,was+' Schlag',-8,42,.8)
# 1 Hausregeln
papier(.05,'Zettel hochgehalten',-13,-.1); schlag(a(0,2),'Fresse',-8); plopp(a(0,4)-.1,'Blase',-14,-.2); papier(a(0,6)-.05,'Zettel näher',-15,.1)
# 2 Tür zu, er dreht sich um
t=T['tuer']; d=D['tuer']; syn(t+.38*d,'Tür knallt zu',-6,'holz',-.2,args={'f0':105},raum=.15); schlag(t+.40*d,'Tür Schlag',-8,44,.6); wusch(t+.30*d,'Kamera zurück',-13,(0.,.2)); papier(t+.55*d,'Zettel fällt',-15,-.2)
strahl(f.STA+.05,T['kulisse']+.1,'vor die Haustür'); schlag(a(1,3)+.02,'Ausländer',-11,48,.5); stempel(f.AB+.02,'Abschieben')
# 3 Kulisse kippt, Malle
t=T['kulisse']; d=D['kulisse']; wusch(t+.10,'Kulisse kippt',-11,(0.,0.)); syn(t+.55*d,'Kulisse schlägt auf',-6,'plakette',raum=.15); schlag(t+.56*d,'Boden',-7,38,.9); g(t+.45*d,'Menge am Ballermann',-20,probe='266191',start=.5,dur=round(T['profil']+.35-t-.45*d,3),auf=.12,weg=.35,breit=True); plopp(f.MD+.34,'Hut sitzt',-13,.1); strahl(t+.5*d,f.DU+.1,'vor die Haustür auf Malle',-22)
stempel(a(2,7)+.02,'Urlaub'); leise(f.DU-.04,'dreht sich um',-12,(0.,.1)); syn(f.KL-.01,'Aufkleber drauf',-6,'klatscher',raum=.1); schlag(a(2,9)+.24,'Schaden',-8,42,.8)
# 4 Folgen
t=T['profil']; wusch(t+.05,'Aufkleber wird Profil',-11,(-.2,.1)); tipp(f.TIPP,'Tippen auf Folgen'); syn(f.TIPP+.1,'gefolgt',-15,'pling',raum=.1); g(a(3,0)+.32,'Pfeil zeichnet sich',-13,probe='46629',start=.05,dur=.4,weg=.06,pan=[.1,.5])
# 5 Kopf
t=T['kopf']; leise(t+.03,'Bild geht auf',-12,(0.,0.)); syn(f.ZIP,'Reißverschluss auf',-10,'ticks',args={'n':15,'dt':.027,'f':1900}); syn(f.ZIP+.45,'Schieber fällt',-16,'metall',.1,args={'f0':2400,'aus':.2}); schlag(a(4,4)+.02,'doppelt',-8,44,.8)
leise(f.KA,'deine Karte',-13,(-.3,0.)); syn(f.KA+.30,'Schuld steigt',-17,'ticks',-.2,args={'n':9,'dt':.05}); schlag(a(4,9),'Alkohol, Schuld weg',-9,46,.5); leise(f.GW,'seine Karte',-13,(.4,.2)); syn(a(4,13)-.02,'Schuld läuft voll',-14,'ticks',.3,args={'n':9,'dt':.04,'f':1500}); schlag(a(4,13)+.04,'Kultur',-8,42,.8)
# 6 Buch
t=T['buch']; d=D['buch']; papier(t+.1,'Seiten',-12); syn(t+.62*d,'Buch klappt zu',-7,'plakette'); schlag(a(5,2)+.02,'Deutsch',-10,46,.5); leise(f.AUF,'Buch dreht sich',-13,(-.2,.2)); papier(f.OFF+.05,'Buch geht auf',-10); g(f.KR,'Krug auf den Tisch',-7,synth='glas',raum=.15); schlag(a(5,8)+.02,'Cerveza',-8,44,.8)
# 7 Kotze, Mopp
t=T['kotze']; d=D['kotze']; syn(t+.02,'Bier schwappt hoch',-7,'schwall',args={'dur':.5}); [syn(t+(.36+.64*q)*d,f'Mopp Zug {i+1}',-8,'wischen',(.2,-.2,.1)[i],args={'dur':.26,'auf':(1,-1,1)[i],'seed':5+i}) for i,q in enumerate((.0,.31,.62))]; syn(t+.93*d,'Mopp klatscht auf',-11,'klatscher',-.1,raum=.1)
for i,q in enumerate((.02,.27,.54)): syn(f.WI+q,f'wischt {i+1}',-13,'wischen',(-.1,-.25,-.1)[i],args={'dur':.24,'auf':(1,-1,1)[i],'seed':8+i})
syn(f.WI+.9,'sauber',-16,'pling',-.1,raum=.1); plopp(f.SP,'Ausrede',-13,-.2); schlag(a(6,6)+.02,'Urlaub',-9,44,.7)
# 7b Kalender, 7c fünf Tage
t=T['blatt']; d=D['blatt']; wusch(t+.02,'Ausrede wird Kalender',-11,(-.2,.1)); syn(a(6,7),'Haken',-13,'ticks',args={'n':max(8,int((a(6,14)-a(6,7))/.055)),'dt':.055,'f':1500}); schlag(a(6,11)+.02,'ein Leben lang',-9,44,.8)
t=T['riss']; d=D['riss']; papier(t,'Blatt rollt hoch',-8); wusch(t+.06,'Rolle',-11,(0.,.1)); leise(t+.30,'fünf Tage kommen',-13)
for i,x in enumerate(f.XT): g(x,f'Kreuz Tag {i+1}',-10,probe='46629',start=.05,dur=.2,weg=.04,pan=-.4+.2*i)
schlag(a(6,17)+.02,'keine fünf',-8,42,.8)
# 8 Klo
t=T['eimer']; d=D['eimer']; wusch(t+.05,'Kamera in den Eimer',-10,(.1,0.)); syn(t+.6*d,'Platsch',-11,'tropfen',args={'f0':420}); strahl(a(7,0)-.12,a(7,0)+.45,'daneben',-14,1.2,.4); strahl(a(7,0)+.42,f.TR,'auf die Brille',-15,1.5,-.3); strahl(f.TR-.02,T['spuelung']-.08,'getroffen',-13,.55,0.); syn(f.TR+.06,'Niveau plus eins',-10,'pling',.2,raum=.12); schlag(a(7,2)+.02,'Klo',-9,46,.6)
# 9 Spülung, Kumpel, Anfang
t=T['spuelung']; syn(t-.05,'Spültaste',-10,'klatscher',raum=.05); syn(t+.02,'Spülung',-7,'spuelung',args={'dur':1.05})
syn(f.SE+.05,'Video gesendet',-9,'senden',.2,raum=.08); syn(f.AN,'Antwort kommt zurück',-11,'plopp',-.2); g(f.AN,'Handy vibriert',-14,probe='403565',start=.1,dur=.30,weg=.08); schlag(a(8,8)+.02,'besoffen',-9,44,.7); tipp(T['loop']+.02,'Video angetippt',.2); wusch(T['loop']+.10,'hinein',-11,(0.,0.))
json.dump({'echt':True,'sfx':sorted(L,key=lambda q:q['t'])},open(V/'public/ep-malle/sfx.json','w'),ensure_ascii=False,indent=1); print(len(L),'Geräusche')
