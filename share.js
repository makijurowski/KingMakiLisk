// The rainbow: every heading, every bold word and every link to a company or a person gets the next color in line. Dark text on paper gets the deep set, and dark text on a tile that already has a color is left alone.
(function(){
  try{
    var n={h:1,b:4},todo=[];
    document.querySelectorAll("h2,h3,h4,summary,b,strong,main a[href]").forEach(function(e){
      var bold=/^(A|B|STRONG)$/.test(e.tagName);
      if(e.closest("nav,button,svg,h1,.bars")||(bold&&(e.closest("h2,h3,h4,summary")||(e.tagName!=="A"&&e.closest("a.co"))))||!e.textContent.trim())return;
      // A link in the body of the page: a word in a sentence or a line in a list. Buttons, cards, footnote marks and menus keep their own looks.
      if(e.tagName==="A"){var st=getComputedStyle(e);if(st.display.indexOf("inline")<0&&!e.closest(".co-rows")||/flex|grid/.test(st.display)||!/rgba\(0, 0, 0, 0\)|transparent/.test(st.backgroundColor)||e.closest("sup,.back,form,.pills,.jump,.jobs,.share")||e.classList.contains("back")||e.querySelector("img,svg,b,div,h3,i,span:not(.who)"))return;e.classList.add("ln")}
      if(e.id==="writing"||e.id==="deadland")return;
      var c=(getComputedStyle(e.tagName==="A"?e.parentElement:e).color.match(/[\d.]+/g)||[255,255,255]).map(Number);
      var dark=.299*c[0]+.587*c[1]+.114*c[2]<110;
      if(dark&&!e.closest(".paper"))return;
      todo.push([e,bold?"b":"h",dark]);
    });
    todo.forEach(function(t){var k=t[1];t[0].classList.add("rb"+(n[k]++%7));if(t[2])t[0].classList.add("ink")});
  }catch(e){}
})();
// Pass it on. One small bar at the bottom of every page: this page, or the whole house, to any platform.
// Each link carries ?from=share-<platform>, so the visitors page can show who arrived by a shared link,
// and each tap is counted, by platform and page, with nothing about the person but the random visitor id.
(function(){
  try{
    var SITE="https://maki-lisk.vercel.app",here=SITE+location.pathname;
    var title=(document.querySelector('meta[property="og:title"]')||{}).content||document.title;
    var P=[["linkedin","LinkedIn",function(u){return"https://www.linkedin.com/sharing/share-offsite/?url="+u}],
      ["facebook","Facebook",function(u){return"https://www.facebook.com/sharer/sharer.php?u="+u}],
      ["x","X",function(u,t){return"https://twitter.com/intent/tweet?url="+u+"&text="+t}],
      ["bluesky","Bluesky",function(u,t){return"https://bsky.app/intent/compose?text="+t+"%20"+u}],
      ["threads","Threads",function(u,t){return"https://www.threads.net/intent/post?text="+t+"%20"+u}],
      ["reddit","Reddit",function(u,t){return"https://www.reddit.com/submit?url="+u+"&title="+t}],
      ["whatsapp","WhatsApp",function(u,t){return"https://wa.me/?text="+t+"%20"+u}],
      ["email","Email",function(u,t){return"mailto:?subject="+t+"&body="+u}]];
    var nav=document.createElement("nav");nav.className="share";nav.setAttribute("aria-label","Share this");
    var scope="page";
    function link(name){return(scope==="site"?SITE+"/":here)+"?from=share-"+name}
    function count(name){
      if(location.hostname==="localhost"||location.hostname==="127.0.0.1"||navigator.webdriver)return;
      var v="";try{v=localStorage.getItem("ml_v")||""}catch(e){}
      var note=JSON.stringify({k:"share",v:v,p:location.pathname,pl:name,sc:scope});
      if(!(navigator.sendBeacon&&navigator.sendBeacon("/api/hit",note)))fetch("/api/hit",{method:"POST",body:note,keepalive:true}).catch(function(){});
    }
    var h='<p class="share-say"><b>Pass it on.</b> Send <button type="button" class="share-scope" aria-pressed="true" data-s="page">this page</button> or <button type="button" class="share-scope" aria-pressed="false" data-s="site">the whole house</button> to:</p><ul>';
    P.forEach(function(p){h+='<li><a data-p="'+p[0]+'" target="_blank" rel="noopener">'+p[1]+'</a></li>'});
    h+='<li><button type="button" data-p="copy">Copy the link</button></li>';
    if(navigator.share)h+='<li><button type="button" data-p="phone">Your phone&rsquo;s share sheet</button></li>';
    h+='</ul><output class="share-out" role="status" aria-live="polite"></output>';
    nav.innerHTML=h;
    function set(){
      P.forEach(function(p){nav.querySelector('a[data-p="'+p[0]+'"]').href=p[2](encodeURIComponent(link(p[0])),encodeURIComponent(scope==="site"?"King Maki Lisk: the whole record":title))});
      [].forEach.call(nav.querySelectorAll(".share-scope"),function(b){b.setAttribute("aria-pressed",b.getAttribute("data-s")===scope?"true":"false")});
    }
    nav.addEventListener("click",function(e){
      var t=e.target.closest("[data-s],[data-p]");if(!t)return;
      var out=nav.querySelector(".share-out");
      if(t.hasAttribute("data-s")){scope=t.getAttribute("data-s");set();out.textContent=scope==="site"?"The links now send the whole house.":"The links now send this page.";return}
      var name=t.getAttribute("data-p");count(name);
      if(name==="copy"){
        var u=link("copy");
        (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){out.textContent="Copied. Paste it anywhere."},function(){out.textContent=u});
      }else if(name==="phone"){navigator.share({title:title,url:link("phone")}).catch(function(){})}
    });
    set();
    var home=document.querySelector("main")||document.body;
    home.appendChild(nav);
    // The tally: everything counted everywhere, plus what our own counter has seen since the host log was read.
    var BASE=2642437,READ=Date.parse("2027-01-01T08:00:00Z"),tally=document.createElement("p");tally.className="grandtally";
    tally.innerHTML='<a href="/stats/"><span>Opened </span><b id="tally-n">'+BASE.toLocaleString("en-US")+'</b><span> times, everywhere, and counting</span></a>';
    home.appendChild(tally);
    if(location.hostname!=="localhost"&&location.hostname!=="127.0.0.1"&&!navigator.webdriver){
      var K="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFneXhmZm12dG5qZ3dkbnJwdmF6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc0NTgyMzYsImV4cCI6MjA3MzAzNDIzNn0.2qfHYdLZq-MfgcMEZD7bJLuF8ofMvCue3loAVvXFS4U";
      var read=function(){fetch("https://qgyxffmvtnjgwdnrpvaz.supabase.co/rest/v1/rpc/maki_site_stats",{method:"POST",headers:{apikey:K,Authorization:"Bearer "+K,"Content-Type":"application/json"},body:"{}"}).then(function(r){return r.json()}).then(function(d){if(d&&d.totals){var since=0;(d.hours||[]).forEach(function(x){if(Date.parse(x.t)>=READ)since+=x.views});var tv=(BASE+since).toLocaleString("en-US");document.getElementById("tally-n").textContent=tv;var pn=document.getElementById("pop-n");if(pn)pn.textContent=tv}}).catch(function(){})};
      read();setInterval(function(){if(!document.hidden)read()},60000);
    }
  }catch(e){}
})();

// Search, in the corner of every page. It stays put while the page scrolls and folds out when tapped.
(function(){
  try{
    if(location.pathname.indexOf("/search")===0)return;
    var st=document.createElement("style");
    st.textContent=".findit{position:fixed;left:max(12px,env(safe-area-inset-left,0px));bottom:max(12px,env(safe-area-inset-bottom,0px));z-index:21;font:inherit}.findit>button{min-width:48px;min-height:48px;border-radius:999px;border:3px solid #7fe7dc;background:#150a3a;color:#f4e9ff;font-size:1.3rem;cursor:pointer}.findit form{display:flex;gap:.4rem;align-items:center;padding:.4rem;border:3px solid #7fe7dc;border-radius:999px;background:#150a3a}.findit input{width:min(62vw,17rem);min-height:44px;font-size:16px;padding:0 .8rem;border-radius:999px;border:2px solid #a78bfa;background:#0d0626;color:#f4e9ff}.findit form button{min-height:44px;min-width:44px;border-radius:999px;border:0;background:#b6f24a;color:#150a3a;font-weight:700;padding:0 .9rem;cursor:pointer}.findit :focus-visible{outline:3px solid #b6f24a;outline-offset:2px}.findit [hidden]{display:none}";
    document.head.appendChild(st);
    var d=document.createElement("div");d.className="findit";d.setAttribute("role","search");
    d.innerHTML='<button type="button" aria-expanded="false" aria-controls="findit-form" aria-label="Search this site">\uD83D\uDD0D</button><form id="findit-form" action="/search/" method="get" hidden><label for="findit-q" style="position:absolute;left:-999em">Search this site</label><input id="findit-q" name="q" type="search" placeholder="Search the whole house" enterkeyhint="search" autocomplete="off"><button type="submit">Go</button><button type="button" class="findit-x" aria-label="Close search">\u2715</button></form>';
    document.body.appendChild(d);
    var b=d.firstChild,f=d.querySelector("form"),q=d.querySelector("input");
    function open_(on){f.hidden=!on;b.hidden=on;b.setAttribute("aria-expanded",on?"true":"false");if(on)q.focus();else b.focus()}
    b.addEventListener("click",function(){open_(true)});
    d.querySelector(".findit-x").addEventListener("click",function(){open_(false)});
    d.addEventListener("keydown",function(e){if(e.key==="Escape"&&!f.hidden)open_(false)});
    f.addEventListener("submit",function(e){if(!q.value.trim()){e.preventDefault();q.focus()}});
  }catch(e){}
})();

// Players wait their turn. A player inside a shut drawer has data-src and no src, so it asks its host for
// nothing until the drawer opens. A brass door (a.door[data-embed]) becomes its player when it is tapped,
// and with no script it is still a plain link to the video.
(function(){
  try{
    function wake(box){[].forEach.call(box.querySelectorAll("iframe[data-src]"),function(f){
      for(var d=f.parentElement;d;d=d.parentElement)if(d.tagName==="DETAILS"&&!d.open)return;
      f.src=f.getAttribute("data-src");f.removeAttribute("data-src");
    })}
    document.addEventListener("toggle",function(e){if(e.target&&e.target.tagName==="DETAILS"&&e.target.open)wake(e.target)},true);
    wake(document);
    document.addEventListener("click",function(e){
      var a=e.target.closest&&e.target.closest("a.door[data-embed]");
      if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      var f=document.createElement("iframe"),u=a.getAttribute("data-embed");
      f.title=a.getAttribute("data-title")||a.textContent;
      f.allow="autoplay; "+(a.getAttribute("data-allow")||"fullscreen; encrypted-media");
      f.allowFullscreen=true;f.referrerPolicy="strict-origin-when-cross-origin";
      f.src=u+(u.indexOf("?")<0?"?":"&")+"autoplay=1";
      a.parentNode.replaceChild(f,a);f.focus();
    });
  }catch(e){}
})();

// A link to a drawer opens it, and every drawer it sits in.
(function(){
  try{
    function show(){var e=location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)));if(!e)return;for(var d=e;d;d=d.parentElement)if(d.tagName==="DETAILS")d.open=true;if(e.closest("details"))e.scrollIntoView()}
    addEventListener("hashchange",show);show();
    document.addEventListener("click",function(x){var a=x.target.closest&&x.target.closest('a[href^="#"]');if(a&&a.getAttribute("href")===location.hash)show()});
  }catch(e){}
})();
