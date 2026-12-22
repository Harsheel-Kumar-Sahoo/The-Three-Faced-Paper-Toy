const C={Green:'#C1D037',Yellow:'#F5DF4D',Blue:'#5BC0DB',Purple:'#B58ACF',Pink:'#F09AB7'};
const GYB=['Green','Yellow','Blue'], el=(h,p)=>{const d=document.createElement('div');d.innerHTML=h;p&&p.append(d);return d};
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
let uid=0;
const pt=(i,r=90)=>[100+r*Math.cos((i*60-120)*Math.PI/180),100+r*Math.sin((i*60-120)*Math.PI/180)];
const ICON={Sun:'<circle r="11"/><path d="M0-22v6M0 16v6M-22 0h6M16 0h6M-15-15l4 4M11 11l4 4M15-15l-4 4M-11 11l-4 4"/>',Flower:'<circle cy="-11" r="8"/><circle cx="11" r="8"/><circle cy="11" r="8"/><circle cx="-11" r="8"/><circle r="5"/>',Fish:'<path d="M-16 0Q0-18 14 0Q0 18-16 0M14 0l10-10v20z"/>',Moon:'<path d="M6-20a21 21 0 1 0 14 30A17 17 0 0 1 6-20z"/>',Leaf:'<path d="M-18 18Q-20-20 20-20Q20 20-18 18L8-8"/>'};
const icon=(n,x=100,y=100)=>ICON[n]?`<g transform="translate(${x} ${y})" fill="#fff" stroke="#1F3F52" stroke-width="3">${ICON[n]}</g>`:'';
function hex(colour,ic,extra='',img){let s='';for(let i=0;i<6;i++)s+=`<polygon points="100,100 ${pt(i)} ${pt(i+1)}" fill="${img?'none':colour}" stroke="#1F3F52" stroke-width="3"/>`;const id='h'+(++uid);return `<svg viewBox="0 0 200 200">${img?`<clipPath id="${id}"><polygon points="${[0,1,2,3,4,5].map(i=>pt(i)).join(' ')}"/></clipPath><image href="${img}" x="10" y="10" width="180" height="180" clip-path="url(#${id})"/>`:''}${s}${icon(ic)}${extra}</svg>`}
const mini=(c,w=60)=>`<span style="display:inline-block;width:${w}px;vertical-align:middle">${hex(c)}</span>`;

/* Ghumakkad: pinch three alternate corners, or press Flex */
function toy(p,faces,start=0,onflex){
 const box=el('',p);box.className='center';let n=start,count=0,pins=new Set,busy=false;
 function draw(focus){const f=faces[n];
  box.innerHTML=`<div class="toy" style="margin:auto">${hex(f.c,f.i,[0,2,4].map(i=>`<g class="pinch ${pins.has(i)?'on':''}" tabindex="0" role="button" aria-label="Pinch corner ${i/2+1}" data-p="${i}"><circle cx="${pt(i,86)[0]}" cy="${pt(i,86)[1]}" r="12"/></g>`).join(''),f.img)}</div><div class="msg" aria-live="polite">I see ${esc(f.n)}. Flexes: ${count}</div><p>Tap the 3 dots to pinch the corners.</p><button class="f">Flex forward</button><button class="r">Start again</button>`;
  box.querySelectorAll('[data-p]').forEach(g=>{g.onclick=()=>{pins.add(+g.dataset.p);pins.size==3?flex():draw(+g.dataset.p)};g.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();g.onclick()}}});
  box.querySelector('.f').onclick=flex;box.querySelector('.r').onclick=()=>{if(busy)return;n=start;count=0;pins.clear();draw()};
  focus!=null&&box.querySelector(`[data-p="${focus}"]`).focus()}
 function flex(){if(busy)return;busy=true;box.querySelector('.toy').classList.add('fold');setTimeout(()=>{const a=n;n=(n+1)%3;count++;pins.clear();busy=false;draw();onflex&&onflex(a,n)},450)}
 draw()}

/* Drag (or tap, then tap) tokens into places. rule returns a hint when wrong. */
let drag=null;
const under=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('.slot');
const clear=()=>document.querySelectorAll('.over').forEach(x=>x.classList.remove('over'));
const move=(g,x,y)=>g.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) scale(1.12)`;
addEventListener('pointermove',e=>{if(!drag||(!drag.g&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6))return;
 if(!drag.g){drag.g=drag.b.cloneNode(true);drag.g.classList.add('ghost');document.body.append(drag.g)}
 move(drag.g,e.clientX,e.clientY);clear();const s=under(e);s&&drag.box.contains(s)&&s.classList.add('over')});
function drop(e){const d=drag;drag=null;clear();if(!d||!d.g)return;const s=e.type=='pointerup'&&under(e);
 if(s&&d.box.contains(s)){d.g.remove();d.place(+s.dataset.i)}
 else{d.g.style.transition='transform .25s';move(d.g,d.x,d.y);setTimeout(()=>d.g.remove(),260)}}
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
function fill(p,{tokens,n,rule,done,loop,labels=[],given=[]}){
 const box=el('',p);box.className='center';let v,pick,msg;
 const reset=()=>{v=Array.from({length:n},(_,i)=>given[i]||'');pick='';msg='Drag a word to a place. Or tap the word, then tap the place.';draw()};
 const bg=t=>C[t]?`style="background:${C[t]}"`:'';
 function place(i){if(!pick){msg='Pick a word first.';return draw()}
  if(given[i])return;const bad=rule(i,pick,v);
  if(bad)msg=bad;else{v[i]=pick;setTimeout(()=>box.querySelector(`[data-i="${i}"]`)?.animate([{scale:.6},{scale:1.15},{scale:1}],350));msg='Yes! '+pick+' is placed.';if(v.every(x=>x)){msg='Well done! All correct.';done&&done(v)}}draw()}
 function draw(){box.innerHTML=`<div>${tokens.map(t=>`<button class="tok" ${bg(t)} data-t="${t}" aria-pressed="${t==pick}">${t}</button>`).join('')}</div><div class="${loop?'loop':'slots'}">${loop?'<svg viewBox="0 0 300 280" fill="none" stroke="#1F3F52" stroke-width="4" aria-label="arrows go round clockwise"><path d="M215 70Q255 100 250 155m-10-12l10 14 10-13M180 235Q150 252 120 235m7 14l-10-15 17-2M50 155Q45 100 85 70m-17 2l18-3-4 17"/></svg>':''}${v.map((x,i)=>`<button class="slot" ${bg(x)} data-i="${i}">${x||labels[i]||'?'}</button>`).join('')}</div><div class="msg" aria-live="polite">${msg}</div><button class="r">Restart</button>`;
  box.querySelectorAll('.tok').forEach(b=>{b.onpointerdown=e=>{pick=b.dataset.t;drag={b,box,x:e.clientX,y:e.clientY,place}};b.onclick=()=>{pick=b.dataset.t;draw();box.querySelector(`[data-t="${pick}"]`).focus()}});
  box.querySelectorAll('.slot').forEach(s=>s.onclick=()=>place(+s.dataset.i));box.querySelector('.r').onclick=reset}
 reset()}
const cyc=o=>(i,x,v)=>{const j=v.findIndex(a=>a);return j<0||x==o[(o.indexOf(v[j])+i-j+3)%3]?'':'Follow the arrows. What comes after each one?'};
const distinct=(i,x,v)=>v.includes(x)?'Each face is different. Try another.':'';
function panel(p,title,text){const d=el(`<h2>${title}</h2><p>${text}</p>`,p);d.className='panel';return d}

function predict(p,done){const Q=[[0,1,'once','Follow the arrow from Green just 1 step.'],[1,2,'twice','Yellow to Blue is 1. Now take 1 more step.'],[2,3,'three times','Three flexes go all the way round the circle.']],ok=new Set;
 Q.forEach(([s,k,w,h],q)=>{const d=el(`<p><b>Start at ${GYB[s]}. Flex ${w}. I will see:</b></p>${GYB.map(c=>`<button style="background:${C[c]}">${c}</button>`).join('')}<div class="msg" aria-live="polite"></div>`,p);
  d.querySelectorAll('button').forEach(b=>b.onclick=()=>{const right=b.textContent==GYB[(s+k)%3];d.querySelector('.msg').textContent=right?'Yes! It is '+b.textContent+'.':h;if(right){ok.add(q);if(ok.size==3)done&&done()}})});
 el('<button>Restart questions</button>',p).onclick=()=>{p.querySelectorAll('.msg').forEach(m=>m.textContent='');ok.clear()}}

const STEPS=['Cut only around the outside black edge.','Keep the two white star tabs unglued for now.','Fold the long strip in half lengthways, so the two long sides meet.','Glue the two long layers together. Press gently and wait for it to dry.','With the star tabs facing down, crease every line between triangles.','Fold the strip back at the first zigzag line. Fold it back again at the next.','Bring the left two triangles forward. Fold the leftmost triangle back to make a hexagon.','Match the two white star tabs. Put glue on one tab only and press them together.','Let it dry. Pinch three alternate corners together to reveal another face.'];
/* Steps 1-4 show the double (two column) strip, steps 5-6 the glued single strip */
function strip(k){
 if(k>5)return hex(C.Green,'',k==7?'<text x="100" y="80" font-size="44" text-anchor="middle">*</text>':'');
 let s='';
 (k<4?[0,1]:[0]).forEach(side=>[...COL[side]].forEach((ch,i)=>{
  const t=tri(side,i),star=ch=='*';
  s+=`<polygon points="${t.join(' ')}" fill="${star?'#fff':C[GYB[ch]]}" stroke="#1F3F52" stroke-width="${k==4?4:2}" ${k?'':'stroke-dasharray="6 4"'}/>`;
  if(star){const x=(t[0][0]+t[1][0]+t[2][0])/3,y=(t[0][1]+t[1][1]+t[2][1])/3;
   s+=`<text x="${x}" y="${y+12}" text-anchor="middle" font-size="36">*</text>`}}));
 if(k==2||k==3)s+=`<path d="M${W} 0V550" stroke="#B3411A" stroke-width="5" stroke-dasharray="10 6"/>`;
 if(k==5)s+=`<path d="M${Q(3)}L${Q(4)}M${Q(6)}L${Q(7)}" stroke="#B3411A" stroke-width="6"/>`;
 return `<svg viewBox="-5 -5 ${(k<4?2*W:W)+10} 560" height="380">${s}</svg>`}

const faces=GYB.map(n=>({n,c:C[n]}));
let done=0;try{done=+localStorage.getItem('ghum')||0}catch(e){}
const save=n=>{done=n;try{localStorage.setItem('ghum',n)}catch(e){}};

const V={
home(m){el(`<div class="center"><div class="hand">A paper shape can keep a secret…</div><h1>Meet Ghumakkad</h1><div style="width:260px;margin:auto;position:relative"><div class="spin">${hex(C.Green)}</div><svg viewBox="0 0 200 200" style="position:absolute;inset:0" aria-hidden="true"><g fill="#fff" stroke="#1F3F52" stroke-width="3"><circle cx="78" cy="85" r="15"/><circle cx="122" cy="85" r="15"/></g><circle cx="81" cy="88" r="6"/><circle cx="119" cy="88" r="6"/><path d="M75 120q25 25 50 0" fill="none" stroke="#1F3F52" stroke-width="5"/></svg></div><p>Pinch it, open it, and a new face appears!</p><p>${GYB.map(c=>mini(C[c])).join(' <b aria-label="then">&gt;</b> ')}</p></div><div class="cards">${[['learn','Learn','Fold, pinch and flex',C.Green],['missions','Missions','Build, record, map',C.Yellow],['challenge','Challenge','Predict and puzzle',C.Blue],['try','Try It','Make your own toy',C.Pink]].map(a=>`<a href="#${a[0]}">${mini(a[3],90)}<h2>${a[1]}</h2>${a[2]}</a>`).join('')}</div>`,m)},
learn(m){el('<h1>Learn</h1>',m);toy(panel(m,'1. Flex Ghumakkad','A flexagon is a paper toy that can be folded and opened in different ways.'),faces);
 const p=panel(m,'2. Fold it step by step','Tap the picture to see the move. These are simple drawings, so check the real strip too.'),d=el('',p);let k=0;
 const show=()=>{d.innerHTML=`<p class="hand">Step ${k+1} of 9</p><button class="pic" aria-label="Show this move" style="width:min(320px,100%);border-radius:18px">${strip(k)}</button><p><b>${STEPS[k]}</b></p><button class="b" ${k?'':'disabled'}>Back</button><button class="n" ${k<8?'':'disabled'}>Next</button><button class="r">Start again</button><button class="x">Fix it!</button><p class="msg"></p>`;
  const q=s=>d.querySelector(s);q('.pic').onclick=()=>{q('.pic').animate([{transform:'none'},{transform:'rotateX(70deg) rotate(8deg)'},{transform:'none'}],800)};q('.b').onclick=()=>{k--;show()};q('.n').onclick=()=>{k++;show()};q('.r').onclick=()=>{k=0;show()};q('.x').onclick=()=>q('.msg').textContent='If it does not open, stop. Check the crease lines, the tucked triangle and the glued star tabs. Then try again slowly.'};show();
 const a=panel(m,'3. State and change map','A state is what the toy shows right now. Keeping only what matters is called abstraction.'),b=el('<button aria-pressed="false">Hide the details</button><div></div>',a);let hide=false;
 const map=()=>b.lastChild.innerHTML=(hide?'':'<p>Paper, glue, tiny triangles, star tabs…</p>')+GYB.map(c=>(hide?`<b style="display:inline-block;background:${C[c]};border:3px solid;border-radius:50%;padding:18px 8px;min-width:80px">${c}</b>`:mini(C[c],80))).join(' <b>flex &gt;</b> ')+' <b>flex &gt; Green again</b>';
 b.firstChild.onclick=e=>{hide=!hide;e.target.setAttribute('aria-pressed',hide);map()};map();
 panel(m,'4. A repeating plan','1. Look at the colour showing. 2. Say or write it. 3. Flex forward once. 4. Repeat the same steps. A clear set of steps is called an algorithm.')},
missions(m){el('<h1>Missions</h1><p>Finish one to open the next. <button id="again">Restart missions</button></p>',m);m.querySelector('#again').onclick=()=>{save(0);route()};
 const names=['Build your paper toy','My flexing record','Make a change map','Map other templates'];
 names.forEach((t,i)=>{const p=panel(m,`Mission ${i+1}: ${t}`,i>done?'Locked. Finish Mission '+i+' first.':done>i?'Done! You can play it again.':'');if(i>done)return;
  const win=()=>{if(done==i){save(i+1);const y=scrollY;route();scrollTo(0,y)}};
  if(i==0){el('<p>Cut one strip from Template 1. Work with a partner: one reads, one checks. <a href="#learn">See the folding steps</a></p>'+['I cut only around the outside edge.','I glued the long layers, then the two star tabs.','My Ghumakkad opens to a new face.'].map(s=>`<label><input type="checkbox" ${done?'checked':''}> ${s}</label>`).join(''),p);const c=[...p.querySelectorAll('input')];c.forEach(x=>x.onchange=()=>c.every(y=>y.checked)&&win())}
  if(i==1){el('<p>Flex in one direction. Then fill in what you see next. (Green, Yellow and Blue now.)</p>',p);toy(p,faces);fill(p,{tokens:GYB,n:3,labels:['After Green','After Yellow','After Blue'],rule:(j,x)=>x==GYB[(j+1)%3]?'':'Flex the toy from '+GYB[j]+' and look again.',done:win})}
  if(i==2){el('<p>Put the colours on the map.</p>',p);const q=el('');fill(p,{tokens:GYB,n:3,loop:1,rule:cyc(['Yellow','Blue','Green']),done:()=>{if(!q.firstChild){el('<h2>Use the map to predict</h2>',q);predict(q,win)}}});p.append(q)}
  if(i==3){[['Template 2: Number map',['1','2','3'],cyc(['1','2','3'])],['Template 3: Triangle band map (left strip)',['Green','Blue','Purple'],distinct],['Template 4: Dot map (right strip)',['Pink','Green','Yellow'],distinct]].forEach(([h,tk,rule],j,a)=>{el(`<h2>${h}</h2><p>${j?'Flex your paper toy. Put the colours in the order you see.':'Trace the path, then say it aloud.'}</p>`,p);fill(p,{tokens:tk,n:3,loop:1,rule,done:()=>{const s=p.dataset;s[j]=1;if(Object.keys(s).length==3)el('<p><b>Does the last state return to the first?</b></p><button>Yes</button><button>No</button><p class="msg"></p>',p).querySelectorAll('button').forEach(b=>b.onclick=()=>{if(b.textContent=='Yes'){win()}else b.parentNode.querySelector('.msg').textContent='Follow the last arrow. Where does it point?'})}})})}
 })},
challenge(m){el('<h1>Challenge</h1>',m);predict(panel(m,'Predict using the map','Green &gt; Yellow &gt; Blue &gt; Green'));
 fill(panel(m,'Follow a path','Begin at Green. Take four flexes.'),{tokens:GYB,n:5,given:['Green'],labels:['','Flex 1','Flex 2','Flex 3','Flex 4'],rule:(i,x,v)=>!v[i-1]?'Fill the circle before this one first.':x==GYB[i%3]?'':'Check the arrow after '+v[i-1]+'. Look, say, flex!'});
 const f=panel(m,'Frog life cycle','Make the map. Keep only the three life stages.');fill(f,{tokens:['Egg','Tadpole','Frog'],n:3,loop:1,rule:cyc(['Egg','Tadpole','Frog'])});
 const l=el('<p><b>What did the map leave out? Tap them.</b></p>'+['Water','Arrows','Bubbles','Egg','Legs','Drawing shapes'].map(x=>`<button aria-pressed="false">${x}</button>`).join('')+'<p class="msg" aria-live="polite"></p><button class="r">Restart</button>',f);
 l.querySelectorAll('[aria-pressed]').forEach(b=>b.onclick=()=>{const keep=/Arrows|Egg/.test(b.textContent),s=l.querySelector('.msg');if(keep)return s.textContent='The map keeps '+b.textContent+'. It needs it.';b.setAttribute('aria-pressed',true);s.textContent=l.querySelectorAll('[aria-pressed=true]').length==4?'Yes! Leaving out extra details is abstraction.':'Yes, left out. Find more.'});
 l.querySelector('.r').onclick=()=>{l.querySelectorAll('[aria-pressed]').forEach(b=>b.setAttribute('aria-pressed',false));l.querySelector('.msg').textContent=''};
 fill(panel(m,'A map for another story','Template 5, left strip: a plant. Show the repeating order.'),{tokens:['Seed','Sprout','Plant'],n:3,loop:1,rule:cyc(['Seed','Sprout','Plant'])});
 const t=panel(m,'Tell a changing story','Ideas: seed, sprout, flower. Egg, caterpillar, butterfly. Morning, afternoon, night. Or make your own!'),d=el([1,2,3].map(i=>`<input aria-label="Face ${i}" placeholder="Face ${i}" maxlength="14">`).join('')+'<br><button>Make my story map</button><button class="r">Restart</button><div></div>',t),I=d.querySelectorAll('input'),o=d.lastChild;
 d.querySelector('button').onclick=()=>{const v=[...I].map(x=>x.value.trim());o.innerHTML=v.every(x=>x)?`<p class="hand">${[...v,v[0]].map(esc).join(' &gt; ')}</p><p>Ask a friend: what comes after ${esc(v[1])}?</p>`:'<p class="msg">Fill all three faces so a friend can predict.</p>'};d.querySelector('.r').onclick=()=>{I.forEach(x=>x.value='');o.innerHTML=''}},
try(m,data){el('<h1>Try It</h1><p>Make a picture Ghumakkad. Flex it, then share it. A friend can guess the next face!</p>',m);
 let f=[{n:'Sun',i:'Sun',c:C.Pink},{n:'Flower',i:'Flower',c:C.Purple},{n:'Fish',i:'Fish',c:'#F5A65B'}];
 try{if(data){const a=JSON.parse(decodeURIComponent(data));f=a.map(([n,i,c])=>({n:String(n).slice(0,14),i:ICON[i]?i:'Sun',c:/^#[0-9a-f]{6}$/i.test(c)?c:C.Pink}));if(f.length!=3)throw 0}}catch(e){location.hash='try';return}
 const p=panel(m,'My Ghumakkad',''),t=el('',p),draw=()=>{t.innerHTML='';toy(t,f)};draw();
 const e=panel(m,'Change the faces','');f.forEach((x,k)=>{const r=el(`<b>Face ${k+1}</b> <input aria-label="Name of face ${k+1}" maxlength="14" value="${esc(x.n)}"><select aria-label="Picture for face ${k+1}">${Object.keys(ICON).map(n=>`<option ${n==x.i?'selected':''}>${n}</option>`).join('')}</select><input type="color" aria-label="Colour of face ${k+1}" value="${x.c}">`,e),[a,s,c]=r.querySelectorAll('input,select');r.oninput=()=>{Object.assign(x,{n:a.value,i:s.value,c:c.value});draw()}});
 const s=el('<button>Make share link</button><button>Reset design</button><p></p>',e),[a,b]=s.querySelectorAll('button');
 a.onclick=()=>{const u=location.href.split('#')[0]+'#try~'+encodeURIComponent(JSON.stringify(f.map(x=>[x.n,x.i,x.c]))),o=s.querySelector('p');o.innerHTML='<input readonly aria-label="Share link" style="width:100%"><span>Copy this link.</span>';o.firstChild.value=u;o.firstChild.select();navigator.clipboard?.writeText(u).then(()=>o.lastChild.textContent='Link copied!',()=>{})};
 b.onclick=()=>{history.replaceState(0,'','#try');route()};photoMaker(m)},
downloads(m){el(`<h1>Downloads</h1><p>Print at A4.</p><div class="cards"><a href="#downloads" id="tpl">${mini(C.Blue)}<br><b>Templates</b><br>PDF</a><a href="downloads/chapter9.pdf" download="chapter9.pdf">${mini(C.Blue)}<br><b>Chapter 9</b><br>PDF</a></div>`,m).querySelector('#tpl').onclick=e=>{e.preventDefault();templatePdf()}}};

/* Builds templates.pdf (the double colour strip) in the browser */
function templatePdf(){
 const c=document.createElement('canvas'),S=4,P=20;c.width=(2*W+2*P)*S;c.height=(550+2*P)*S;
 const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);
 g.setTransform(S,0,0,S,P*S,P*S);g.textAlign='center';g.font='36px sans-serif';g.lineWidth=.8;
 COL.forEach((col,side)=>[...col].forEach((ch,k)=>{
  const t=tri(side,k);g.beginPath();t.forEach(p=>g.lineTo(...p));g.closePath();
  g.fillStyle=['#B0FA7D','#FDFFA6','#AAFFFF'][ch]||'#fff';g.fill();g.stroke();
  if(ch=='*'){g.fillStyle='#000';g.fillText('*',(t[0][0]+t[1][0]+t[2][0])/3,(t[0][1]+t[1][1]+t[2][1])/3+12)}}));
 const a=document.createElement('a');a.href=URL.createObjectURL(pdf(c));a.download='templates.pdf';a.click()}

/* Printable strip. Positions follow Template 1: front column, back column. */
const W=86.6025,Q=k=>[k%2?0:W,50*k],COL=['0112200112','*20011220*'];
const refl=(p,q)=>{const a=Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI;return new DOMMatrix().translate(...p).rotate(a).scale(1,-1).rotate(-a).translate(-p[0],-p[1])};
function net(face){const r=[2,1,0][face],M=[new DOMMatrix()];for(let k=1;k<10;k++)M[k]=k%3==r?M[k-1].multiply(refl(Q(k),Q(k+1))):M[k-1];
 const img=M.map((m,k)=>[0,1,2].map(j=>{const p=m.transformPoint(new DOMPoint(...Q(k+j)));return [Math.round(p.x),Math.round(p.y)]+''}));
 const C=img[0].find(c=>img.every(t=>t.includes(c))).split(',').map(Number),out=[];
 COL.forEach((col,side)=>[...col].forEach((ch,k)=>{if(ch!=face)return;let T=side?M[k].multiply(new DOMMatrix().translate(2*W,0).scale(-1,1)):M[k];
  if(T.a*T.d-T.b*T.c<0)T=new DOMMatrix().translate(2*C[0],0).scale(-1,1).multiply(T);
  out.push({side,k,T,C,up:(M[k].a*M[k].d-M[k].b*M[k].c>0)!=!!side})}));return out}
const tri=(side,k)=>[0,1,2].map(j=>{const [x,y]=Q(k+j);return [side?2*W-x:x,y]});
function sheet(imgs){const c=document.createElement('canvas'),S=4,P=20;c.width=(2*W+2*P)*S;c.height=(550+2*P)*S;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);
 const base=()=>g.setTransform(S,0,0,S,P*S,P*S),path=t=>{g.beginPath();t.forEach(p=>g.lineTo(...p));g.closePath()};
 imgs.forEach((im,f)=>net(f).forEach(({side,k,T,C})=>{g.save();base();path(tri(side,k));g.clip();const i=T.inverse();g.transform(i.a,i.b,i.c,i.d,i.e,i.f);g.drawImage(im,C[0]-100,C[1]-100,200,200);g.restore()}));
 base();g.strokeStyle='#000';g.lineWidth=.8;for(let s=0;s<2;s++)for(let k=0;k<10;k++){path(tri(s,k));g.stroke()}
 g.fillStyle='#000';g.font='30px sans-serif';g.textAlign='center';for(const k of [0,9]){const t=tri(1,k);g.fillText('*',(t[0][0]+t[1][0]+t[2][0])/3,(t[0][1]+t[1][1]+t[2][1])/3+10)}
 return c}
function pdf(c){const j=atob(c.toDataURL('image/jpeg',.92).split(',')[1]),h=800,w=h*c.width/c.height,body=`q ${w} 0 0 ${h} ${(595-w)/2} 21 cm /I Do Q`;
 const o=['<</Type/Catalog/Pages 2 0 R>>','<</Type/Pages/Kids[3 0 R]/Count 1>>','<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>',`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>stream\n${j}\nendstream`,`<</Length ${body.length}>>stream\n${body}\nendstream`];
 let s='%PDF-1.4\n';const at=o.map((x,i)=>{const n=s.length;s+=`${i+1} 0 obj\n${x}\nendobj\n`;return n});const x=s.length;
 s+=`xref\n0 6\n0000000000 65535 f \n${at.map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;
 return new Blob([Uint8Array.from(s,ch=>ch.charCodeAt(0))],{type:'application/pdf'})}
let photos=[];
function photoMaker(m){const p=panel(m,'Photo Ghumakkad','Add one picture for each face. Tap a box, or drop a picture on it. Keep the important part in the middle. Pictures stay on this device.'),row=el('',p),out=el('',p);row.className='slots';
 const show=()=>{row.innerHTML='';out.innerHTML='';[0,1,2].forEach(i=>{const l=el(`<label class="drop">${photos[i]?`<img alt="Face ${i+1}" src="${photos[i].src}">`:'+'}<b>Face ${i+1}</b><input type="file" accept="image/*" class="sr"></label>`,row).firstChild;
   const take=file=>{if(!file)return;const im=new Image,u=URL.createObjectURL(file);im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=600;const n=Math.min(im.width,im.height),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,600,600);g.drawImage(im,(im.width-n)/2,(im.height-n)/2,n,n,0,0,600,600);URL.revokeObjectURL(u);const q=new Image;q.onload=()=>{photos[i]=q;show()};q.src=c.toDataURL('image/jpeg',.9)};im.onerror=()=>out.textContent='That file did not open. Try a JPG or PNG.';im.src=u};
   l.lastChild.onchange=e=>take(e.target.files[0]);l.ondragover=e=>{e.preventDefault();l.classList.add('over')};l.ondragleave=()=>l.classList.remove('over');l.ondrop=e=>{e.preventDefault();l.classList.remove('over');take(e.dataTransfer.files[0])}});
  if([0,1,2].some(i=>!photos[i]))return;
  toy(out,photos.map((q,i)=>({n:'face '+(i+1),img:q.src,c:'#fff'})));
  const c=sheet(photos);c.style.cssText='display:block;margin:12px auto;width:200px;border:2px solid';out.append(c);
  el('<p>Print on A4. Cut around the outside, fold down the middle and glue. Then follow the steps in Learn.</p><button>Download printout (PDF)</button>',out).querySelector('button').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(pdf(c));a.download='my-ghumakkad.pdf';a.click()}};
 el('<button>Clear pictures</button>',p).onclick=()=>{photos=[];show()};show()}
function route(){let [v,data]=location.hash.slice(1).split('~');if(!V[v])v='home';const m=document.getElementById('main');m.innerHTML='';V[v](m,data);
 document.querySelectorAll('nav a').forEach(a=>a.hash=='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))}
addEventListener('hashchange',()=>{route();scrollTo(0,0)});route();
