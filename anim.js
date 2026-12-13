(()=>{
const $=id=>document.getElementById(id);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const nav=document.querySelector('header nav'),ink=document.createElement('span');
ink.className='ink';nav.prepend(ink);
function move(){const b=nav.querySelector('button.active');if(!b)return;Object.assign(ink.style,{left:b.offsetLeft+'px',top:b.offsetTop+'px',width:b.offsetWidth+'px',height:b.offsetHeight+'px'})}
new MutationObserver(move).observe(nav,{subtree:true,attributes:true,attributeFilter:['class']});
addEventListener('resize',move);addEventListener('load',move);move();
function burst(n){if(calm)return;for(let i=0;i<n;i++){const s=document.createElement('i');s.className='bit';s.style.cssText=`left:${Math.random()*100}vw;top:-20px;background:${['#e4ad45','#1d5d8f','#16794b','#b42318'][i%4]}`;document.body.append(s);s.animate([{transform:'none'},{transform:`translate(${Math.random()*160-80}px,${innerHeight+40}px) rotate(${Math.random()*900}deg)`}],{duration:1200+Math.random()*1200,easing:'ease-in'}).onfinish=()=>s.remove()}}
const opts=$('options'),streak=document.createElement('p');let run=0,seen=false;
streak.id='streak';streak.setAttribute('aria-live','polite');opts.before(streak);
new MutationObserver(list=>{
 if(list.some(m=>m.type==='childList'&&m.target===opts)){seen=false}
 if(seen)return;
 const good=opts.querySelector(':scope>.correct');if(!good)return;seen=true;
 const bad=opts.querySelector(':scope>.wrong');
 run=bad?0:run+1;
 streak.textContent=bad?'Lis bien l’explication, la prochaine est pour toi.':run>1?`🔥 ${run} bonnes réponses d’affilée`:'✅ Bonne réponse !';
 streak.classList.remove('go');void streak.offsetWidth;streak.classList.add('go');
 if(!bad){burst(run>2?50:18);navigator.vibrate?.(40)}else navigator.vibrate?.([60,40,60]);
}).observe(opts,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
$('loadQuiz').addEventListener('click',()=>{run=0;streak.textContent=''});
const done=$('quizDone'),ring=document.createElement('div');ring.id='ring';ring.innerHTML='<b>0%</b>';done.querySelector('h2').after(ring);
let open=false;
new MutationObserver(()=>{const vis=!done.classList.contains('hidden');if(vis===open)return;open=vis;if(!vis)return;run=0;streak.textContent='';
 const end=parseInt($('percentText').textContent)||0,t0=performance.now();
 const step=t=>{const v=calm?end:Math.round(end*Math.min(1,(t-t0)/1200));ring.style.setProperty('--p',v);ring.firstChild.textContent=v+'%';if(v<end)requestAnimationFrame(step)};
 requestAnimationFrame(step);if(end>=50)burst(end>=80?140:60);
}).observe(done,{attributes:true,attributeFilter:['class']});
addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||$('quiz').classList.contains('hidden'))return;const el=opts.children[+e.key-1];if(el)el.click()});
})();
