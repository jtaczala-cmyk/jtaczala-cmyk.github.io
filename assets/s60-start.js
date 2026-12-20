/* Stop60 round START button helper: marks long labels so the button falls back to a pill.
   The visible word is what counts (decorative icons and aria-hidden bits are ignored),
   so "START" stays the big round disc. The button keeps its own id and click handler
   (and its GoatCounter events) - nothing is rebound here. */
(function(){
  function label(b){
    var t = "";
    function walk(n){
      if (n.nodeType === 3){ t += n.nodeValue; return; }
      if (n.nodeType !== 1) return;
      var tag = n.tagName;
      if (tag === "SVG" || tag === "STYLE" || tag === "SCRIPT") return;
      if (n.getAttribute && n.getAttribute("aria-hidden") === "true") return;
      for (var i = 0; i < n.childNodes.length; i++) walk(n.childNodes[i]);
    }
    walk(b);
    return t.replace(/\s+/g, " ").trim();
  }
  function fit(b){ if (label(b).length > 9) b.setAttribute("data-wide", ""); else b.removeAttribute("data-wide"); }
  document.querySelectorAll("button.s60-start, a.s60-start, span.s60-start").forEach(function(b){
    if (b.tagName === "BUTTON" && !b.getAttribute("type")) b.setAttribute("type", "button");
    fit(b);
    try { new MutationObserver(function(){ fit(b); }).observe(b, {childList: true, characterData: true, subtree: true}); } catch(e){}
  });
})();
