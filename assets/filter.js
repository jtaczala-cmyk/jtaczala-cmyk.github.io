/* © 2026 stop60.no – category filter and live catalog counts */
(function(){
var cards=[].slice.call(document.querySelectorAll('#spill .cards .card'));
function inSeason(){
  try{
    var fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Oslo',month:'2-digit',day:'2-digit'});
    var o={}; fmt.formatToParts(new Date()).forEach(function(p){if(p.type!=='literal')o[p.type]=p.value;});
    return o.month==='12' && +o.day<=26;
  }catch(e){
    var d=new Date(); return d.getMonth()===11 && d.getDate()<=26;
  }
}
function applySeason(){
  var on=inSeason();
  document.documentElement.classList.toggle('s60-season', on);
  document.documentElement.classList.toggle('s60-offseason', !on);
  var nodes=document.querySelectorAll('[data-season]');
  for(var i=0;i<nodes.length;i++){
    var el=nodes[i];
    el.hidden=!on;
    if(el.classList.contains('card')){
      el.setAttribute('data-season-off', on?'0':'1');
      if(!on) el.hidden=true;
    }
  }
  var seasonal=document.querySelector('[data-season-block]');
  if(seasonal) seasonal.hidden=!on;
}
function visibleCards(){
  return cards.filter(function(el){return !el.hidden && el.getAttribute('data-season-off')!=='1';});
}
function countFor(cat){
  var list=visibleCards();
  if(cat==='all') return list.length;
  return list.filter(function(el){return (el.dataset.cat||'').split(' ').indexOf(cat)>-1;}).length;
}
function paintCounts(){
  var n=countFor('all');
  var k=document.querySelector('#spill .k[data-count-label]');
  if(k){
    var one=k.getAttribute('data-one')||'';
    var few=k.getAttribute('data-few')||one;
    var many=k.getAttribute('data-many')||few;
    var word=n===1?one:(n>=2&&n<=4?few:many);
    k.textContent=k.getAttribute('data-count-label')+' · '+n+' '+word;
  }
  var f=document.querySelector('.filters');
  if(!f) return;
  [].forEach.call(f.querySelectorAll('button'),function(b){
    var span=b.querySelector('span');
    if(span) span.textContent=String(countFor(b.dataset.c||'all'));
  });
}
var f=document.querySelector('.filters');
if(f){
  f.hidden=false;
  function set(c){
    [].forEach.call(f.querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',b.dataset.c===c?'true':'false');});
    cards.forEach(function(el){
      if(el.getAttribute('data-season-off')==='1'){el.hidden=true;return;}
      el.hidden=!(c==='all'||(el.dataset.cat||'').split(' ').indexOf(c)>-1);
    });
    if(history.replaceState)history.replaceState(null,'',location.pathname+location.search+(c==='all'?'':'#'+c));
  }
  f.addEventListener('click',function(e){var b=e.target.closest('button');if(b)set(b.dataset.c);});
  var h=location.hash.slice(1);if(f.querySelector('[data-c="'+h+'"]'))set(h);
}
applySeason();
paintCounts();
window.S60Catalog={paintCounts:paintCounts,countFor:countFor,applySeason:applySeason};
})();
