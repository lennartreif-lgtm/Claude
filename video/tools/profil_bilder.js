// Profilbild und Banner für TikTok im Look Paper, Tusche, Rot. Aufruf: node tools/profil_bilder.js <zielordner> [screenshot.png]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const P='#F3EEE4',K='#1B1916',R='#C8372D',RT='#A92C24',G='#8E877C',SAND='#DDD5C6',GOLD='#D9B45B';
const ziel=process.argv[2],shot=process.argv[3];
// Reißverschluss von x0 bis x1 auf Höhe y, h = Zahnhöhe; d = Durchhang
const zip=(x0,x1,y,h,n,d=0)=>{let s='';const f=x=>y+d*4*((x-x0)/(x1-x0))*(1-(x-x0)/(x1-x0));
 let p=`M${x0} ${f(x0)}`;for(let i=1;i<=40;i++){const x=x0+(x1-x0)*i/40;p+=`L${x} ${f(x)}`}
 s+=`<path d="${p}" stroke="${K}" stroke-width="${h*1.5}" fill="none" stroke-linecap="round"/>`;
 for(let i=0;i<n;i++){const x=x0+(x1-x0)*(i+.5)/n,w=(x1-x0)/n*.58;s+=`<rect x="${x-w/2}" y="${f(x)-h*.52+(i%2?h*.16:-h*.16)}" width="${w}" height="${h*1.04}" rx="${w*.3}" fill="${P}"/>`}
 return s};
const schieber=(x,y,s,w=0)=>`<g transform="translate(${x} ${y}) rotate(${w}) scale(${s})" stroke="${K}" stroke-width="13" stroke-linejoin="round"><path d="M-36 -50H36L46 34Q0 62 -46 34Z" fill="${GOLD}"/><rect x="-19" y="12" width="38" height="112" rx="19" fill="${GOLD}"/><circle cx="0" cy="98" r="7" fill="${K}" stroke="none"/></g>`;
const avatar=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000"><rect width="1000" height="1000" fill="${R}"/>
<g stroke="${K}" stroke-width="26" stroke-linejoin="round" stroke-linecap="round">
<path d="M196 470Q120 440 120 530Q124 622 218 610Z" fill="${P}"/><path d="M804 470Q880 440 880 530Q876 622 782 610Z" fill="${P}"/>
<path d="M196 400Q196 150 500 150Q804 150 804 400V590Q804 880 500 880Q196 880 196 590Z" fill="${P}"/>
<path d="M791 440V590Q791 867 500 867Q700 826 716 600Q722 500 752 360Z" fill="${SAND}" stroke="none"/>
<path d="M182 470Q150 110 470 92Q500 40 570 62Q540 84 548 100Q850 110 818 470Q770 420 752 330Q600 352 470 262Q380 350 252 340Q230 430 182 470Z" fill="${G}"/>
<path d="M290 428L432 462M710 428L568 462" fill="none" stroke-width="34"/></g>
<ellipse cx="372" cy="540" rx="34" ry="46" fill="${K}"/><ellipse cx="628" cy="540" rx="34" ry="46" fill="${K}"/>
${zip(286,668,700,70,12)}${schieber(704,696,.98,-6)}</svg>`;
const banner=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1840 734" width="1840" height="734"><rect width="1840" height="734" fill="${R}"/>
<path d="M0 0H1840V256H0Z" fill="${RT}" opacity=".45"/>${zip(-60,1900,256,74,46)}${schieber(1216,256,1.15,0)}</svg>`;
(async()=>{const b=await chromium.launch();const ab=async(h,w,hh,f,dpr=1)=>{const p=await b.newPage({viewport:{width:w,height:hh},deviceScaleFactor:dpr});await p.setContent(`<body style="margin:0">${h}</body>`);await p.waitForTimeout(200);await p.screenshot({path:path.join(ziel,f)});await p.close()};
await ab(avatar,1000,1000,'profilbild_neu.png');await ab(banner,1840,734,'banner_neu.png');
if(shot){const u=s=>'data:image/svg+xml;base64,'+Buffer.from(s).toString('base64'),i='data:image/png;base64,'+fs.readFileSync(shot).toString('base64');
const txt='font-family:Inter,Arial,sans-serif;position:absolute;color:#111;white-space:nowrap;';
const kopf=neu=>`<div style="position:relative;width:920px;height:860px;overflow:hidden;background:#fff"><img src="${i}" style="position:absolute;width:920px">${neu?`<div style="position:absolute;inset:0 0 auto 0;height:660px;background:#fff"></div><div style="position:absolute;width:920px;height:520px;background:${R};-webkit-mask-image:linear-gradient(#000 38%,transparent 92%)"><img src="${u(banner)}" style="width:920px"></div><div style="${txt}left:37px;top:572px;font-size:29px;line-height:39px">Jeden Tag eine Doppelmoral.<br>Folg mir, wenn du die Wahrheit verträgst.</div>
<div style="${txt}left:100px;top:52px;font-size:38px;font-weight:600;color:#fff">11:59</div>
${[[66,192],[762,192],[858,192]].map(([x,y])=>`<div style="position:absolute;left:${x-37}px;top:${y-37}px;width:74px;height:74px;border-radius:50%;background:#222"></div>`).join('')}
<div style="${txt}left:37px;top:258px;font-size:48px;font-weight:800;line-height:60px">Halt deine Fresse|<br>Psychologie</div><div style="${txt}left:37px;top:384px;font-size:27px;color:#777">@haltdeinefresse.psyche</div>
${[[37,'0','Gefolgt'],[197,'1527','Follower*innen'],[463,'61.958','Likes']].map(([x,a,c])=>`<div style="${txt}left:${x}px;top:450px;font-size:40px;font-weight:700">${a}</div><div style="${txt}left:${x}px;top:498px;font-size:27px;color:#888">${c}</div>`).join('')}
<img src="${u(avatar)}" style="position:absolute;left:664px;top:288px;width:220px;border-radius:50%">`:''}</div>`;
await ab(`<div style="display:flex;gap:30px;background:#555;padding:30px">${kopf(0)}${kopf(1)}</div>`,1930,920,'vergleich.png');
await ab(`<div style="background:${P};padding:30px;display:flex;gap:40px;align-items:center">${[220,110,64,44].map(s=>`<img src="${u(avatar)}" style="width:${s}px;border-radius:50%">`).join('')}</div>`,640,290,'klein.png')}
await b.close()})();
