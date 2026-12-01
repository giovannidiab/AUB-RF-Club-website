
(function(){
  var root=document.documentElement, reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s,c){return (c||document).querySelector(s)} function $$(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))}
  function money(x){return '$'+Math.round(x).toLocaleString('en-US')}
  function toast(msg){var t=document.createElement('div');t.className='toast';t.textContent=msg;document.body.appendChild(t);requestAnimationFrame(function(){t.classList.add('show')});setTimeout(function(){t.classList.remove('show');setTimeout(function(){t.remove()},400)},1800)}

  // theme
  var th=$('#theme'); if(th) th.addEventListener('click',function(){var d=root.classList.toggle('dark');try{localStorage.setItem('rf-theme',d?'dark':'light')}catch(e){}});

  // scroll progress + back to top
  var bar=$('#progress'), top=$('#totop');
  function onScroll(){var h=document.documentElement.scrollHeight-innerHeight;var p=h>0?scrollY/h:0;if(bar)bar.style.width=(p*100)+'%';if(top)top.classList.toggle('show',scrollY>400)}
  addEventListener('scroll',onScroll,{passive:true}); onScroll();
  if(top) top.addEventListener('click',function(){scrollTo({top:0,behavior:reduce?'auto':'smooth'})});

  // ripple
  document.addEventListener('click',function(e){var b=e.target.closest('.btn,.chip,.pager a,nav a,#totop');if(!b||reduce)return;var r=b.getBoundingClientRect(),s=Math.max(r.width,r.height),sp=document.createElement('span');sp.className='ripple';sp.style.width=sp.style.height=s+'px';sp.style.left=(e.clientX-r.left-s/2)+'px';sp.style.top=(e.clientY-r.top-s/2)+'px';b.appendChild(sp);setTimeout(function(){sp.remove()},650)});

  // counters
  function count(el){var end=+el.dataset.count,pre=el.dataset.prefix||'',t0=null,d=1100;if(reduce){el.textContent=pre+end.toLocaleString('en-US');return}
    function step(t){if(!t0)t0=t;var k=Math.min((t-t0)/d,1),e=1-Math.pow(1-k,3);el.textContent=pre+Math.round(end*e).toLocaleString('en-US');if(k<1)requestAnimationFrame(step)}requestAnimationFrame(step)}

  // reveal on scroll
  var reveals=$$('.reveal');
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){var el=en.target;el.classList.add('in');$$('[data-count]',el).forEach(count);if(el.dataset.count)count(el);io.unobserve(el)}})},{threshold:.12});
    reveals.forEach(function(el,i){el.style.transitionDelay=Math.min(i%6,5)*60+'ms';io.observe(el)})}
  else reveals.forEach(function(el){el.classList.add('in')});

  // card tilt
  if(!reduce) $$('.pcard').forEach(function(c){c.addEventListener('mousemove',function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform='perspective(700px) rotateY('+(x*7)+'deg) rotateX('+(-y*7)+'deg) translateY(-4px)'});c.addEventListener('mouseleave',function(){c.style.transform=''})});

  // filters (ranking table + project grid)
  var tb=$('.toolbar');
  if(tb){var q=$('.search',tb),md=$('.maxdiff',tb),out=$('output',tb),cat='all',items=$$('.filterable [data-cat]'),empty=$('.empty');
    function apply(){var s=(q.value||'').toLowerCase().trim(),m=+md.value,n=0;out.textContent=m;
      items.forEach(function(el){var ok=(cat==='all'||el.dataset.cat===cat)&&+el.dataset.diff<=m&&(!s||el.dataset.name.indexOf(s)>-1);el.classList.toggle('hide',!ok);if(ok)n++});
      if(empty)empty.hidden=n>0}
    q.addEventListener('input',apply);md.addEventListener('input',apply);
    $$('.chip',tb).forEach(function(c){c.addEventListener('click',function(){$$('.chip',tb).forEach(function(x){x.classList.remove('active')});c.classList.add('active');cat=c.dataset.cat;apply()})});}

  // sortable table
  $$('table.sortable').forEach(function(t){var dir={};$$('th[data-sort]',t).forEach(function(h){h.addEventListener('click',function(){var k=h.dataset.sort,asc=dir[k]=!dir[k],body=t.tBodies[0],rows=$$('tr',body);
    rows.sort(function(a,b){var x=a.dataset[k],y=b.dataset[k];if(k!=='name'){x=+x;y=+y}return (x>y?1:x<y?-1:0)*(asc?1:-1)});
    rows.forEach(function(r){body.appendChild(r);r.classList.remove('flash');void r.offsetWidth;r.classList.add('flash')});
    $$('th',t).forEach(function(x){x.classList.remove('asc','desc')});h.classList.add(asc?'asc':'desc')})})});

  // project price lists: tick owned items
  $$('table.items').forEach(function(t){var buys=$$('tr.buy',t);if(!buys.length)return;
    var hr=$('thead tr',t),th=document.createElement('th');th.className='own';th.title='Already own it?';th.textContent='Own';hr.insertBefore(th,hr.firstChild);
    $$('tbody tr',t).forEach(function(r){var td=document.createElement('td');td.className='own';if(r.classList.contains('buy')){var cb=document.createElement('input');cb.type='checkbox';cb.setAttribute('aria-label','Already own '+r.dataset.name);td.appendChild(cb);
      cb.addEventListener('change',function(){r.classList.toggle('owned',cb.checked);upd()})}r.insertBefore(td,r.firstChild)});
    var lt=$('.live-total',t),ll=$('.live-landed',t);
    function upd(){var c=0,l=0;buys.forEach(function(r){if(!r.classList.contains('owned')){c+=+r.dataset.cost;l+=+r.dataset.landed}});
      if(lt){lt.textContent=money(c);lt.classList.add('bump');setTimeout(function(){lt.classList.remove('bump')},250)}if(ll)ll.textContent=money(l)}});

  // copy shopping list
  $$('.copylist').forEach(function(b){b.addEventListener('click',function(){var t=$('table.items');var lines=$$('tr.buy',t).filter(function(r){return !r.classList.contains('owned')}).map(function(r){return r.dataset.q+' x '+r.dataset.name+' — $'+(+r.dataset.cost).toFixed(2)});
    var txt=document.title.split(' · ')[0]+' — shopping list\n'+lines.join('\n');
    var done=function(){toast('Shopping list copied ✓')};
    if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(txt).then(done,fallback);else fallback();
    function fallback(){var a=document.createElement('textarea');a.value=txt;document.body.appendChild(a);a.select();try{document.execCommand('copy');done()}catch(e){toast('Copy failed')}a.remove()}})});

  // budget calculator
  var calc=$('#calc');
  if(calc){var phases=$$('input[data-i]',calc),ship=$('#ship'),tools=$('#tools'),out2=$('#calcTotal'),bars=$$('.bar',calc),cur=0;
    function animateTo(v){var from=cur,t0=null;cur=v;if(reduce){out2.textContent=money(v);return}function st(t){if(!t0)t0=t;var k=Math.min((t-t0)/500,1),e=1-Math.pow(1-k,3);out2.textContent=money(from+(v-from)*e);if(k<1)requestAnimationFrame(st)}requestAnimationFrame(st)}
    function recalc(){var vals=phases.map(function(p){return p.checked?+(ship.checked?p.dataset.landed:p.dataset.cost):0});var tot=vals.reduce(function(a,b){return a+b},0)+(tools.checked?60:0);
      var all=phases.reduce(function(a,p){return a+ +(ship.checked?p.dataset.landed:p.dataset.cost)},0)+(tools.checked?60:0);
      bars.forEach(function(b,i){b.style.width=(all?vals[i]/all*100:0)+'%'});animateTo(tot)}
    phases.concat([ship,tools]).forEach(function(i){i.addEventListener('change',recalc)});recalc();}
})();
