/* Stop60 round START button helper: marks long labels so the button falls back to a pill.
   The button keeps its own id and click handler (and its GoatCounter events) - nothing is rebound here. */
(function(){
  function fit(b){ var n = (b.textContent || "").replace(/\s+/g, " ").trim().length; if (n > 9) b.setAttribute("data-wide", ""); else b.removeAttribute("data-wide"); }
  document.querySelectorAll("button.s60-start").forEach(function(b){
    if (!b.getAttribute("type")) b.setAttribute("type", "button");
    fit(b);
    try { new MutationObserver(function(){ fit(b); }).observe(b, {childList: true, characterData: true, subtree: true}); } catch(e){}
  });
})();
