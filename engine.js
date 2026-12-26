// Motor: foto -> camadas vetoriais -> esqueleto -> deformação. Sem dependências.
const Engine = (() => {
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const JN=['head','neck','hip','shL','elL','haL','shR','elR','haR','hpL','knL','ftL','hpR','knR','ftR'];
// osso: [nome, junta inicial, junta final, pai]
const BONES=[['torso','hip','neck',-1],['head','neck','head',0],['armL','shL','elL',0],['foreL','elL','haL',2],['armR','shR','elR',0],['foreR','elR','haR',4],['legL','hpL','knL',-1],['shinL','knL','ftL',6],['legR','hpR','knR',-1],['shinR','knR','ftR',8]];

function lab(r,g,b){const f=v=>{v/=255;return v>.04045?((v+.055)/1.055)**2.4:v/12.92};r=f(r);g=f(g);b=f(b);
  const h=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;const x=h((.4124*r+.3576*g+.1805*b)/.9505),y=h(.2126*r+.7152*g+.0722*b),z=h((.0193*r+.1192*g+.9505*b)/1.089);
  return [116*y-16,500*(x-y),200*(y-z)]}

// Remove sombra/iluminação: ajusta uma superfície quadrática à cor do papel.
function flatten(d,w,h){
  const out=new Float32Array(w*h*3),pts=[],G=24;
  for(let gy=0;gy<G;gy++)for(let gx=0;gx<G;gx++){let best=-1,bi=0;const L=[];
    for(let y=Math.floor(gy*h/G);y<(gy+1)*h/G;y+=2)for(let x=Math.floor(gx*w/G);x<(gx+1)*w/G;x+=2){const i=(y*w+x)|0;L.push([d[i*4]+d[i*4+1]+d[i*4+2],i])}
    if(!L.length)continue;L.sort((a,b)=>a[0]-b[0]);bi=L[Math.floor(L.length*.8)][1];pts.push([(bi%w)/w-.5,Math.floor(bi/w)/h-.5,d[bi*4],d[bi*4+1],d[bi*4+2]])}
  const lum=pts.map(p=>p[2]+p[3]+p[4]).sort((a,b)=>a-b),ref=lum[Math.floor(lum.length*.75)];
  let use=pts.filter(p=>p[2]+p[3]+p[4]>ref*.72&&Math.max(p[2],p[3],p[4])-Math.min(p[2],p[3],p[4])<75);if(use.length<12)use=pts;
  const fit=ch=>{let set=use,c;for(let it=0;it<4;it++){const A=Array.from({length:6},()=>new Float64Array(7));
      for(const p of set){const v=[1,p[0],p[1],p[0]*p[0],p[0]*p[1],p[1]*p[1]];for(let i=0;i<6;i++){for(let j=0;j<6;j++)A[i][j]+=v[i]*v[j];A[i][6]+=v[i]*p[ch]}}
      for(let i=0;i<6;i++)A[i][i]+=i?set.length*.002:1e-6;
      for(let i=0;i<6;i++){let m=i;for(let r=i;r<6;r++)if(Math.abs(A[r][i])>Math.abs(A[m][i]))m=r;[A[i],A[m]]=[A[m],A[i]];for(let r=0;r<6;r++)if(r!==i){const f=A[r][i]/A[i][i];for(let k=i;k<7;k++)A[r][k]-=f*A[i][k]}}
      c=A.map((r,i)=>r[6]/r[i]);const ev=p=>c[0]+c[1]*p[0]+c[2]*p[1]+c[3]*p[0]*p[0]+c[4]*p[0]*p[1]+c[5]*p[1]*p[1];
      const n=use.filter(p=>p[ch]-ev(p)>-10);if(n.length<12)break;set=n}return c};
  const C=[fit(2),fit(3),fit(4)];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/w-.5,v=y/h-.5,i=y*w+x;for(let c=0;c<3;c++){const k=C[c],b=Math.max(40,k[0]+k[1]*u+k[2]*v+k[3]*u*u+k[4]*u*v+k[5]*v*v);out[i*3+c]=Math.min(255,d[i*4+c]/b*255)}}
  return out}

function bilateral(src,w,h,it){let a=src;const R=2,s2=2*34*34,sp=[];for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++)sp.push([x,y,Math.exp(-(x*x+y*y)/6)]);
  const lut=new Float32Array(2048);for(let i=0;i<2048;i++)lut[i]=Math.exp(-(i*96)/s2);
  while(it--){const o=new Float32Array(a.length);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*3,r=a[i],g=a[i+1],b=a[i+2];let sr=0,sg=0,sb=0,sw=0;
    for(const q of sp){const X=x+q[0],Y=y+q[1];if(X<0||Y<0||X>=w||Y>=h)continue;const j=(Y*w+X)*3,dr=a[j]-r,dg=a[j+1]-g,db=a[j+2]-b,k=q[2]*lut[Math.min(2047,(dr*dr+dg*dg+db*db)/96|0)];sr+=a[j]*k;sg+=a[j+1]*k;sb+=a[j+2]*k;sw+=k}
    o[i]=sr/sw;o[i+1]=sg/sw;o[i+2]=sb/sw}a=o}return a}

// distância (chanfro 3-4) até o pixel fora da máscara
function dt(m,w,h){const d=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!m[i])continue;let v=1e6;if(!x||!y||x===w-1)v=3;else v=Math.min(d[i-1]+3,d[i-w]+3,d[i-w-1]+4,d[i-w+1]+4);d[i]=v}
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;if(!m[i])continue;let v=d[i];if(x===w-1||y===h-1||!x)v=Math.min(v,3);else v=Math.min(v,d[i+1]+3,d[i+w]+3,d[i+w+1]+4,d[i+w-1]+4);d[i]=v}
  for(let i=0;i<d.length;i++)d[i]/=3;return d}
const inv=m=>m.map(v=>v?0:1);
// dilatação com folga em volta, para a borda da imagem não contar como traço
function dilate(m,w,h,r){if(r<=0)return m.slice();const p=Math.ceil(r)+2,W=w+p*2,H=h+p*2,q=new Uint8Array(W*H).fill(1);for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(m[y*w+x])q[(y+p)*W+x+p]=0;
  const d=dt(q,W,H),o=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)o[y*w+x]=m[y*w+x]||d[(y+p)*W+x+p]<=r?1:0;return o}
function comps(lbl,w,h,same){const id=new Int32Array(w*h).fill(-1),list=[],st=new Int32Array(w*h);
  for(let s=0;s<w*h;s++){if(id[s]>=0||lbl[s]===same)continue;const c=list.length,L=lbl[s];let n=0,k=0;st[n++]=s;id[s]=c;
    while(k<n){const i=st[k++],x=i%w;for(const j of [x?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<w*h&&id[j]<0&&lbl[j]===L){id[j]=c;st[n++]=j}}
    list.push({l:L,n,px:st.slice(0,n)})}return{id,list}}

function trace(f,w,h,lv){const nx=new Map(),V=(x,y)=>x<0||y<0||x>=w||y>=h?0:f[y*w+x],W=w+2;
  const T={1:'LB',2:'BR',4:'RT',8:'TL',3:'LR',6:'BT',12:'RL',9:'TB',14:'BL',13:'RB',11:'TR',7:'LT',5:'LBRT',10:'TLBR'};
  for(let y=-1;y<h;y++)for(let x=-1;x<w;x++){const k=(V(x,y)>lv?8:0)|(V(x+1,y)>lv?4:0)|(V(x+1,y+1)>lv?2:0)|(V(x,y+1)>lv?1:0),t=T[k];if(!t)continue;
    const o=((y+1)*W+x+1)*2,e={T:o,L:o+1,B:o+W*2,R:o+3};for(let q=0;q<t.length;q+=2)nx.set(e[t[q]],e[t[q+1]])}
  const pt=e=>{const v=e&1,p=e>>1,x=p%W-1,y=Math.floor(p/W)-1,a=V(x,y),b=v?V(x,y+1):V(x+1,y),t=(lv-a)/(b-a);return v?[x,y+t]:[x+t,y]};
  const loops=[];while(nx.size){let e=nx.keys().next().value;const L=[];while(nx.has(e)){L.push(pt(e));const n=nx.get(e);nx.delete(e);e=n}if(L.length>5)loops.push(L)}return loops}
function tidy(L){let P=L;for(let k=0;k<3;k++)P=P.map((p,i)=>{const a=P[(i-1+P.length)%P.length],b=P[(i+1)%P.length];return[p[0]*.5+(a[0]+b[0])*.25,p[1]*.5+(a[1]+b[1])*.25]});
  let len=0,A=0;const n=P.length;for(let i=0;i<n;i++){const q=P[(i+1)%n];len+=Math.hypot(q[0]-P[i][0],q[1]-P[i][1]);A+=P[i][0]*q[1]-q[0]*P[i][1]}
  if(Math.abs(A)<8)return null;const m=Math.max(8,Math.round(len/clamp(len/14,1,3.2))),st=len/m,o=new Float32Array(m*2);let i=0,acc=0,k=0;
  while(k<m&&i<n){const a=P[i],b=P[(i+1)%n],s=Math.hypot(b[0]-a[0],b[1]-a[1])||1e-6;while(k<m&&k*st<=acc+s){const t=(k*st-acc)/s;o[k*2]=a[0]+(b[0]-a[0])*t;o[k*2+1]=a[1]+(b[1]-a[1])*t;k++}acc+=s;i++}
  return o.slice(0,k*2)}
function shape(m,w,h,lv){let f=Float32Array.from(m);for(let k=0;k<2;k++){const g=new Float32Array(f.length);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,l=x?f[i-1]:0,r=x<w-1?f[i+1]:0,u=y?f[i-w]:0,d=y<h-1?f[i+w]:0;g[i]=f[i]*.4+(l+r+u+d)*.15}f=g}
  return trace(f,w,h,lv).map(tidy).filter(Boolean).map(p=>({p}))}

function segment(img,o){ // img: ImageData
  const w=img.width,h=img.height,N=w*h,fl=o.raw?Float32Array.from({length:N*3},(_,i)=>img.data[(i/3|0)*4+i%3]):flatten(img.data,w,h),c=bilateral(fl,w,h,3);
  const th=o.sens,ink=new Uint8Array(N);
  for(let i=0;i<N;i++)ink[i]=255-Math.min(c[i*3],c[i*3+1],c[i*3+2])>th?1:0;
  {const q=comps(ink,w,h,0);for(const k of q.list)if(k.n<10)for(const i of k.px)ink[i]=0}
  const g0=Math.min(3,o.gap),dil=dilate(ink,w,h,g0),free=inv(dil),fc=comps(free,w,h,0),out=new Uint8Array(N),edge=new Set();
  for(let x=0;x<w;x++){edge.add(fc.id[x]);edge.add(fc.id[N-w+x])}for(let y=0;y<h;y++){edge.add(fc.id[y*w]);edge.add(fc.id[y*w+w-1])}edge.delete(-1);
  for(const e of edge)for(const i of fc.list[e].px)out[i]=1;
  const bg=dilate(out,w,h,g0);let sil=Uint8Array.from(bg,(v,i)=>v&&!ink[i]?0:1);
  // contorno aberto: procura miolos que só se isolam quando o traço engrossa, e preenche só eles
  {let nI=0,nS=0,fatInk=0;for(const v of dt(ink,w,h))if(v>7)fatInk++;for(let i=0;i<N;i++){nI+=ink[i];nS+=sil[i]}const mx=o.gap>3?o.gap*7:nS<nI*1.45&&fatInk<nI*.06?28:0;let got=0;for(let r=7;r<=mx&&got<N*.01;r+=7){const f=dilate(ink,w,h,r),q=comps(inv(f),w,h,0),ed=new Set();for(let x=0;x<w;x++){ed.add(q.id[x]);ed.add(q.id[N-w+x])}for(let y=0;y<h;y++){ed.add(q.id[y*w]);ed.add(q.id[y*w+w-1])}
    q.list.forEach((k,c)=>{if(ed.has(c)||k.n<60||sil[k.px[0]])return;const a=new Uint8Array(N);for(const i of k.px)a[i]=1;const b=dilate(a,w,h,r+1);
      // não atravessa o traço: cresce a partir do miolo até encostar nele
      const st=k.px.slice(),seen=a;let S=Array.from(st);while(S.length){const i=S.pop();sil[i]=1;if(ink[i])continue;for(const j of[i-1,i+1,i-w,i+w])if(j>=0&&j<N&&!seen[j]&&b[j]){seen[j]=1;S.push(j)}}got+=k.n})}
    if(got){const q=comps(inv(sil),w,h,0),ed=new Set();for(let x=0;x<w;x++){ed.add(q.id[x]);ed.add(q.id[N-w+x])}for(let y=0;y<h;y++){ed.add(q.id[y*w]);ed.add(q.id[y*w+w-1])}q.list.forEach((k,c)=>{if(!ed.has(c))for(const i of k.px)sil[i]=1})}}
  const fat=comps(dilate(sil,w,h,4),w,h,0);let B=null;for(const k of fat.list){k.a=0;for(const i of k.px)k.a+=sil[i];if(!B||k.a>B.a)B=k}
  if(!B||B.a<N*.004)return null;const bid=fat.list.indexOf(B);for(let i=0;i<N;i++)if(fat.id[i]!==bid)sil[i]=0;
  // paleta
  const S=[],L=new Float32Array(N*3);for(let i=0;i<N;i++)if(sil[i]){const v=lab(c[i*3],c[i*3+1],c[i*3+2]);L.set(v,i*3)}
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(!sil[i])continue;let hi=-1,lo=1e3;for(const j of[i-1,i+1,i-w,i+w]){if(!sil[j])continue;hi=Math.max(hi,L[j*3]);lo=Math.min(lo,L[j*3])}
    if(hi-lo<9||(L[i*3]<=lo+1&&hi-L[i*3]>4))S.push([L[i*3],L[i*3+1],L[i*3+2]])}
  const st=Math.max(1,Math.floor(S.length/5000)),Q=S.filter((_,i)=>i%st===0),D=(a,b)=>((a[0]-b[0])*.8)**2+(a[1]-b[1])**2+(a[2]-b[2])**2;
  let C=[[100,0,0]];const near=p=>{let b=0,d=1e9;C.forEach((k,i)=>{const e=D(p,k);if(e<d){d=e;b=i}});return[b,d]};
  while(C.length<o.cols){const e=Q.map(p=>[near(p)[1],p]).sort((a,b)=>a[0]-b[0]);const q=e[Math.floor(e.length*.996)];if(!q||q[0]<210)break;C.push(q[1].slice())}
  for(let it=0;it<9;it++){const s=C.map(()=>[0,0,0,0]);for(const p of Q){const k=s[near(p)[0]];k[0]+=p[0];k[1]+=p[1];k[2]+=p[2];k[3]++}C=C.map((k,i)=>i&&s[i][3]?s[i].slice(0,3).map(v=>v/s[i][3]):k)}
  for(let i=1;i<C.length;i++)for(let j=0;j<i;j++)if(D(C[i],C[j])<150){C.splice(i,1);i--;break}
  let lb=new Int16Array(N).fill(-1);for(let i=0;i<N;i++)if(sil[i])lb[i]=near([L[i*3],L[i*3+1],L[i*3+2]])[0];
  for(let k=0;k<2;k++){const n=lb.slice();for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(lb[i]<0)continue;const ct={};let b=lb[i],m=0;for(let Y=-1;Y<2;Y++)for(let X=-1;X<2;X++){const l=lb[i+Y*w+X];if(l<0)continue;ct[l]=(ct[l]||0)+1;if(ct[l]>m){m=ct[l];b=l}}if((ct[lb[i]]||0)<4)n[i]=b}lb=n}
  const chroma=C.map(k=>Math.hypot(k[1],k[2]));
  for(let k=0;k<2;k++){const q=comps(lb,w,h,-1);for(const r of q.list.sort((a,b)=>a.n-b.n)){if(r.n>260)break;const ct={};let t=0;for(const i of r.px)for(const j of[i-1,i+1,i-w,i+w])if(j>=0&&j<N&&lb[j]>=0&&lb[j]!==r.l){ct[lb[j]]=(ct[lb[j]]||0)+1;t++}
      const b=Object.entries(ct).sort((a,b)=>b[1]-a[1])[0];if(b&&(r.n<16||(r.l===0&&b[1]/t>.85&&chroma[b[0]]>22)))for(const i of r.px)lb[i]=+b[0]}}
  // cor média real de cada camada
  const acc=C.map(()=>[0,0,0,0]);for(let i=0;i<N;i++)if(lb[i]>=0){const e=L[i*3],k=C[lb[i]];if(D([e,L[i*3+1],L[i*3+2]],k)<260){const a=acc[lb[i]];a[0]+=c[i*3];a[1]+=c[i*3+1];a[2]+=c[i*3+2];a[3]++}}
  const layers=[];C.forEach((k,l)=>{const m=Uint8Array.from(lb,v=>v===l?1:0),d=dt(m,w,h);let s=0,n=0;for(let i=0;i<N;i++)if(m[i]){s+=d[i];n++}if(n<14)return;const a=acc[l],q=a[3]||1;layers.push({l,m,th:l?s/n:99,rgb:l?[a[0]/q,a[1]/q,a[2]/q]:[255,254,250]})});
  layers.sort((a,b)=>b.th-a.th);const ord={};layers.forEach((k,i)=>ord[k.l]=i);
  layers.forEach((k,i)=>{let m=k.m;for(let r=0;r<3;r++){const n=m.slice();for(let j=w;j<N-w;j++)if(!m[j]&&lb[j]>=0&&ord[lb[j]]>i&&(m[j-1]||m[j+1]||m[j-w]||m[j+w]))n[j]=1;m=n}k.paths=shape(m,w,h,k.th<3?.42:.5);delete k.m});
  return{w,h,mask:sil,layers,sil:shape(sil,w,h,.46)}}

function geo(m,w,h,src){const d=new Int32Array(w*h).fill(1e8),B=Array.from({length:8},()=>[]);let left=0;for(const s of src)if(d[s]){d[s]=0;B[0].push(s);left++}
  const nb=[[-1,0,5],[1,0,5],[0,-1,5],[0,1,5],[-1,-1,7],[1,-1,7],[-1,1,7],[1,1,7]];
  for(let c=0;left>0;c++){const q=B[c%8];for(let k=0;k<q.length;k++){const i=q[k];left--;if(d[i]!==c)continue;const x=i%w,y=(i/w)|0;for(const[a,b,s]of nb){const X=x+a,Y=y+b;if(X<0||Y<0||X>=w||Y>=h)continue;const j=Y*w+X;if(m[j]&&c+s<d[j]){d[j]=c+s;B[(c+s)%8].push(j);left++}}}B[c%8]=[]}
  return d}
function walk(d,w,h,i){const P=[i];while(d[i]>0&&P.length<4000){let b=i;for(const j of[i-1,i+1,i-w,i+w,i-w-1,i-w+1,i+w-1,i+w+1])if(j>=0&&j<w*h&&d[j]<d[b])b=j;if(b===i)break;i=b;P.push(i)}return P.map(i=>[i%w,(i/w)|0])}

function autoRig(S){const{w,h,mask:m}=S,D=dt(m,w,h);let x0=w,x1=0,y0=h,y1=0;for(let i=0;i<w*h;i++)if(m[i]){const x=i%w,y=(i/w)|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const H=y1-y0,big=(a,b)=>{let k=-1,v=0;for(let y=Math.max(0,a|0);y<Math.min(h,b);y++)for(let x=x0;x<=x1;x++){const i=y*w+x;if(D[i]>v){v=D[i];k=i}}return{x:k<0?(x0+x1)/2:k%w,y:k<0?(a+b)/2:(k/w)|0,r:v}};
  const hd=big(y0,y0+H*.42);const runs=y=>{const R=[];let s=-1;for(let x=x0;x<=x1+1;x++){const v=x<w&&m[y*w+x];if(v&&s<0)s=x;if(!v&&s>=0){if(x-s>1)R.push([s,x-1]);s=-1}}return R};
  // pescoço
  let nk={y:hd.y+hd.r*.95,n:1e9};for(let y=(hd.y+hd.r*.7)|0;y<=Math.min(y0+H*.55,hd.y+hd.r*1.9);y++){const r=runs(y).find(r=>r[0]<=hd.x+3&&r[1]>=hd.x-3)||runs(y).sort((a,b)=>Math.abs(a[0]+a[1]-2*hd.x)-Math.abs(b[0]+b[1]-2*hd.x))[0];if(r&&r[1]-r[0]<nk.n-1.5){nk.n=r[1]-r[0];nk.y=y;nk.x=(r[0]+r[1])/2}}
  const yb=Math.round(hd.y+hd.r+H*.08),tad=!runs(yb).some(r=>r[0]<=hd.x+hd.r*.15&&r[1]>=hd.x-hd.r*.15),wide=tad||nk.n>hd.r*1.4; // tad: cabeça com pernas, sem tronco
  if(wide){nk.y=Math.round(hd.y+hd.r*.6);nk.x=hd.x} // corpo sem pescoço
  nk.x=nk.x??hd.x;
  // pés: pontos baixos dos dois lados; virilha: linha onde as pernas se juntam
  let to=big(nk.y+3,y0+H*.82);if(tad)to={x:hd.x,y:Math.round(hd.y+hd.r*.72),r:hd.r*.5};else if(to.r<4)to={x:hd.x,y:Math.min(y1-H*.25,hd.y+hd.r+H*.15),r:Math.max(4,D[(y0+H*.55|0)*w+hd.x|0]||4)};
  let cr=0;for(let y=y1-2;y>to.y;y--){const c=runs(y).filter(r=>r[1]>to.x-H*.35&&r[0]<to.x+H*.35);if(c.length>=2)cr=y;else if(cr)break}
  if(!cr)cr=y1-H*.22;cr=Math.max(cr,to.y+2);
  const foot=s=>{let b=null;for(let y=y1;y>cr;y--)for(let x=x0;x<=x1;x++)if(m[y*w+x]&&(x-to.x)*s>0){const v=y-Math.abs(x-to.x)*.15;if(!b||v>b.v)b={x,y,v}}if(b){const r=runs(Math.max(cr|0,b.y-4)).sort((p,q)=>Math.abs(p[0]+p[1]-2*b.x)-Math.abs(q[0]+q[1]-2*b.x))[0];if(r)b.x=Math.round((r[0]+r[1])/2);while(b.y>cr&&!m[b.y*w+b.x])b.y--}return b||{x:to.x+s*to.r*.5,y:y1-2}};
  const fL=foot(-1),fR=foot(1);
const mid=[to.x,to.y];
  let cent=(to.y|0)*w+(to.x|0);if(!m[cent]){let b=1e9;for(let i=0;i<w*h;i++)if(m[i]){const q=(i%w-to.x)**2+(((i/w)|0)-to.y)**2;if(q<b){b=q;cent=i}}}
  const J={head:[hd.x,Math.max(y0+2,hd.y-hd.r*.75)],neck:[nk.x,nk.y],hip:[to.x,Math.min(cr-1,to.y+to.r*1.1)]};
  const mm=m.slice();if(!wide)for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if((x-hd.x)**2+(y-hd.y)**2<(hd.r*1.02+2)**2&&y<nk.y)mm[y*w+x]=0;for(let y=cr|0;y<h;y++)for(let x=0;x<w;x++)if(Math.abs(x-to.x)<Math.max(to.r,Math.abs((x<to.x?fL:fR).x-to.x))+8)mm[y*w+x]=0;
  const nr=runs(nk.y).find(r=>r[0]<=nk.x+2&&r[1]>=nk.x-2);if(nr&&nr[1]-nr[0]<hd.r*1.3)for(let y=nk.y-2;y<=nk.y+1;y++)for(let x=nr[0]-6;x<=nr[1]+6;x++)if(x>=0&&x<w&&y>=0)mm[y*w+x]=0;
  mm[cent]=1;const climb=p=>{let i=p[1]*w+p[0];for(let k=0;k<25;k++){let b=i;for(const j of[i-1,i+1,i-w,i+w])if(D[j]>D[b])b=j;if(b===i)break;i=b}return[i%w,(i/w)|0]};
  const g=geo(mm,w,h,[cent]),gl=geo(m,w,h,[cent]);
  for(const[s,k]of[[-1,'L'],[1,'R']]){let b=-1,v=0;for(let i=0;i<w*h;i++)if(mm[i]&&g[i]<1e8&&(!wide||Math.abs(i%w-hd.x)>hd.r*1.12)&&(i%w-to.x)*s>to.r*.8){const q=g[i]+Math.abs(i%w-to.x)*3;if(q>v){v=q;b=i}}
    const sy=nk.y+(to.y-nk.y)*.35;let sh,el,ha;
    if(b>=0&&g[b]/5>to.r*1.5){const P=walk(g,w,h,b);let e=P.findIndex(p=>Math.abs(p[0]-to.x)<=to.r*.55+1||(D[p[1]*w+p[0]]>Math.max(tad?4:to.r*.45,D[P[Math.floor(P.length*.3)][1]*w+P[Math.floor(P.length*.3)][0]]*1.6)&&(tad||Math.abs(p[0]-to.x)<to.r*1.4)));if(e<4)e=Math.floor(P.length*.7);ha=P[Math.min(2,P.length-1)];sh=P[e];el=climb(P[Math.floor(e/2)])}
    else{sh=[to.x+s*to.r*.7,sy];ha=[to.x+s*to.r*.95,Math.min(cr,to.y+to.r*.6)];el=[(sh[0]+ha[0])/2,(sh[1]+ha[1])/2]}
    J['sh'+k]=sh;J['el'+k]=el;J['ha'+k]=ha;
    const f=s<0?fL:fR,P=walk(gl,w,h,f.y*w+f.x);let e=P.findIndex(p=>p[1]<=cr);if(e<2)e=Math.floor(P.length*.6);const c=P[Math.max(0,Math.min(P.length-1,e))]||[f.x,cr];J['ft'+k]=[f.x,f.y-1];{const r=runs(Math.min(h-1,(cr+3)|0)).filter(r=>r[1]-r[0]<H*.3).sort((p,q)=>Math.abs(p[0]+p[1]-2*c[0])-Math.abs(q[0]+q[1]-2*c[0]))[0],ok=r&&Math.abs((r[0]+r[1])/2-c[0])<H*.08;J['hp'+k]=[ok?(r[0]+r[1])/2:c[0],c[1]]}J['kn'+k]=P.length>4?climb(P[Math.floor(e*.5)]):[f.x,(cr+f.y)/2]}
  for(const k of JN)J[k]=J[k].map(Number);S.box=[x0,y0,x1,y1];return J}

function bind(S,J){const W=S.w>>1,H=S.h>>1,m=new Uint8Array(W*H);for(let y=0;y<H*2;y++)for(let x=0;x<W*2;x++)if(S.mask[y*S.w+x])m[(y>>1)*W+(x>>1)]=1;const D=dt(m,W,H),ds=[],R=[];
  const near=(x,y,r)=>{x=clamp(x|0,0,W-1);y=clamp(y|0,0,H-1);if(m[y*W+x])return y*W+x;let b=-1,q=1e9;for(let Y=-r;Y<=r;Y++)for(let X=-r;X<=r;X++){const a=x+X,c=y+Y;if(a>=0&&c>=0&&a<W&&c<H&&m[c*W+a]&&X*X+Y*Y<q){q=X*X+Y*Y;b=c*W+a}}return b};
  // o osso segue o caminho por dentro do membro; assim dobras já desenhadas não rasgam
  for(const[n,a,b]of BONES){const A=J[a],B=J[b],core=n==='torso'||n==='head',ia=near(A[0]/2,A[1]/2,40),ib=near(B[0]/2,B[1]/2,40);let src=[];
    if(ia>=0&&ib>=0){const d=geo(m,W,H,[ib]);if(d[ia]<1e8)src=walk(d,W,H,ia).map(p=>p[1]*W+p[0]);else src=[ia,ib]}else src=[Math.max(ia,ib,near(W/2,H/2,300))];
    const r=src.slice(core?0:Math.floor(src.length*.45)).map(i=>D[i]).sort((a,b)=>a-b),q=Math.max(1.8,r[Math.floor(r.length*(core?.85:.5))]||1.8);R.push(q);
    if(!core){const f=src.filter(i=>D[i]<=q*1.5+1);if(f.length)src=f}ds.push(geo(m,W,H,src))}
  const px=[];for(let i=0;i<W*H;i++)if(m[i])px.push(i);const nB=BONES.length,lr=R.slice(2).sort((a,b)=>a-b)[4]*1.2;let F=ds.map(()=>new Float32Array(W*H));
  for(const i of px){let t=0;for(let b=0;b<nB;b++){const d=ds[b][i]>=1e8?300:ds[b][i]/5,q=Math.min(1,d/R[b])+Math.max(0,d-R[b])/Math.min(R[b],lr);t+=F[b][i]=1/(q**4+.02)}for(let b=0;b<nB;b++)F[b][i]/=t}
  F=F.map(f=>{for(let k=0;k<16;k++){const o=new Float32Array(W*H);for(const i of px){const x=i%W;let s=f[i]*2,n=2;if(x&&m[i-1]){s+=f[i-1];n++}if(x<W-1&&m[i+1]){s+=f[i+1];n++}if(m[i-W]){s+=f[i-W];n++}if(m[i+W]){s+=f[i+W];n++}o[i]=s/n}f=o}return f});
  const smp=(b,x,y,i)=>{const X=clamp(Math.floor(x),0,W-2),Y=clamp(Math.floor(y),0,H-2),u=clamp(x-X,0,1),v=clamp(y-Y,0,1),j=Y*W+X;let s=0,t=0;for(const[k,q]of[[j,(1-u)*(1-v)],[j+1,u*(1-v)],[j+W,(1-u)*v],[j+W+1,u*v]])if(m[k]){s+=F[b][k]*q;t+=q}return t>.05?s/t:i<0?(b?0:1):F[b][i]};
  const wt=(x,y)=>{x=x/2-.25;y=y/2-.25;const i=near(x,y,8),q=[];for(let b=0;b<nB;b++)q.push([smp(b,x,y,i),b]);q.sort((a,b)=>b[0]-a[0]);const s=q[0][0]+q[1][0]+q[2][0]||1;return[q[0],q[1],q[2]].map(k=>[k[0]/s,k[1]])};
  for(const L of[...S.layers.map(l=>l.paths),S.sil])for(const p of L){const n=p.p.length/2;p.b=new Uint8Array(n*3);p.k=new Float32Array(n*3);p.o=new Float32Array(n*2);for(let i=0;i<n;i++)wt(p.p[i*2],p.p[i*2+1]).forEach((q,j)=>{p.k[i*3+j]=q[0];p.b[i*3+j]=q[1]})}
  S.J=J}

// pose: {torso,head,armL,...: ângulo, x, y}
function solve(J,pose){const M=[];BONES.forEach(([n,a,,p],i)=>{const P=p<0?{r:pose.rot||0,px:J.hip[0],py:J.hip[1],qx:J.hip[0]+(pose.x||0),qy:J.hip[1]+(pose.y||0),c:Math.cos(pose.rot||0),s:Math.sin(pose.rot||0)}:M[p];const[x,y]=J[a],q=ap(P,x,y),r=P.r+(pose[n]||0);M[i]={r,px:x,py:y,qx:q[0],qy:q[1],c:Math.cos(r),s:Math.sin(r)}});return M}
const ap=(m,x,y)=>[m.qx+m.c*(x-m.px)-m.s*(y-m.py),m.qy+m.s*(x-m.px)+m.c*(y-m.py)];
function skin(L,M){for(const p of L){const n=p.p.length/2,P=p.p,o=p.o;for(let i=0;i<n;i++){const x=P[i*2],y=P[i*2+1];let X=0,Y=0;for(let j=i*3;j<i*3+3;j++){const m=M[p.b[j]],k=p.k[j],u=x-m.px,v=y-m.py;X+=k*(m.qx+m.c*u-m.s*v);Y+=k*(m.qy+m.s*u+m.c*v)}o[i*2]=X;o[i*2+1]=Y}}}
function put(g,L,key){for(const p of L){const o=p[key],n=o.length;let x=(o[n-2]+o[0])/2,y=(o[n-1]+o[1])/2;g.moveTo(x,y);for(let i=0;i<n;i+=2){const a=(i+2)%n;g.quadraticCurveTo(o[i],o[i+1],(o[i]+o[a])/2,(o[i+1]+o[a+1])/2)}g.closePath()}}

function tint(rgb,v){let[r,g,b]=rgb;const l=.3*r+.59*g+.11*b,c=Math.max(r,g,b)-Math.min(r,g,b);if(c>18){const k=1+v*.9;r=l+(r-l)*k;g=l+(g-l)*k;b=l+(b-l)*k}else if(l<120){const k=1-v*.6;r*=k;g*=k;b*=k}
  return'#'+[r,g,b].map(q=>Math.round(clamp(q,0,255)).toString(16).padStart(2,'0')).join('')}
function draw(g,S,o,M,halo){const key=M?'o':'p';if(M){skin(S.sil,M);for(const l of S.layers)skin(l.paths,M)}
  g.lineJoin='round';if(halo){g.beginPath();put(g,S.sil,key);g.strokeStyle='#fff';g.lineWidth=halo;g.stroke()}
  const thin=S.layers.findIndex((l,i)=>i&&l.th<4.5),last=thin<0?S.layers.length:thin,sh=()=>{if(!o.shade)return;const k=Math.max(3,(S.box[3]-S.box[1])*.012),B=[-S.w,-S.h,S.w*3,S.h*3];g.save();g.beginPath();put(g,S.sil,key);g.clip();
      for(const[d,c]of[[-1,`rgba(40,20,90,${o.shade*.34})`],[1,`rgba(255,255,255,${o.shade*.5})`]]){g.save();g.translate(d*k,d*k*1.1);g.beginPath();g.rect(...B);put(g,S.sil,key);g.fillStyle=c;g.fill('evenodd');g.restore()}g.restore()};
  S.layers.forEach((l,i)=>{if(i===last)sh();const c=tint(l.rgb,o.vivid);g.beginPath();put(g,l.paths,key);g.fillStyle=c;g.fill();const lw=l.th<4.5&&l.l?o.line:.5;if(lw){g.strokeStyle=c;g.lineWidth=lw;g.stroke()}});if(last===S.layers.length)sh()}

function svg(S,o){const f=v=>+v.toFixed(1),d=L=>L.map(({p})=>{const n=p.length;let s=`M${f((p[n-2]+p[0])/2)} ${f((p[n-1]+p[1])/2)}`;for(let i=0;i<n;i+=2){const a=(i+2)%n;s+=`Q${f(p[i])} ${f(p[i+1])} ${f((p[i]+p[a])/2)} ${f((p[i+1]+p[a+1])/2)}`}return s+'Z'}).join('');
  const b=S.box;return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b[0]-8} ${b[1]-8} ${b[2]-b[0]+16} ${b[3]-b[1]+16}">`+S.layers.map((l,i)=>{const c=tint(l.rgb,o.vivid);return`<path id="camada-${i+1}" fill="${c}" stroke="${c}" stroke-width="${l.th<4.5&&l.l?o.line:.5}" stroke-linejoin="round" d="${d(l.paths)}"/>`}).join('')+'</svg>'}

const TAU=Math.PI*2,wrap=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI;
const ang=(J,a,b)=>Math.atan2(J[b][1]-J[a][1],J[b][0]-J[a][0]);
// t em ciclos (0..1)
const ANIM={
 parado:{s:2.6,f:(t)=>{const a=Math.sin(t*TAU);return{torso:a*.02,head:a*.05,armL:a*.07,armR:-a*.07,y:a*1.2}}},
 acenar:{s:1.1,f:(t,J)=>{const a=Math.sin(t*TAU),tg=clamp(wrap(-.35-ang(J,'shR','elR')),-1.7,1.7);return{torso:-.03+a*.02,head:.09+a*.06,armR:tg+a*.12,foreR:clamp(wrap(-1.0-ang(J,'elR','haR')-tg),-1.1,1.1)+a*.4,armL:a*.06}}},
 andar:{s:.95,f:(t,J,k)=>{const a=Math.sin(t*TAU),b=Math.cos(t*TAU);return{torso:.05+a*.03,head:-.03-a*.05,armL:-a*.5,armR:-a*.5,foreL:-.15*a,foreR:-.15*a,legL:a*.42+.05,legR:-a*.42-.05,shinL:Math.max(0,b)*.6,shinR:Math.max(0,-b)*.6,y:-Math.abs(b)*k*.025}}},
 pular:{s:1.15,f:(t,J,k)=>{const u=t<.25?0:(t-.25)/.75,up=Math.sin(u*Math.PI),c=t<.25?Math.sin(t*4*Math.PI):0;return{y:-up*k*.2+c*k*.025,armL:up*.8-c*.2,armR:-up*.8+c*.2,legL:up*.3+c*.15,legR:-up*.3-c*.15,shinL:-up*.35-c*.3,shinR:up*.35+c*.3,head:c*.06}}},
 dancar:{s:1.5,f:(t,J,k)=>{const a=Math.sin(t*TAU),b=Math.sin(t*TAU*2);return{x:a*k*.03,y:-Math.abs(b)*k*.02,torso:a*.12,head:-a*.2,armL:.35+b*.45,armR:-.35+b*.45,foreL:b*.4,foreR:b*.4,legL:-a*.16+.06,legR:-a*.16-.06,shinL:Math.max(0,a)*.35,shinR:-Math.max(0,-a)*.35}}}
};
return{segment,autoRig,bind,solve,ap,draw,svg,ANIM,BONES,JN,clamp,wrap}})();
