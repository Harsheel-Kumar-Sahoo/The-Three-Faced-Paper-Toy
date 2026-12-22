const C={Green:'#C1D037',Yellow:'#F5DF4D',Blue:'#5BC0DB',Purple:'#B58ACF',Pink:'#F09AB7'};
const GYB=['Green','Yellow','Blue'], el=(h,p)=>{const d=document.createElement('div');d.innerHTML=h;p&&p.append(d);return d};
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const pt=(i,r=90)=>[100+r*Math.cos((i*60-120)*Math.PI/180),100+r*Math.sin((i*60-120)*Math.PI/180)];
const ICON={Sun:'<circle r="11"/><path d="M0-22v6M0 16v6M-22 0h6M16 0h6M-15-15l4 4M11 11l4 4M15-15l-4 4M-11 11l-4 4"/>',Flower:'<circle cy="-11" r="8"/><circle cx="11" r="8"/><circle cy="11" r="8"/><circle cx="-11" r="8"/><circle r="5"/>',Fish:'<path d="M-16 0Q0-18 14 0Q0 18-16 0M14 0l10-10v20z"/>',Moon:'<path d="M6-20a21 21 0 1 0 14 30A17 17 0 0 1 6-20z"/>',Leaf:'<path d="M-18 18Q-20-20 20-20Q20 20-18 18L8-8"/>'};
const icon=(n,x=100,y=100)=>ICON[n]?`<g transform="translate(${x} ${y})" fill="#fff" stroke="#1F3F52" stroke-width="3">${ICON[n]}</g>`:'';
function hex(colour,ic,extra=''){let s='';for(let i=0;i<6;i++)s+=`<polygon points="100,100 ${pt(i)} ${pt(i+1)}" fill="${colour}" stroke="#1F3F52" stroke-width="3"/>`;return `<svg viewBox="0 0 200 200">${s}${icon(ic)}${extra}</svg>`}
const mini=(c,w=60)=>`<span style="display:inline-block;width:${w}px;vertical-align:middle">${hex(c)}</span>`;

/* Ghumakkad: pinch three alternate corners, or press Flex */
function toy(p,faces,start=0,onflex){
 const box=el('',p);box.className='center';let n=start,count=0,pins=new Set,busy=false;
 function draw(focus){const f=faces[n];
  box.innerHTML=`<div class="toy" style="margin:auto">${hex(f.c,f.i,[0,2,4].map(i=>`<g class="pinch ${pins.has(i)?'on':''}" tabindex="0" role="button" aria-label="Pinch corner ${i/2+1}" data-p="${i}"><circle cx="${pt(i,86)[0]}" cy="${pt(i,86)[1]}" r="12"/></g>`).join(''))}</div><div class="msg" aria-live="polite">I see ${esc(f.n)}. Flexes: ${count}</div><p>Tap the 3 dots to pinch the corners.</p><button class="f">Flex forward</button><button class="r">Start again</button>`;
  box.querySelectorAll('[data-p]').forEach(g=>{g.onclick=()=>{pins.add(+g.dataset.p);pins.size==3?flex():draw(+g.dataset.p)};g.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();g.onclick()}}});
  box.querySelector('.f').onclick=flex;box.querySelector('.r').onclick=()=>{if(busy)return;n=start;count=0;pins.clear();draw()};
  focus!=null&&box.querySelector(`[data-p="${focus}"]`).focus()}
 function flex(){if(busy)return;busy=true;box.querySelector('.toy').classList.add('fold');setTimeout(()=>{const a=n;n=(n+1)%3;count++;pins.clear();busy=false;draw();onflex&&onflex(a,n)},450)}
 draw()}

/* Drag (or tap, then tap) tokens into places. rule returns a hint when wrong. */
let drag=null;
addEventListener('pointerup',e=>{if(!drag)return;const s=document.elementFromPoint(e.clientX,e.clientY)?.closest('.slot');const d=drag;drag=null;s&&d(s)});
function fill(p,{tokens,n,rule,done,loop,labels=[],given=[]}){
 const box=el('',p);box.className='center';let v,pick,msg;
 const reset=()=>{v=Array.from({length:n},(_,i)=>given[i]||'');pick='';msg='Drag a word to a place. Or tap the word, then tap the place.';draw()};
 const bg=t=>C[t]?`style="background:${C[t]}"`:'';
 function place(i){if(!pick){msg='Pick a word first.';return draw()}
  if(given[i])return;const bad=rule(i,pick,v);
  if(bad)msg=bad;else{v[i]=pick;msg='Yes! '+pick+' is placed.';if(v.every(x=>x)){msg='Well done! All correct.';done&&done(v)}}draw()}
 function draw(){box.innerHTML=`<div>${tokens.map(t=>`<button class="tok" ${bg(t)} data-t="${t}" aria-pressed="${t==pick}">${t}</button>`).join('')}</div><div class="${loop?'loop':'slots'}">${loop?'<svg viewBox="0 0 300 280" fill="none" stroke="#1F3F52" stroke-width="4" aria-label="arrows go round clockwise"><path d="M215 70Q255 100 250 155m-10-12l10 14 10-13M180 235Q150 252 120 235m7 14l-10-15 17-2M50 155Q45 100 85 70m-17 2l18-3-4 17"/></svg>':''}${v.map((x,i)=>`<button class="slot" ${bg(x)} data-i="${i}">${x||labels[i]||'?'}</button>`).join('')}</div><div class="msg" aria-live="polite">${msg}</div><button class="r">Restart</button>`;
  box.querySelectorAll('.tok').forEach(b=>{b.onpointerdown=e=>{b.releasePointerCapture?.(e.pointerId);pick=b.dataset.t;drag=s=>{if(box.contains(s))place(+s.dataset.i)}};b.onclick=()=>{pick=b.dataset.t;draw();box.querySelector(`[data-t="${pick}"]`).focus()}});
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
function strip(k){if(k>5)return hex(C.Green,'',k==7?'<text x="100" y="80" font-size="44" text-anchor="middle">*</text>':'');
 let s='';for(let i=0;i<10;i++){const x=10+i*25,up=i%2,star=i==0||i==9;s+=`<polygon points="${up?`${x},30 ${x+50},30 ${x+25},75`:`${x},75 ${x+50},75 ${x+25},30`}" fill="${star?'#fff':C[GYB[i%3]]}" stroke="#1F3F52" stroke-width="${k==4?4:2}" ${k==0?'stroke-dasharray="6 4"':''}/>${star?`<text x="${x+25}" y="62" text-anchor="middle" font-size="24">*</text>`:''}`}
 return `<svg viewBox="0 0 300 105">${s}${k==2||k==3?'<path d="M5 52H295" stroke="#B3411A" stroke-width="4" stroke-dasharray="9 5"/>':''}${k==5?'<path d="M95 20l25 65M195 20l-25 65" stroke="#B3411A" stroke-width="5"/>':''}</svg>`}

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
 b.onclick=()=>{history.replaceState(0,'','#try');route()}},
downloads(m){el('<h1>Downloads</h1><p>Each template has two strips. Cut out one. Print at A4.</p><div class="cards">'+[['chapter9','Chapter 9'],['template1','1: Green, yellow, blue'],['template2','2: Numbers and colours'],['template3','3: Triangle bands'],['template4','4: Dots'],['template5','5: Plant and frog life cycles'],['all-templates','All templates']].map(([f,n])=>`<a href="downloads/${f}.pdf" download>${mini(C.Blue)}<br><b>${n}</b><br>PDF</a>`).join('')+'</div>',m)}};

function route(){let [v,data]=location.hash.slice(1).split('~');if(!V[v])v='home';const m=document.getElementById('main');m.innerHTML='';V[v](m,data);
 document.querySelectorAll('nav a').forEach(a=>a.hash=='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))}
addEventListener('hashchange',()=>{route();scrollTo(0,0)});route();
