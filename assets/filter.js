/* © 2026 stop60.no – mode filter and live catalog counts */
(function(){
var cards=[].slice.call(document.querySelectorAll('#spill .cards .card'));
function hiddenGame(slug){
  var map=window.S60_HIDDEN_GAMES;
  if(!map) return slug==='julegaver';
  return !!map[slug];
}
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
function modesOf(el){
  return (el.getAttribute('data-mode')||el.dataset.cat||'').split(/\s+/).filter(Boolean);
}
function isSeasonal(el){
  return el.getAttribute('data-seasonal')==='1' || el.getAttribute('data-slug')==='pepperkaketarn';
}
function blocked(el){
  var slug=el.getAttribute('data-slug')||'';
  return hiddenGame(slug) || el.getAttribute('data-season-off')==='1';
}
function catalogCards(){
  return cards.filter(function(el){return !blocked(el);});
}
function countFor(mode){
  var list=catalogCards();
  if(mode==='all') return list.filter(function(el){return !isSeasonal(el);}).length;
  if(mode==='archive') return list.filter(isSeasonal).length;
  if(mode==='logic') return list.filter(function(el){return !isSeasonal(el) && (el.getAttribute('data-cat')==='logic'||el.getAttribute('data-cat')==='board');}).length;
  if(mode==='reflex'||mode==='sprint') return list.filter(function(el){return !isSeasonal(el) && modesOf(el).indexOf('sprint')>-1;}).length;
  if(mode==='duo') return list.filter(function(el){return !isSeasonal(el) && (modesOf(el).indexOf('duo')>-1 || el.getAttribute('data-cat')==='board');}).length;
  return list.filter(function(el){return !isSeasonal(el) && modesOf(el).indexOf(mode)>-1;}).length;
}
function paintCounts(){
  var n=countFor('all');
  var k=document.querySelector('#spill .k[data-count-label]');
  if(k){
    var one=k.getAttribute('data-one')||'';
    var few=k.getAttribute('data-few')||one;
    var many=k.getAttribute('data-many')||few;
    var mod10=n%10, mod100=n%100;
    var word=n===1?one:((mod10>=2&&mod10<=4&&(mod100<12||mod100>14))?few:many);
    k.textContent=k.getAttribute('data-count-label')+' · '+n+' '+word;
  }
  var f=document.querySelector('.filters');
  if(!f) return;
  [].forEach.call(f.querySelectorAll('button'),function(b){
    var span=b.querySelector('span');
    if(span) span.textContent=String(countFor(b.dataset.c||'all'));
  });
}
function syncGroups(){
  var heads=document.querySelectorAll('#spill .pace-h');
  for(var i=0;i<heads.length;i++){
    var h=heads[i];
    if(h.id==='s60-dailies') continue;
    var list=h.nextElementSibling;
    while(list && !(list.classList && list.classList.contains('cards'))) list=list.nextElementSibling;
    if(!list) continue;
    var any=false;
    var items=list.querySelectorAll('.card');
    for(var j=0;j<items.length;j++){
      if(!items[j].hidden){ any=true; break; }
    }
    h.hidden=!any;
    list.hidden=!any;
  }
}
function showCard(el, c){
  if(blocked(el)){ el.hidden=true; return; }
  var seasonal=isSeasonal(el);
  if(c==='archive'){ el.hidden=!seasonal; return; }
  if(seasonal){ el.hidden=true; return; }
  var cat=el.getAttribute('data-cat')||'';
  var ok=c==='all'||(c==='logic'&&(cat==='logic'||cat==='board'))||((c==='reflex'||c==='sprint')&&modesOf(el).indexOf('sprint')>-1)||(c==='duo'&&(modesOf(el).indexOf('duo')>-1||cat==='board'))||modesOf(el).indexOf(c)>-1;
  el.hidden=!ok;
}
var f=document.querySelector('.filters');
if(f){
  f.hidden=false;
  function set(c){
    var y=window.scrollY||0;
    document.documentElement.classList.toggle('s60-archive', c==='archive');
    [].forEach.call(f.querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',b.dataset.c===c?'true':'false');});
    cards.forEach(function(el){ showCard(el, c); });
    syncGroups();
    if(history.replaceState)history.replaceState(null,'',location.pathname+location.search+(c==='all'?'':'#'+c));
    window.scrollTo(0,y);
  }
  f.addEventListener('click',function(e){var b=e.target.closest('button');if(b)set(b.dataset.c);});
  var thumb=document.querySelector('.s60-thumb');
  if(thumb){
    thumb.addEventListener('click',function(e){
      var b=e.target.closest('button[data-c]');
      if(!b) return;
      set(b.dataset.c);
      var catalog=document.getElementById('spill');
      if(catalog) catalog.scrollIntoView({block:'start'});
    });
  }
  var h=location.hash.slice(1);if(h==='sprint')h='sprint';if(h==='calm')h='daily';if(h==='reflex')h='sprint';if(f.querySelector('[data-c="'+h+'"]'))set(h);
  else set('all');
}
applySeason();
paintCounts();
syncGroups();
window.S60Catalog={paintCounts:paintCounts,countFor:countFor,applySeason:applySeason};
})();
