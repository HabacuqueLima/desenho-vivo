{
const $=i=>document.getElementById(i),cv=$('cv'),g=cv.getContext('2d'),E=Engine,INK='#221a52',RED='#d92b25';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const SL=[['sens','Pegar traços fracos',20,90,2,48,v=>v],['gap','Fechar falhas do contorno',0,8,1,3,v=>v],['cols','Número de cores',2,12,1,8,v=>v],['line','Reforçar o traço',0,5,.5,1,v=>v],['vivid','Avivar as cores',0,1,.05,.4,v=>Math.round(v*100)+'%'],['shade','Luz e sombra',0,1,.05,.45,v=>Math.round(v*100)+'%']];
let opt=Object.fromEntries(SL.map(s=>[s[0],s[5]])),src=null,crop=null,cut=null,S=null,dirty=true,tab='inicio',anim=calm?'parado':'acenar',sample=0,raw=false,cmp=false,hist=[],view={k:1,x:0,y:0},cw=0,ch=0,hold=null,back={},pose={};

/* ---------- desenhos de exemplo (feitos aqui, com traço tremido) ---------- */
function rnd(s){return()=>((s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0,(s^s>>>14)>>>0)/4294967296)}
function kid(n){const c=document.createElement('canvas');c.width=720;c.height=900;const x=c.getContext('2d'),r=rnd(n*77+5);
  x.fillStyle='#f6f1e6';x.fillRect(0,0,720,900);x.lineCap=x.lineJoin='round';
  const line=(P,w,col,close)=>{x.strokeStyle=col;x.lineWidth=w;x.beginPath();const Q=close?[...P,P[0]]:P;Q.forEach((p,i)=>{if(!i)return x.moveTo(...p);const a=Q[i-1],n=Math.max(2,Math.hypot(p[0]-a[0],p[1]-a[1])/34|0);for(let k=1;k<=n;k++)x.lineTo(a[0]+(p[0]-a[0])*k/n+(r()-.5)*4,a[1]+(p[1]-a[1])*k/n+(r()-.5)*4)});x.stroke()};
  const oval=(cx,cy,a,b)=>Array.from({length:26},(_,i)=>[cx+Math.cos(i/26*6.283)*a*(1+(r()-.5)*.05),cy+Math.sin(i/26*6.283)*b*(1+(r()-.5)*.05)]);
  const fill=(P,col)=>{x.save();x.beginPath();P.forEach(p=>x.lineTo(...p));x.clip();x.strokeStyle=col;x.lineWidth=11;for(let i=-900;i<900;i+=8.5){x.globalAlpha=.72+r()*.28;x.beginPath();x.moveTo(i+r()*6,0);x.lineTo(i+900+r()*6,900);x.stroke()}x.restore()};
  const K='#2a2530',eye=(a,b,s)=>{x.fillStyle=K;x.beginPath();x.arc(a,b,s,0,7);x.fill()};
  if(n===0){ // menina de vestido
    for(const s of[-1,1]){line([[360+s*45,610],[360+s*62,700],[360+s*66,790]],17,'#e39a72');const f=oval(360+s*82,800,38,19);fill(f,'#2f62d9');line(f,8,K,1);line([[360+s*78,430],[360+s*170,470],[360+s*235,420]],17,'#e39a72');const m=oval(360+s*246,410,21,21);fill(m,'#e39a72')}
    const d=[[312,372],[408,372],[500,622],[220,622]];fill(d,'#e8443a');line(d,9,K,1);for(const p of[[330,520],[400,470],[420,570],[290,585],[355,590]]){const o=oval(p[0],p[1],14,14);x.fillStyle='#ffd23f';x.beginPath();o.forEach(q=>x.lineTo(...q));x.fill()}
    const h=oval(360,245,126,122);fill(h,'#f7c9a4');line(h,9,K,1);
    for(const s of[-1,1])for(let k=0;k<4;k++)line([[360+s*(100+k*6),165+k*26],[360+s*(150+k*8),185+k*36],[360+s*(142+k*10),240+k*36]],15,'#7a4326');line([[258,170],[300,130],[360,116],[420,130],[462,170]],26,'#7a4326');
    eye(315,235,11);eye(405,235,11);line([[308,288],[335,312],[375,316],[412,286]],8,'#c9302c');
  }else if(n===1){ // monstro
    const b=[[250,300],[290,215],[360,190],[430,215],[470,300],[490,470],[470,640],[360,665],[250,640],[230,470]];fill(b,'#4cb35a');
    for(const s of[-1,1]){const l=[[360+s*30,650],[360+s*85,650],[360+s*92,790],[360+s*30,790]];fill(l,'#4cb35a');line(l,9,K,1);const a=[[360+s*112,400],[360+s*200,350],[360+s*262,300],[360+s*284,340],[360+s*215,410],[360+s*122,460]];fill(a,'#4cb35a');line(a,9,K,1);const o=[[360+s*40,205],[360+s*70,120],[360+s*96,235]];fill(o,'#f08a24');line(o,9,K,1)}
    line(b,9,K,1);const t=oval(360,545,68,78);fill(t,'#ffe07a');const e=oval(360,310,54,52);x.fillStyle='#f6f1e6';x.beginPath();e.forEach(p=>x.lineTo(...p));x.fill();line(e,8,K,1);eye(368,316,20);line([[290,415],[325,440],[360,415],[395,440],[430,415]],9,K);
  }else{ // boneco de palito
    const h=oval(360,230,105,108);line(h,10,'#2347b8',1);eye(322,215,10);eye(398,215,10);line([[310,268],[345,292],[380,292],[412,262]],8,'#2347b8');
    line([[360,338],[358,590]],11,'#2347b8');line([[358,400],[250,440],[165,390]],11,'#2347b8');line([[358,400],[470,440],[555,390]],11,'#2347b8');line([[358,590],[300,690],[270,800],[232,802]],11,'#2347b8');line([[358,590],[418,690],[450,800],[490,802]],11,'#2347b8');
    const t=[[262,140],[458,140],[420,132],[405,50],[315,50],[300,132]];fill(t,'#f08a24');line(t,9,'#2347b8',1);
  }
  const gr=x.createLinearGradient(0,0,720,900);gr.addColorStop(0,'rgba(255,240,200,.1)');gr.addColorStop(1,'rgba(40,40,70,.3)');x.fillStyle=gr;x.fillRect(0,0,720,900);
  const im=x.getImageData(0,0,720,900),d=im.data;for(let i=0;i<d.length;i+=4){const q=(r()-.5)*14;d[i]+=q;d[i+1]+=q;d[i+2]+=q}x.putImageData(im,0,0);return c}
const SAM=['Menina de vestido','Monstro verde','Boneco de palito'];

/* ---------- entrada ---------- */
const say=t=>{$('msg').textContent=t||'';$('msg').hidden=!t};
const keep=()=>{try{const c=document.createElement('canvas');c.width=cut.width;c.height=cut.height;c.getContext('2d').putImageData(cut,0,0);localStorage.setItem('dv1',JSON.stringify({sample,raw,opt,J:S?.J,img:sample<0?(raw?c.toDataURL():c.toDataURL('image/jpeg',.9)):null}))}catch{}};
const setSrc=c=>{src=c;const m=.03;crop=[c.width*m,c.height*m,c.width*(1-m),c.height*(1-m)]};
function load(f){if(!f)return;const u=URL.createObjectURL(f),i=new Image();i.onload=()=>{const k=Math.min(1,1400/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,i.naturalWidth*k|0);c.height=Math.max(1,i.naturalHeight*k|0);c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);sample=-1;raw=false;say('');setSrc(c);go('foto')};i.onerror=()=>{URL.revokeObjectURL(u);say('Não consegui abrir essa imagem. Tente uma foto em JPG ou PNG.')};i.src=u}
function doCut(){const[a,b,c,d]=crop,w=c-a,h=d-b,k=560/Math.max(w,h),t=document.createElement('canvas');t.width=Math.max(8,w*k|0);t.height=Math.max(8,h*k|0);const x=t.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(src,a,b,w,h,0,0,t.width,t.height);cut=x.getImageData(0,0,t.width,t.height)}
function build(J){const old=S?.J;const n=E.segment(cut,{...opt,raw});if(!n){say('Não encontrei um personagem aqui. Enquadre mais perto ou aumente “Pegar traços fracos”.');return false}say('');S=n;const a=E.autoRig(S);E.bind(S,J||a);dirty=true;frames=null;keep();return true}
let tk=0;const work=(f)=>{$('busy').hidden=false;const id=++tk;setTimeout(()=>{if(id!==tk)return;try{f()}finally{$('busy').hidden=true}},40)};

/* ---------- abas ---------- */
function go(t){if(t==='foto'?!src:!['inicio','desenhar'].includes(t)&&!S)t='inicio';tab=t;cmp=false;$('cmp').setAttribute('aria-pressed',false);for(const b of $('tabs').children)b.setAttribute('aria-selected',b.dataset.t===(t==='desenhar'?'foto':t));for(const s of document.querySelectorAll('[data-p]'))s.hidden=s.dataset.p!==t;
  $('exm').textContent=sample>=0?'Este é um desenho de exemplo. Troque pela foto do seu quando quiser.':'Arraste no papel ou escolha um movimento.';$('ini').hidden=t!=='inicio';$('new').hidden=t==='inicio';$('tabs').hidden=!S||t==='inicio';if(S){$('cont').hidden=false;$('cont').onclick=()=>go('mexer')}$('over').hidden=t!=='jogar';hold=null;back={};if(t==='jogar')intro();else game=null}
$('tabs').onclick=e=>{const t=e.target.dataset.t;if(t)go(t)};
for(const b of document.querySelectorAll('[data-go]'))b.onclick=()=>go(b.dataset.go);
$('new').onclick=()=>{say('');go('inicio');scrollTo({top:0})};
for(const i of['cam','gal'])$(i).onchange=e=>{load(e.target.files[0]);e.target.value=''};
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();load(e.dataTransfer.files[0])});
addEventListener('paste',e=>load([...e.clipboardData.files].find(f=>f.type.startsWith('image/'))));
$('go').onclick=()=>work(()=>{doCut();hist=[];if(build())go('traco')});
$('sam').innerHTML=SAM.map((n,i)=>`<button data-i="${i}">${n}</button>`).join('');
$('sam').onclick=e=>{const i=e.target.dataset.i;if(i==null)return;sample=+i;raw=false;setSrc(kid(sample));work(()=>{doCut();hist=[];if(build())go('mexer')})};
$('sls').innerHTML=SL.map(([k,n,a,b,s])=>`<label class="sl" for="s-${k}"><span>${n}</span><output id="o-${k}"></output><input type="range" id="s-${k}" min="${a}" max="${b}" step="${s}"></label>`).join('');
// o limiar interno é invertido: mais à direita = pega traços mais fracos
const showOpt=()=>{for(const[k,,a,b,,,f]of SL){$('s-'+k).value=k==='sens'?a+b-opt[k]:opt[k];$('o-'+k).textContent=k==='sens'?Math.round((b-opt[k])/(b-a)*100)+'%':f(opt[k])}};
let tm;for(const[k,,a,b]of SL)$('s-'+k).oninput=e=>{opt[k]=k==='sens'?a+b-e.target.value:+e.target.value;showOpt();frames=null;clearTimeout(tm);if(['sens','gap','cols'].includes(k))tm=setTimeout(()=>work(()=>build(k==='cols'||hist.length?S?.J:null)),250);else tm=setTimeout(keep,300)};
$('rst').onclick=()=>{opt=Object.fromEntries(SL.map(s=>[s[0],s[5]]));showOpt();work(()=>build(S?.J))};
$('cmp').onclick=()=>{cmp=!cmp;$('cmp').setAttribute('aria-pressed',cmp)};
const cloneJ=()=>structuredClone(S.J);
$('auto').onclick=()=>{hist.push(cloneJ());E.bind(S,E.autoRig(S));frames=null;keep()};
$('undo').onclick=()=>{if(hist.length){E.bind(S,hist.pop());frames=null;keep()}};
const AN={parado:'Parado',acenar:'Acenar',andar:'Andar',pular:'Pular',dancar:'Dançar'};
const chips=()=>{$('ans').innerHTML=Object.entries(AN).map(([k,n])=>`<button data-a="${k}" aria-pressed="${k===anim}">${n}</button>`).join('')};
$('ans').onclick=e=>{if(e.target.dataset.a){anim=e.target.dataset.a;t0=performance.now();chips()}};

/* ---------- desenhar na tela ---------- */
const COLS=['#2a2530','#7a4326','#f7c9a4','#c68642','#e8443a','#f08a24','#ffd23f','#2fa85a','#8fd14f','#2f62d9','#6cc4f5','#8a4fd0','#f57fb0','#9a9aa5'];
let pad=null,px=null,tool='pen',col=COLS[0],wid=17,un=[],re=[],pid=null,pts=[],blank=true;
const paper=()=>{px.fillStyle='#fff';px.fillRect(0,0,pad.width,pad.height)};
const snap=()=>{un.push([px.getImageData(0,0,pad.width,pad.height),blank]);if(un.length>20)un.shift();re=[]};
const draft=()=>{try{blank?localStorage.removeItem('dv1d'):localStorage.setItem('dv1d',pad.toDataURL())}catch{}};
const press=()=>{for(const b of $('tl').children)b.setAttribute('aria-pressed',b.dataset.k===tool);for(const b of $('sw').children)b.setAttribute('aria-pressed',b.dataset.c===col&&tool!=='era');for(const b of $('sz').children)b.setAttribute('aria-pressed',+b.dataset.w===wid)};
function openPad(){go('desenhar');say('');press();if(pad)return;const r=cv.getBoundingClientRect();pad=document.createElement('canvas');pad.width=720;pad.height=Math.round(720*r.height/r.width);px=pad.getContext('2d',{willReadFrequently:true});px.lineCap=px.lineJoin='round';paper();
  let d=null;try{d=localStorage.getItem('dv1d')}catch{}if(d){const i=new Image();i.onload=()=>{if(!blank)return;const k=Math.min(pad.width/i.width,pad.height/i.height);px.drawImage(i,(pad.width-i.width*k)/2,(pad.height-i.height*k)/2,i.width*k,i.height*k);blank=false};i.src=d}}
function stroke(){const n=pts.length,a=pts[n-1],b=pts[n-2]||a,c=pts[n-3]||b;px.strokeStyle=tool==='era'?'#fff':col;px.lineWidth=tool==='era'?wid*1.7:wid;px.beginPath();px.moveTo((c[0]+b[0])/2,(c[1]+b[1])/2);px.quadraticCurveTo(b[0],b[1],(a[0]+b[0])/2,(a[1]+b[1])/2);px.stroke()}
function bucket(X,Y){const w=pad.width,h=pad.height,im=px.getImageData(0,0,w,h),d=im.data;X|=0;Y|=0;if(X<0||Y<0||X>=w||Y>=h)return;const s=(Y*w+X)*4,R=d[s],G=d[s+1],B=d[s+2],m=new Uint8Array(w*h),st=[Y*w+X],all=[];m[st[0]]=1;let out=false;
  while(st.length){const i=st.pop(),x=i%w;all.push(i);if(!x||x===w-1||i<w||i>=w*(h-1))out=true;for(const j of[x?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<w*h&&!m[j]&&Math.abs(d[j*4]-R)+Math.abs(d[j*4+1]-G)+Math.abs(d[j*4+2]-B)<110){m[j]=1;st.push(j)}}
  if(out&&R+G+B>740){say('A tinta vazaria para o papel. Toque dentro de uma forma fechada ou complete o contorno.');return}
  say('');snap();const c=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16));for(const i of all)for(const j of[i,i-1,i+1,i-w,i+w])if(j>=0&&j<w*h)d.set(c,j*4);px.putImageData(im,0,0);blank=false;draft()}
$('sw').innerHTML=COLS.map((c,i)=>`<button data-c="${c}" style="--c:${c}" aria-label="${['Preto','Marrom','Pele clara','Pele morena','Vermelho','Laranja','Amarelo','Verde','Verde claro','Azul','Azul claro','Roxo','Rosa','Cinza'][i]}"></button>`).join('');
$('sw').onclick=e=>{if(e.target.dataset.c){col=e.target.dataset.c;if(tool==='era')tool='pen';press()}};
$('tl').onclick=e=>{if(e.target.dataset.k){tool=e.target.dataset.k;press()}};
$('sz').onclick=e=>{const b=e.target.closest('button');if(b){wid=+b.dataset.w;press()}};
const swap=(a,b)=>{if(!a.length||pid!==null)return;b.push([px.getImageData(0,0,pad.width,pad.height),blank]);const q=a.pop();px.putImageData(q[0],0,0);blank=q[1];draft()};
$('du').onclick=()=>swap(un,re);$('dd').onclick=()=>swap(re,un);$('dc').onclick=()=>{if(blank)return;snap();paper();blank=true;draft()};
$('dr').onclick=()=>{openPad();scrollTo({top:0})};
$('dok').onclick=()=>{const w=pad.width,h=pad.height,d=px.getImageData(0,0,w,h).data;let a=w,b=h,c=0,e=0;for(let i=0;i<w*h;i++)if(d[i*4]+d[i*4+1]+d[i*4+2]<700){const x=i%w,y=i/w|0;a=Math.min(a,x);c=Math.max(c,x);b=Math.min(b,y);e=Math.max(e,y)}
  if(c-a<40||e-b<40){say('Desenhe um personagem primeiro.');return}
  // folga em volta, mesmo quando o desenho encosta na borda
  const m=Math.max(c-a,e-b)*.08+12,t=document.createElement('canvas');t.width=c-a+m*2;t.height=e-b+m*2;const x=t.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,t.width,t.height);x.drawImage(pad,m-a,m-b);sample=-1;raw=true;src=t;crop=[0,0,t.width,t.height];work(()=>{doCut();hist=[];if(build())go('mexer')})};

/* ---------- quadros prontos ---------- */
let frames=null;
function bake(px){const J=S.J,H=S.box[3]-S.box[1],seq={andar:12,pular:10,parado:8,acenar:8},pad=H*.38,bw=S.box[2]-S.box[0]+pad*2,bh=H+pad*1.6,k=px/H,F={list:[],w:Math.ceil(bw*k),h:Math.ceil(bh*k),k,foot:(pad*1.2+H)*k,cx:(J.hip[0]-S.box[0]+pad)*k,map:{}};
  for(const[n,c]of Object.entries(seq)){F.map[n]=[F.list.length,c];for(let i=0;i<c;i++){const p=E.ANIM[n].f(i/c,J,H);if(n==='pular')p.y=0;const cn=document.createElement('canvas');cn.width=F.w;cn.height=F.h;const x=cn.getContext('2d');x.scale(k,k);x.translate(pad-S.box[0],pad*1.2-S.box[1]);E.draw(x,S,opt,E.solve(J,p),H*.03);F.list.push(cn)}}return F}

/* ---------- jogo ---------- */
let game=null,best=0;try{best=+localStorage.getItem('dv1best')||0}catch{}
const showBest=()=>$('best').textContent=best?`Recorde: ${best} gizes`:'';
function intro(){game=null;$('ot').textContent='Corrida das borrachas';$('op').textContent='Seu personagem fugiu do papel. Toque para pular as borrachas e pegar os gizes.';$('play').textContent='Jogar';showBest()}
function start(){if(!frames){const d=Math.min(2,devicePixelRatio||1);frames=bake(Math.min(ch*.3,170)*d);frames.d=d}
  game={x:0,y:0,v:0,j:0,sp:Math.max(190,cw*.42),t:0,n:0,life:3,safe:0,ob:[],co:[],next:cw*1.3,puff:[]};$('over').hidden=true}
$('play').onclick=start;
const jump=()=>{if(game&&game.life>0&&game.j<2){game.v=-Math.sqrt(2*1900*Math.min(ch*.3,190))*(game.j?.85:1);game.j++}};
addEventListener('keydown',e=>{if(tab==='jogar'&&[' ','ArrowUp'].includes(e.key)&&e.target.tagName!=='INPUT'){if(e.target.tagName==='BUTTON'&&!game)return;e.preventDefault();if(!e.repeat)jump()}});
const CR=['#e8443a','#2f8de0','#f08a24','#8a4fd0','#2fa85a'];
function crayon(x,y,c,a){g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.roundRect(-6,-13,12,30,3);g.moveTo(-5,-13);g.lineTo(-2,-23);g.lineTo(2,-23);g.lineTo(5,-13);g.fill();g.stroke();g.fillStyle='#fff9';g.fillRect(-6,-5,12,3);g.fillRect(-6,8,12,3);g.restore()}
function hills(off,y,a,col,dark){g.beginPath();g.moveTo(0,ch);for(let x=0;x<=cw+8;x+=8)g.lineTo(x,y-a*(Math.sin((x+off)*.011)+.5*Math.sin((x+off)*.023+1)));g.lineTo(cw,ch);g.fillStyle=col;g.fill();g.strokeStyle=dark;g.lineWidth=3;g.stroke()}
function play(dt){const G=ch*.82,w=game,F=frames,P=cw*.24,on=w&&w.life>0;
  if(on){w.t+=dt;w.sp+=dt*4.5;w.x+=w.sp*dt;w.v+=1900*dt;w.y+=w.v*dt;if(w.y>=0){w.y=0;w.v=0;w.j=0}w.safe=Math.max(0,w.safe-dt);
    if(w.x+cw*1.2>w.next){const X=w.next,h=30+Math.random()*24;w.ob.push({x:X,h,w:40+Math.random()*16});for(let i=-1;i<2;i++)w.co.push({x:X+22+i*44,y:h+74-Math.abs(i)*24,c:CR[Math.random()*5|0]});const gap=w.sp*(1.25+Math.random()*.8);if(gap>330)for(let i=0;i<2;i++)w.co.push({x:X+gap*.5+i*44,y:34,c:CR[Math.random()*5|0]});w.next=X+gap}
    const sz=F.h/F.d*.62;for(const o of w.ob){const d=o.x-w.x;if(!w.safe&&d<P+16&&d+o.w>P-16&&-w.y<o.h-7){w.life--;w.safe=1.5;w.v=-420;w.j=1}}
    for(const c of w.co)if(!c.got&&Math.abs(c.x-w.x-P)<32&&c.y>-w.y-12&&c.y<-w.y+sz){c.got=1;w.n++;for(let i=0;i<6;i++)w.puff.push({x:P,y:G-c.y,a:i,t:.4,c:c.c})}
    w.ob=w.ob.filter(o=>o.x>w.x-90);w.co=w.co.filter(c=>!c.got&&c.x>w.x-40);
    if(w.life<=0){const rec=w.n>best;if(rec){best=w.n;try{localStorage.setItem('dv1best',best)}catch{}}$('ot').textContent=rec?'Novo recorde!':'A borracha venceu';$('op').textContent=`Você pegou ${w.n} ${w.n===1?'giz':'gizes'}.`;$('play').textContent='Jogar de novo';$('over').hidden=false;showBest()}}
  const x=w?w.x:0;g.fillStyle='#a9def8';g.fillRect(0,0,cw,ch);g.strokeStyle='#ffd23f';g.lineWidth=6;g.fillStyle='#ffd23f';g.beginPath();g.arc(cw*.82,ch*.16,ch*.06,0,7);g.fill();for(let i=0;i<10;i++){const a=i*.628;g.beginPath();g.moveTo(cw*.82+Math.cos(a)*ch*.08,ch*.16+Math.sin(a)*ch*.08);g.lineTo(cw*.82+Math.cos(a)*ch*.105,ch*.16+Math.sin(a)*ch*.105);g.stroke()}
  g.fillStyle='#fff';for(let i=0;i<4;i++){const X=((i*260-x*.08)%1040+1040)%1040-120,Y=ch*(.14+.09*(i%3));g.beginPath();g.arc(X,Y,20,0,7);g.arc(X+26,Y-10,26,0,7);g.arc(X+56,Y,20,0,7);g.fill()}
  hills(x*.2,ch*.62,ch*.05,'#b9a4f0','#9a80e0');hills(x*.45+300,ch*.73,ch*.035,'#ffb35c','#ef9130');
  g.fillStyle='#fffdf6';g.fillRect(0,G,cw,ch-G);g.strokeStyle='#bcd9f2';g.lineWidth=2;for(let y=G+22;y<ch;y+=22){g.beginPath();g.moveTo(0,y);g.lineTo(cw,y);g.stroke()}g.strokeStyle=INK;g.lineWidth=5;g.beginPath();g.moveTo(0,G);for(let X=0;X<=cw+20;X+=20)g.lineTo(X,G+Math.sin((X+x)*.05)*1.2);g.stroke();
  g.strokeStyle='#e58c98';g.lineWidth=2;for(let X=-(x%240);X<cw;X+=240){g.beginPath();g.moveTo(X,G+3);g.lineTo(X,ch);g.stroke()}
  if(!w||!F)return;
  for(const c of w.co)crayon(c.x-x,G-c.y-Math.sin(w.t*4+c.x)*3,c.c,.35);
  for(const o of w.ob){const X=o.x-x;g.lineWidth=3;g.strokeStyle=INK;g.fillStyle='#f58aa5';g.beginPath();g.roundRect(X,G-o.h,o.w,o.h,7);g.fill();g.fillStyle='#4a86e0';g.beginPath();g.roundRect(X,G-o.h*.5,o.w,o.h*.5,[0,0,4,4]);g.fill();g.beginPath();g.roundRect(X,G-o.h,o.w,o.h,7);g.stroke();g.fillStyle='#fff7';g.fillRect(X+6,G-o.h+5,o.w*.45,4)}
  g.fillStyle='#221a5230';g.beginPath();g.ellipse(P,G+5,30*(1+w.y/500),6,0,0,7);g.fill();
  const[m0,mc]=F.map[w.j?'pular':'andar'],fr=w.j?m0+Math.min(mc-1,4+(w.v>0?2:0)):m0+Math.floor(w.t*w.sp/190*1.5*mc)%mc;
  if(!w.safe||(w.safe*10|0)%2)g.drawImage(F.list[fr],P-F.cx/F.d,G+w.y-F.foot/F.d+2,F.w/F.d,F.h/F.d);
  for(const p of w.puff){p.t-=dt;const k=(.4-p.t)*90;g.fillStyle=p.c;g.beginPath();g.arc(p.x+Math.cos(p.a)*k,p.y+Math.sin(p.a)*k,Math.max(0,p.t*10),0,7);g.fill()}w.puff=w.puff.filter(p=>p.t>0);
  crayon(26,38,CR[0],.35);g.fillStyle=INK;g.font='800 26px Grandstander,cursive';g.textAlign='left';g.fillText(w.n,46,46);
  for(let i=0;i<3;i++){const X=cw-28-i*30,Y=34;g.beginPath();g.moveTo(X,Y+10);g.bezierCurveTo(X-20,Y-4,X-10,Y-18,X,Y-6);g.bezierCurveTo(X+10,Y-18,X+20,Y-4,X,Y+10);g.fillStyle=i<w.life?RED:'#fff8';g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke()}}

/* ---------- palco ---------- */
const JL={head:'Cabeça',neck:'Pescoço',hip:'Quadril',sh:'Ombro',el:'Cotovelo',ha:'Mão',hp:'Quadril',kn:'Joelho',ft:'Pé'},jl=k=>JL[k]||JL[k.slice(0,2)];
const fit=(b,m)=>{const w=b[2]-b[0],h=b[3]-b[1],k=Math.min((cw-m*2)/w,(ch-m*2)/h);view={k,x:(cw-w*k)/2-b[0]*k,y:(ch-h*k)/2-b[1]*k}};
const S2=(p)=>[p[0]*view.k+view.x,p[1]*view.k+view.y],I2=(x,y)=>[(x-view.x)/view.k,(y-view.y)/view.k];
const IK={haL:['armL','foreL','shL'],haR:['armR','foreR','shR'],ftL:['legL','shinL','hpL'],ftR:['legR','shinR','hpR']},BI=Object.fromEntries(E.BONES.map((b,i)=>[b[0],i]));
function reach(k,to){const J=S.J;if(k==='head'){const M=E.solve(J,pose),n=E.ap(M[0],...J.neck),b=Math.atan2(J.head[1]-J.neck[1],J.head[0]-J.neck[0]);back.head=E.clamp(E.wrap(Math.atan2(to[1]-n[1],to[0]-n[0])-b-M[0].r),-.9,.9);return}
  const[a,b,s]=IK[k],e=b.startsWith('fore')?'el'+k[2]:'kn'+k[2];back[a]??=pose[a]||0;back[b]??=pose[b]||0;for(let i=0;i<10;i++)for(const[n,j]of[[b,e],[a,s]]){const M=E.solve(J,{...pose,...back}),c=E.ap(M[BI[n]],...J[j]),h=E.ap(M[BI[b]],...J[k]);back[n]=E.clamp(back[n]+E.wrap(Math.atan2(to[1]-c[1],to[0]-c[0])-Math.atan2(h[1]-c[1],h[0]-c[0])),n===b?-2:-2.6,n===b?2:2.6)}}
let t0=performance.now(),lt=t0;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.04,(now-lt)/1000);lt=now;tick(now,dt)}
function tick(now,dt){const d=Math.min(2,devicePixelRatio||1),r=cv.getBoundingClientRect();if(!r.width)return;if(cw!==r.width||ch!==r.height||cv.width!==Math.round(r.width*d)){cw=r.width;ch=r.height;cv.width=Math.round(cw*d);cv.height=Math.round(ch*d);frames=game?frames:null}
  g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,cw,ch);if(tab==='jogar')return play(dt);
  if(tab==='inicio'){for(let i=0;i<5;i++)crayon(cw/2+(i-2)*34,58+Math.abs(i-2)*7-(calm?0:Math.max(0,Math.sin(now/420-i*.7))*7),CR[i],(i-2)*.16);return}
  if(tab==='desenhar'){if(!pad)return;fit([0,0,pad.width,pad.height],0);g.fillStyle='#e9e4d6';g.fillRect(0,0,cw,ch);g.drawImage(pad,view.x,view.y,pad.width*view.k,pad.height*view.k);if(blank&&pid===null){g.fillStyle='#6b658f';g.font='600 20px Grandstander,cursive';g.textAlign='center';g.fillText('Desenhe aqui com o dedo',cw/2,ch/2);g.textAlign='left'}return}
  if(tab==='foto'){if(!src)return;fit([0,0,src.width,src.height],14);g.drawImage(src,view.x,view.y,src.width*view.k,src.height*view.k);const[a,b]=S2(crop),[c,e]=S2([crop[2],crop[3]]);g.fillStyle='#221a5299';g.beginPath();g.rect(view.x,view.y,src.width*view.k,src.height*view.k);g.rect(a,b,c-a,e-b);g.fill('evenodd');g.strokeStyle=RED;g.lineWidth=3;g.strokeRect(a,b,c-a,e-b);for(const p of[[a,b],[c,b],[a,e],[c,e]]){g.beginPath();g.arc(...p,11,0,7);g.fillStyle='#fff';g.fill();g.stroke()}return}
  if(!S)return;const B=S.box,H=B[3]-B[1];fit(tab==='mexer'?[B[0]-H*.1,B[1]-H*.2,B[2]+H*.1,B[3]+H*.03]:B,24);
  if(tab==='mexer'){const A=E.ANIM[anim],t=calm&&anim==='parado'?0:((now-t0)/1000/A.s)%1,tg=A.f(t,S.J,H);const k=Math.min(1,dt*14);for(const n of new Set([...Object.keys(pose),...Object.keys(tg)]))pose[n]=(pose[n]||0)+((tg[n]||0)-(pose[n]||0))*k;
    if(hold)reach(hold.k,hold.to);else for(const n in back){back[n]+=((pose[n]||0)-back[n])*Math.min(1,dt*7);if(Math.abs(back[n]-(pose[n]||0))<.01)delete back[n]}
    const lo=S2([S.J.hip[0],B[3]]),up=1+(pose.y||0)/H;g.fillStyle='#221a521f';g.beginPath();g.ellipse(lo[0],lo[1]+3,Math.max(8,(B[2]-B[0])*view.k*.26*up),7,0,0,7);g.fill();
    g.save();g.translate(view.x,view.y);g.scale(view.k,view.k);E.draw(g,S,opt,E.solve(S.J,{...pose,...back}));g.restore();return}
  g.save();g.translate(view.x,view.y);g.scale(view.k,view.k);if(cmp){const c=cmpC();g.drawImage(c,0,0)}else E.draw(g,S,opt);g.restore();if(tab==='juntas'){g.fillStyle='#fffdf68c';g.fillRect(0,0,cw,ch)}
  if(tab==='juntas'){g.lineCap='round';for(const[w,c]of[[8,'#fff'],[4,INK]])for(const[,a,b]of E.BONES){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...S2(S.J[a]));g.lineTo(...S2(S.J[b]));g.stroke()}
    for(const k of E.JN){const p=S2(S.J[k]),on=hold&&hold.k===k;g.beginPath();g.arc(...p,on?13:8,0,7);g.fillStyle=on?'#ffce2e':RED;g.fill();g.strokeStyle='#fff';g.lineWidth=2.5;g.stroke()}
    if(hold){const p=S2(S.J[hold.k]),t=jl(hold.k);g.font='600 16px Grandstander,cursive';const w=g.measureText(t).width+20,x=E.clamp(p[0]-w/2,4,cw-w-4),y=Math.max(4,p[1]-62);g.fillStyle=INK;g.beginPath();g.roundRect(x,y,w,30,8);g.fill();g.fillStyle='#fff';g.textAlign='left';g.fillText(t,x+10,y+21)}}}
let cc=null,ci=null;const cmpC=()=>{if(ci!==cut){ci=cut;cc=document.createElement('canvas');cc.width=cut.width;cc.height=cut.height;cc.getContext('2d').putImageData(cut,0,0)}return cc};

const at=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const pick=(L,p,R)=>{let b=null,q=R;for(const[k,x]of L){const d=Math.hypot(x[0]-p[0],x[1]-p[1]);if(d<q){q=d;b=k}}return b};
cv.onpointerdown=e=>{const p=at(e);if(tab==='jogar'){jump();return}
  if(tab==='desenhar'){if(!pad||pid!==null)return;const q=I2(...p);if(tool==='fill')return bucket(...q);say('');cv.setPointerCapture(e.pointerId);snap();pid=e.pointerId;blank=false;pts=[q];stroke();return}
  cv.setPointerCapture(e.pointerId);
  if(tab==='foto'&&src){const c=crop,k=pick([[[0,1],S2(c)],[[2,1],S2([c[2],c[1]])],[[0,3],S2([c[0],c[3]])],[[2,3],S2([c[2],c[3]])]],p,48);if(k)hold={k}}
  if(tab==='juntas'&&S){const k=pick(E.JN.map(k=>[k,S2(S.J[k])]),p,34);if(k){const s=S2(S.J[k]);hist.push(cloneJ());hold={k,o:[s[0]-p[0],s[1]-p[1]]}}}
  if(tab==='mexer'&&S){const M=E.solve(S.J,{...pose,...back}),L=Object.entries({haL:3,haR:5,ftL:7,ftR:9,head:1}).map(([k,b])=>[k,S2(E.ap(M[b],...S.J[k]))]);const k=pick(L,p,90);if(k)hold={k,to:I2(...p)}}};
cv.onpointermove=e=>{if(pid!==null){if(e.pointerId===pid)for(const q of(e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e])){pts.push(I2(...at(q)));stroke()}return}if(!hold)return;const p=at(e);if(tab==='foto'){const q=I2(...p),[a,b]=hold.k,m=40;crop[a]=a?E.clamp(q[0],crop[0]+m,src.width):E.clamp(q[0],0,crop[2]-m);crop[b]=b===3?E.clamp(q[1],crop[1]+m,src.height):E.clamp(q[1],0,crop[3]-m)}
  else if(tab==='juntas'){const q=I2(p[0]+hold.o[0],p[1]+hold.o[1]);S.J[hold.k]=[E.clamp(q[0],0,S.w-1),E.clamp(q[1],0,S.h-1)]}else if(tab==='mexer')hold.to=I2(...p)};
cv.onpointerup=cv.onpointercancel=e=>{if(pid!==null){if(e.pointerId===pid){pts.push(pts[pts.length-1]);stroke();pid=null;draft()}return}if(hold&&tab==='juntas'){E.bind(S,S.J);frames=null;keep()}hold=null};

/* ---------- exportar ---------- */
// fora do Claude, baixa pelo próprio navegador
const baixar={save:async({filename,data})=>{const u=URL.createObjectURL(data),l=document.createElement('a');l.href=u;l.download=filename;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)}};
(window.claude?.use?claude.use('downloads'):Promise.resolve(baixar)).then(D=>{if(!D)return;$('exp').hidden=false;const save=async(filename,data)=>{try{await D.save({filename,data});say('')}catch(e){say('O arquivo não foi salvo.')}};
  const COL=8;let sheet=null;const mk=()=>sheet=bake(256);
  $('xp').onclick=()=>{const F=mk(),c=document.createElement('canvas');c.width=F.w*COL;c.height=F.h*Math.ceil(F.list.length/COL);const x=c.getContext('2d');F.list.forEach((f,i)=>x.drawImage(f,i%COL*F.w,Math.floor(i/COL)*F.h));c.toBlob(b=>save('personagem.png',b),'image/png')};
  $('xj').onclick=()=>{const F=mk();save('personagem.json',new Blob([JSON.stringify({imagem:'personagem.png',larguraQuadro:F.w,alturaQuadro:F.h,colunas:COL,pe:[Math.round(F.cx),Math.round(F.foot)],animacoes:Object.fromEntries(Object.entries(F.map).map(([k,[a,n]])=>[k,{inicio:a,quadros:n,fps:Math.round(n/E.ANIM[k].s)}])),juntas:S.J},null,1)],{type:'application/json'}))};
  $('xs').onclick=()=>save('personagem.svg',new Blob([E.svg(S,opt)],{type:'image/svg+xml'}))}).catch(()=>{});

/* ---------- início ---------- */
{let sv=null;try{sv=JSON.parse(localStorage.getItem('dv1'))}catch{}
 const boot=()=>{if(build(sv.J))go('mexer')};
 if(sv&&(sv.img||sv.sample>=0)){$('cont').hidden=false;$('cont').onclick=()=>{if(S)return go('mexer');opt={...opt,...sv.opt};showOpt();
  if(sv.img){const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);sample=-1;raw=!!sv.raw;src=c;crop=[0,0,c.width,c.height];work(()=>{doCut();boot()})};i.onerror=()=>say('Não consegui abrir o último personagem.');i.src=sv.img}
  else{sample=sv.sample%3;setSrc(kid(sample));work(()=>{doCut();boot()})}}}
 showOpt();chips();go('inicio');requestAnimationFrame(frame)}
}
