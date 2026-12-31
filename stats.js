// The door counter. One copy, used by every page. It tells /api/hit that a page was opened:
// which page, which tag the link carried (?from=...), and which site sent the reader.
// The reader gets a random number kept in their own browser, so a second visit counts as a return.
// It sends what the link brought with it: the full referring address and everything after the question mark.
// Nothing here reads a name or an email.
(function(){
  try{
    var h=location.hostname;
    if(h==="localhost"||h==="127.0.0.1"||navigator.webdriver)return;
    var q=new URLSearchParams(location.search),ls=localStorage,ss=sessionStorage;
    // Our own devices: open /stats/?mine=1 once and that browser stops being counted. ?mine=0 puts it back.
    if(q.get("mine")==="1")ls.setItem("ml_mine","1");
    if(q.get("mine")==="0")ls.removeItem("ml_mine");
    if(ls.getItem("ml_mine"))return;
    var v=ls.getItem("ml_v");
    if(!v){
      v=crypto.randomUUID?crypto.randomUUID():"10000000-1000-4000-8000-100000000000".replace(/[018]/g,function(c){return(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16)});
      ls.setItem("ml_v",v);
    }
    var fresh=!ss.getItem("ml_s");
    if(fresh)ss.setItem("ml_s","1");
    // The tag: ?from= is ours; utm_source and ref are what other people's links use.
    var tag=q.get("from")||q.get("utm_source")||q.get("ref")||q.get("source");
    if(tag)ss.setItem("ml_f",tag);else tag=ss.getItem("ml_f")||"";
    // The whole address that sent the reader, kept for the visit so every page in it is credited.
    var ref="",rh="";
    try{if(document.referrer){var u=new URL(document.referrer);if(u.hostname!==h){ref=document.referrer;rh=u.hostname}}}catch(e){}
    if(ref){ss.setItem("ml_r",ref);ss.setItem("ml_rh",rh)}else{ref=ss.getItem("ml_r")||"";rh=ss.getItem("ml_rh")||""}
    // Everything the link carried after the question mark, kept the same way.
    var query=location.search.slice(1);
    if(query&&fresh)ss.setItem("ml_q",query);else if(!query)query=ss.getItem("ml_q")||"";
    var zone="";try{zone=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}
    var note=JSON.stringify({v:v,n:fresh?1:0,p:location.pathname,q:query,f:tag,r:ref,rh:rh,s:screen.width+"x"+screen.height,z:zone});
    if(!(navigator.sendBeacon&&navigator.sendBeacon("/api/hit",note)))fetch("/api/hit",{method:"POST",body:note,keepalive:true}).catch(function(){});
  }catch(e){}
})();
// A link to something inside a shut drawer opens every drawer around it, on every page.
(function(){
  function openTo(){try{var id=decodeURIComponent(location.hash.slice(1));if(!id)return;var el=document.getElementById(id);if(!el)return;var shut=false;for(var d=el;d;d=d.parentElement)if(d.tagName==="DETAILS"&&!d.open){d.open=true;shut=true}if(shut)el.scrollIntoView()}catch(e){}}
  window.addEventListener("hashchange",openTo);
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",openTo);else openTo();
})();
