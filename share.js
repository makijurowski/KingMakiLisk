// The rainbow: every heading, every bold word and every link to a company or a person gets the next color in line. Dark text on paper gets the deep set, and dark text on a tile that already has a color is left alone.
(function(){
  try{
    var n={h:1,b:4},todo=[];
    document.querySelectorAll("h2,h3,h4,summary,b,strong,main a[href]").forEach(function(e){
      var bold=/^(A|B|STRONG)$/.test(e.tagName);
      if(e.closest("nav,button,svg,h1,.bars")||(bold&&(e.closest("h2,h3,h4,summary")||(e.tagName!=="A"&&e.closest("a.co"))))||!e.textContent.trim())return;
      // A link in the body of the page: a word in a sentence or a line in a list. Buttons, cards, footnote marks and menus keep their own looks.
      if(e.tagName==="A"){var st=getComputedStyle(e);if(st.display.indexOf("inline")<0&&!e.closest(".co-rows")||/flex|grid/.test(st.display)||!/rgba\(0, 0, 0, 0\)|transparent/.test(st.backgroundColor)||e.closest("sup,.back,form,.pills,.jump,.jobs,.share")||e.classList.contains("back")||e.querySelector("img,svg,b,div,h3,i,span:not(.who)"))return}
      if(e.id==="writing"||e.id==="deadland"||e.closest(".why,.kudos,ol.hits,.kills,.ppl,.bigask,.knocks,.when"))return;
      var c=(getComputedStyle(e.tagName==="A"?e.parentElement:e).color.match(/[\d.]+/g)||[255,255,255]).map(Number);
      var dark=.299*c[0]+.587*c[1]+.114*c[2]<110;
      if(dark&&!e.closest(".paper"))return;
      todo.push([e,bold?"b":"h",dark]);
    });
    todo.forEach(function(t){var k=t[1];if(t[0].tagName==="A")t[0].classList.add("ln");t[0].classList.add("rb"+(n[k]++%7));if(t[2])t[0].classList.add("ink")});
    // King Maki, Friday, January 1st, 2027, 6:51 PM Pacific: the title inside a colored box is the color of the box. Read every edge first, then paint.
    var paint=[];
    document.querySelectorAll("main li,main li>a,main a.card,main li>details").forEach(function(e){
      if(e.closest("nav,.paper,.share,form,.typed"))return;
      var c=getComputedStyle(e),edge=null;
      ["Left","Top"].some(function(s){if(parseFloat(c["border"+s+"Width"])>=2&&c["border"+s+"Style"]==="solid"){edge=c["border"+s+"Color"];return true}});
      if(!edge)return;
      var m=edge.match(/[\d.]+/g).map(Number),hi=Math.max(m[0],m[1],m[2]);
      if((m.length>3&&m[3]<.6)||hi<150||hi-Math.min(m[0],m[1],m[2])<40)return;
      var x=e.querySelector("b,strong,h3,h4,summary")||(e.tagName==="A"?e:e.querySelector("a"));
      if(x&&x.textContent.trim()&&!/rgba\(0, 0, 0, 0\)/.test(getComputedStyle(x).color))paint.push([x,edge]);
    });
    paint.forEach(function(q){q[0].style.setProperty("color",q[1],"important")});
  }catch(e){}
})();
// The bar along the bottom of every page: back, search, the ticker, one share button, and the languages in the corner.
// Maki, Friday, January 1st, 2027, 9:34 PM and 9:37 PM Pacific.
var DOCK=(function(){
  try{
    var st=document.createElement("style");
    st.textContent=":root{--dock:calc(51px + env(safe-area-inset-bottom,0px))}body{padding-bottom:var(--dock)!important}html{scroll-padding-bottom:var(--dock)}.dock{position:fixed;left:0;right:0;bottom:0;z-index:9980;height:var(--dock);box-sizing:border-box;display:flex;align-items:stretch;direction:ltr;padding:0 env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);background:#0d0626;border-top:3px solid #b6f24a;border-image:linear-gradient(90deg,#ff6fb5,#ff9e6b,#ffd86b,#b6f24a,#5fe3d6,#7db8ff,#b79bff) 1;color:#f4e9ff;font-size:1rem;line-height:1.2}.dock [hidden]{display:none!important}.dock-b{flex:none;box-sizing:border-box;width:48px;min-height:48px;display:flex;align-items:center;justify-content:center;border:0;background:none;color:#f4e9ff;padding:0;margin:0;cursor:pointer}.dock-b svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}.dock-b:hover,.dock-b[aria-expanded=true]{color:#b6f24a}.dock :focus-visible{outline:3px solid #ffd479;outline-offset:-3px}.dock .tick{flex:1 1 0;min-width:0;overflow:hidden;display:flex;align-items:center;-webkit-mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent);mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent)}.tick-run{display:flex;width:max-content;animation:tick-go var(--t,120s) linear infinite}.dock .tick:hover .tick-run,.dock .tick:focus-within .tick-run,.dock .tick:active .tick-run,.tick-run.held{animation-play-state:paused}.dock .tick ul{display:flex;list-style:none;margin:0;padding:0}.dock .tick li{margin:0;padding:0;white-space:nowrap}.dock .tick a{display:flex;align-items:center;min-height:48px;padding:0 1.1rem;font-weight:800;text-decoration:none;color:#ff8fc6}.dock .tick li:nth-child(7n+2) a{color:#ff9e6b}.dock .tick li:nth-child(7n+3) a{color:#ffd86b}.dock .tick li:nth-child(7n+4) a{color:#b6f24a}.dock .tick li:nth-child(7n+5) a{color:#5fe3d6}.dock .tick li:nth-child(7n+6) a{color:#7db8ff}.dock .tick li:nth-child(7n) a{color:#b79bff}.dock .tick a:hover{text-decoration:underline}@keyframes tick-go{to{transform:translateX(-50%)}}@media(prefers-reduced-motion:reduce){.dock .tick{overflow-x:auto;scrollbar-width:none}.tick-run{animation:none}.dock .tick ul+ul{display:none}}.dock-box{position:absolute;right:max(8px,env(safe-area-inset-right,0px));bottom:calc(var(--dock) + 5px);width:min(calc(100vw - 16px),22rem);box-sizing:border-box;padding:.9rem 1rem;border:2px solid #7fe7dc;border-radius:14px;background:#150a3a;color:#f4e9ff;box-shadow:0 8px 34px #000c;overflow-wrap:anywhere}.dock-box ul{list-style:none;margin:0;padding:0}.dock-box li{display:flex;justify-content:space-between;gap:1rem;padding:.35rem 0;margin:0}.dock-box li b{text-align:right;color:#b6f24a}.dock-box a{display:flex;align-items:center;min-height:48px;color:#ffd479;font-weight:800}.dock-room i{position:absolute;right:9px;top:10px;width:10px;height:10px;border-radius:50%;background:#b6f24a;border:2px solid #0d0626}.dock-room{position:relative}.totop{bottom:calc(var(--dock) + 10px)!important}.goblin-dock{bottom:calc(var(--dock) + 10px)!important}@media print{.dock{display:none}body{padding-bottom:0!important}}";
    document.head.appendChild(st);
    var d=document.createElement("div"),slot={};d.className="dock";d.setAttribute("role","region");d.setAttribute("aria-label","Tools and headlines");
    ["back","find","tick","room","share","tongue"].forEach(function(k){var s=document.createElement("div");s.style.display="contents";slot[k]=s;d.appendChild(s)});
    document.body.appendChild(d);
    // Back is the browser's own back, to wherever the reader really was. With nowhere to go back to, it goes home.
    if(location.pathname!=="/"&&location.pathname!=="/index.html"){
      var b=document.createElement("button");b.type="button";b.className="dock-b dock-back";b.setAttribute("aria-label","Back");
      b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>';
      b.addEventListener("click",function(){if(history.length>1)history.back();else location.href="/"});
      slot.back.appendChild(b);
    }
    // Who is here and when the house last changed: one icon, and the rest is in the box it opens.
    var rb=document.createElement("button"),box=document.createElement("div");rb.type="button";rb.className="dock-b dock-room";rb.setAttribute("aria-label","Who is reading, and when this was updated");rb.setAttribute("aria-expanded","false");rb.setAttribute("aria-controls","room-box");
    rb.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2 12s3.600-6.500 10-6.500S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="2.800"/></svg><i aria-hidden="true"></i>';
    box.id="room-box";box.className="dock-box";box.hidden=true;
    box.innerHTML='<ul><li><span>Readers this hour</span><b id="room-hour">counting</b></li><li><span>Readers today</span><b id="room-today">counting</b></li><li><span>Last page opened</span><b id="room-last">counting</b></li><li><span>Site updated</span><b id="room-fresh"></b></li></ul><a href="/stats/">See who is in the room</a>';
    var fold=function(on){box.hidden=!on;rb.setAttribute("aria-expanded",on?"true":"false")};
    rb.addEventListener("click",function(){fold(box.hidden)});
    document.addEventListener("click",function(e){if(!box.hidden&&!slot.room.contains(e.target))fold(false)});
    document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!box.hidden){fold(false);rb.focus()}});
    slot.room.appendChild(rb);slot.room.appendChild(box);
    slot.ago=function(t){var m=Math.max(0,Math.round((Date.now()-Date.parse(t))/60000));return m<1?"just now":m<60?m+(m===1?" minute ago":" minutes ago"):m<1440?Math.round(m/60)+(Math.round(m/60)===1?" hour ago":" hours ago"):Math.round(m/1440)+(Math.round(m/1440)===1?" day ago":" days ago")};
    fetch("/data/updated.json").then(function(r){return r.json()}).then(function(u){document.getElementById("room-fresh").textContent=slot.ago(u.at)}).catch(function(){});
    fetch("/data/headlines.json").then(function(r){return r.json()}).then(function(j){
      var t=document.createElement("div"),run=document.createElement("div"),u=document.createElement("ul");
      t.className="tick";t.setAttribute("role","region");t.setAttribute("aria-label","Latest headlines");run.className="tick-run";
      j.headlines.forEach(function(h){var l=document.createElement("li"),a=document.createElement("a");a.href=h[0];a.textContent=h[1];l.appendChild(a);u.appendChild(l)});
      var two=u.cloneNode(true);two.setAttribute("aria-hidden","true");[].forEach.call(two.querySelectorAll("a"),function(a){a.tabIndex=-1});
      run.appendChild(u);run.appendChild(two);t.appendChild(run);slot.tick.appendChild(t);
      run.style.setProperty("--t",Math.round(u.scrollWidth/55)+"s");
      // A finger on the ticker holds it still, long enough to read and tap.
      var hold;t.addEventListener("touchstart",function(){clearTimeout(hold);run.classList.add("held")},{passive:true});
      t.addEventListener("touchend",function(){hold=setTimeout(function(){run.classList.remove("held")},3000)},{passive:true});
      t.addEventListener("focusin",function(){t.scrollLeft=0});
    }).catch(function(){});
    return slot;
  }catch(e){return{}}
})();

// Pass it on. One share button in the bar at the bottom of every page: this page, or the whole house, to any platform.
// Each link carries ?from=share-<platform>, so the visitors page can show who arrived by a shared link,
// and each tap is counted, by platform and page, with nothing about the person but the random visitor id.
(function(){
  try{
    var SITE="https://maki-lisk.vercel.app",here=SITE+location.pathname;
    var title=(document.querySelector('meta[property="og:title"]')||{}).content||document.title;
    var scope="page",home=document.querySelector("main")||document.body;
    function count(name){
      if(location.hostname==="localhost"||location.hostname==="127.0.0.1"||navigator.webdriver)return;
      var v="";try{v=localStorage.getItem("ml_v")||""}catch(e){}
      var note=JSON.stringify({k:"share",v:v,p:location.pathname,pl:name,sc:scope});
      if(!(navigator.sendBeacon&&navigator.sendBeacon("/api/hit",note)))fetch("/api/hit",{method:"POST",body:note,keepalive:true}).catch(function(){});
    }
    var sb=document.createElement("button"),said=document.createElement("output"),gone;sb.type="button";sb.className="dock-b dock-share";sb.setAttribute("aria-label","Share");
    sb.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 15V3M7 8l5-5 5 5M5 12v8h14v-8"/></svg>';
    said.className="dock-box share-out";said.setAttribute("role","status");said.hidden=true;
    function say(t){said.textContent=t;said.hidden=false;clearTimeout(gone);gone=setTimeout(function(){said.hidden=true},4000)}
    // The phone's own share sheet, or the computer's. A browser without one copies the link instead.
    sb.addEventListener("click",function(){
      if(navigator.share){count("phone");navigator.share({title:title,url:here+"?from=share-phone"}).catch(function(){});return}
      var u=here+"?from=share-copy";count("copy");
      (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){say("Link copied. Paste it anywhere.")},function(){say(u)});
    });
    DOCK.share.appendChild(sb);DOCK.share.appendChild(said);
    // The tally: everything counted everywhere, plus what our own counter has seen since the host log was read.
    var BASE=2689534,READ=Date.parse("2027-01-01T20:00:00Z"),tally=document.createElement("p");tally.className="grandtally";
    tally.innerHTML='<a href="/stats/"><span>Opened </span><b id="tally-n">'+BASE.toLocaleString("en-US")+'</b><span> times, everywhere, and counting</span></a>';
    home.appendChild(tally);
    if(location.hostname!=="localhost"&&location.hostname!=="127.0.0.1"&&!navigator.webdriver){
      var K="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFneXhmZm12dG5qZ3dkbnJwdmF6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc0NTgyMzYsImV4cCI6MjA3MzAzNDIzNn0.2qfHYdLZq-MfgcMEZD7bJLuF8ofMvCue3loAVvXFS4U";
      var read=function(){fetch("https://qgyxffmvtnjgwdnrpvaz.supabase.co/rest/v1/rpc/maki_site_stats",{method:"POST",headers:{apikey:K,Authorization:"Bearer "+K,"Content-Type":"application/json"},body:"{}"}).then(function(r){return r.json()}).then(function(d){if(d&&d.totals){var hs=d.hours||[],hr=hs[hs.length-1],now=Date.parse(d.now);document.getElementById("room-hour").textContent=hr&&now-Date.parse(hr.t)<36e5?hr.visitors.toLocaleString("en-US"):"0";document.getElementById("room-today").textContent=d.totals.today.visitors.toLocaleString("en-US");document.getElementById("room-last").textContent=DOCK.ago(d.last);var since=0;(d.hours||[]).forEach(function(x){if(Date.parse(x.t)>=READ)since+=x.views});var tv=(BASE+since).toLocaleString("en-US");document.getElementById("tally-n").textContent=tv;var pn=document.getElementById("pop-n");if(pn)pn.textContent=tv}}).catch(function(){})};
      read();setInterval(function(){if(!document.hidden)read()},60000);
    }
  }catch(e){}
})();

// Search, in the bar. On a phone it folds out over the bar when tapped; on a wide screen the box is always open.
(function(){
  try{
    if(location.pathname.indexOf("/search")===0)return;
    var st=document.createElement("style");
    st.textContent=".findit{flex:none;display:flex;font:inherit}.findit form{position:absolute;inset:0 0 env(safe-area-inset-bottom,0px) 0;z-index:2;display:flex;gap:.3rem;align-items:center;padding:0 .4rem;background:#0d0626}.findit input{flex:1;min-width:0;height:40px;box-sizing:border-box;font-family:inherit;font-size:16px;padding:0 .9rem;border-radius:999px;border:2px solid #7fe7dc;background:#150a3a;color:#f4e9ff}.findit form button{min-height:48px;min-width:48px;border:0;background:none;color:#b6f24a;font:inherit;font-weight:800;cursor:pointer}@media(min-width:900px){.findit.wide form{position:static;padding:0 .5rem}.findit.wide input{width:15rem;flex:none}.findit.wide .findit-x{display:none}}";
    document.head.appendChild(st);
    var d=document.createElement("div");d.className="findit";d.setAttribute("role","search");
    d.innerHTML='<button type="button" class="dock-b" aria-expanded="false" aria-controls="findit-form" aria-label="Search this site"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.500 15.500L21 21"/></svg></button><form id="findit-form" action="/search/" method="get" hidden><label for="findit-q" style="position:absolute;left:-999em">Search this site</label><input id="findit-q" name="q" type="search" placeholder="Search the whole house" enterkeyhint="search" autocomplete="off"><button type="submit">Go</button><button type="button" class="findit-x" aria-label="Close search">\u2715</button></form>';
    DOCK.find.appendChild(d);
    var b=d.firstChild,f=d.querySelector("form"),q=d.querySelector("input");
    function open_(on){f.hidden=!on;b.hidden=on;b.setAttribute("aria-expanded",on?"true":"false");if(on)q.focus();else b.focus()}
    // On a wide screen the box is simply there.
    var mq=matchMedia("(min-width:900px)"),lay=function(){d.classList.toggle("wide",mq.matches);f.hidden=!mq.matches;b.hidden=mq.matches};
    lay();if(mq.addEventListener)mq.addEventListener("change",lay);
    b.addEventListener("click",function(){open_(true)});
    d.querySelector(".findit-x").addEventListener("click",function(){open_(false)});
    d.addEventListener("keydown",function(e){if(e.key==="Escape"&&!f.hidden&&!mq.matches)open_(false)});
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

// Every page, in the reader's own language. The button in the bottom right corner opens a list of languages,
// each in its own name. Google Translate does the words, and nothing loads from Google until a language is picked.
// The choice is kept in the reader's own browser and follows them from page to page. A link can carry it: ?lang=es.
(function(){
  try{
    var LIST="af:Afrikaans|sq:Shqip|am:አማርኛ|ar:العربية|hy:Հայերեն|as:অসমীয়া|ay:Aymar aru|az:Azərbaycanca|bm:Bamanankan|eu:Euskara|be:Беларуская|bn:বাংলা|bho:भोजपुरी|bs:Bosanski|bg:Български|ca:Català|ceb:Cebuano|ny:Chichewa|zh-CN:简体中文|zh-TW:繁體中文|co:Corsu|hr:Hrvatski|cs:Čeština|da:Dansk|dv:ދިވެހި|nl:Nederlands|eo:Esperanto|et:Eesti|ee:Eʋegbe|tl:Filipino|fi:Suomi|fr:Français|fy:Frysk|gl:Galego|ka:ქართული|de:Deutsch|el:Ελληνικά|gn:Avañe'ẽ|gu:ગુજરાતી|ht:Kreyòl ayisyen|ha:Hausa|haw:ʻŌlelo Hawaiʻi|iw:עברית|hi:हिन्दी|hmn:Hmoob|hu:Magyar|is:Íslenska|ig:Igbo|ilo:Ilokano|id:Bahasa Indonesia|ga:Gaeilge|it:Italiano|ja:日本語|jw:Basa Jawa|kn:ಕನ್ನಡ|kk:Қазақша|km:ខ្មែរ|rw:Kinyarwanda|gom:कोंकणी|ko:한국어|kri:Krio|ku:Kurmancî|ckb:کوردیی ناوەندی|ky:Кыргызча|lo:ລາວ|la:Latina|lv:Latviešu|ln:Lingála|lt:Lietuvių|lg:Luganda|lb:Lëtzebuergesch|mk:Македонски|mai:मैथिली|mg:Malagasy|ms:Bahasa Melayu|ml:മലയാളം|mt:Malti|mi:Te Reo Māori|mr:मराठी|lus:Mizo ṭawng|mn:Монгол|my:မြန်မာ|ne:नेपाली|no:Norsk|or:ଓଡ଼ିଆ|om:Afaan Oromoo|ps:پښتو|fa:فارسی|pl:Polski|pt:Português|pa:ਪੰਜਾਬੀ|qu:Runasimi|ro:Română|ru:Русский|sm:Gagana Samoa|sa:संस्कृतम्|gd:Gàidhlig|nso:Sepedi|sr:Српски|st:Sesotho|sn:Shona|sd:سنڌي|si:සිංහල|sk:Slovenčina|sl:Slovenščina|so:Soomaali|es:Español|su:Basa Sunda|sw:Kiswahili|sv:Svenska|tg:Тоҷикӣ|ta:தமிழ்|tt:Татарча|te:తెలుగు|th:ไทย|ti:ትግርኛ|ts:Xitsonga|tr:Türkçe|tk:Türkmençe|ak:Twi|uk:Українська|ur:اردو|ug:ئۇيغۇرچە|uz:Oʻzbekcha|vi:Tiếng Việt|cy:Cymraeg|xh:isiXhosa|yi:ייִדיש|yo:Yorùbá|zu:isiZulu".split("|").map(function(x){var i=x.indexOf(":");return[x.slice(0,i),x.slice(i+1)]});
    var SITE="https://maki-lisk.vercel.app",RTL=/^(ar|iw|fa|ur|ps|sd|ug|yi|ckb|dv)$/,TAG={iw:"he",jw:"jv",tl:"fil"},root=document.documentElement,name={},code={};
    LIST.forEach(function(l){name[l[0]]=l[1];code[l[0].toLowerCase()]=l[0];code[(TAG[l[0]]||l[0]).toLowerCase()]=l[0]});
    function known(t){t=(t||"").toLowerCase();if(/^zh/.test(t))return/tw|hk|mo|hant/.test(t)?"zh-TW":"zh-CN";if(/^n[bn]\b/.test(t))return"no";return code[t]||code[t.split("-")[0]]||""}
    function cookie(v){["",";domain="+location.hostname].forEach(function(d){document.cookie="googtrans=;path=/;max-age=0"+d});if(v)document.cookie="googtrans=/en/"+v+";path=/;max-age=31536000;samesite=lax"}
    function keep(v){try{if(v)localStorage.setItem("ml_lang",v);else localStorage.removeItem("ml_lang")}catch(e){}cookie(v)}
    var now="",asked=new URLSearchParams(location.search).get("lang");
    if(asked!==null){now=known(asked);keep(now)}
    else{try{now=known(localStorage.getItem("ml_lang"))}catch(e){}cookie(now)}
    var mine=known((navigator.languages||[navigator.language||""])[0]),en=/^en/i.test(navigator.language||"en");
    var st=document.createElement("style");
    st.textContent=".tongue{position:relative;flex:none;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:.35rem;min-width:48px;min-height:48px;max-width:7.5rem;padding:0 .5rem;color:#7fe7dc;font-size:1rem;font-weight:800;line-height:1.05;direction:ltr;overflow:hidden}.tongue:focus-within{outline:3px solid #ffd479;outline-offset:-3px}.tongue select{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:16px}.tongue small{display:block;font-size:.7rem}.tongue-out{position:fixed;right:12px;bottom:calc(var(--dock) + 10px);z-index:21;max-width:min(80vw,20rem);padding:.6rem .9rem;border-radius:12px;background:#150a3a;color:#f4e9ff;border:2px solid #ffd479}.tongue-out:empty{display:none}.tongue-out a{color:#ffd479;font-weight:700;display:inline-block;padding:.6rem 0}body>.skiptranslate,iframe.skiptranslate,.goog-te-banner-frame{display:none!important}body{top:0!important}html[dir=rtl] .skip:not(:focus),html[dir=rtl] .findit label{left:auto!important;right:-9999px!important}html[dir=rtl] body{overflow-x:clip}html[dir=rtl] .co-rows>*{padding-left:0!important;padding-right:1rem}html[dir=rtl] .co-rows>*::before,html[dir=rtl] .legend li::before{left:auto;right:0}html[dir=rtl] .bars,html[dir=rtl] svg,html[dir=rtl] table{direction:ltr}@media print{.tongue,.tongue-out{display:none}}";
    document.head.appendChild(st);
    var d=document.createElement("div");d.className="tongue notranslate";d.setAttribute("translate","no");
    var face=document.createElement("span");face.setAttribute("aria-hidden","true");face.textContent="\u6587A";d.appendChild(face);
    var word=now?name[now]:(!en&&mine?name[mine]:"");
    if(word){var w=document.createElement("span");w.setAttribute("aria-hidden","true");w.textContent=word;if(now){var g=document.createElement("small");g.textContent="Google Translate";w.appendChild(g)}d.appendChild(w)}
    var s=document.createElement("select");s.setAttribute("aria-label","Read this page in another language, translated by Google");
    function add(v,t){var o=document.createElement("option");o.value=v;o.textContent=t;o.lang=v?(TAG[v]||v):"en";s.appendChild(o)}
    add("","English, the original");if(mine)add(mine,name[mine]);
    LIST.slice().sort(function(a,b){return a[1].localeCompare(b[1])}).forEach(function(l){if(l[0]!==mine)add(l[0],l[1])});
    s.value=now;d.appendChild(s);DOCK.tongue.appendChild(d);
    var out=document.createElement("output");out.className="tongue-out notranslate";out.setAttribute("role","status");document.body.appendChild(out);
    s.addEventListener("change",function(){
      keep(s.value);
      var u=new URL(location.href);if(u.searchParams.has("lang")){u.searchParams.delete("lang");history.replaceState(null,"",u.href)}
      location.reload();
    });
    if(!now)return;
    // Company names and code stay as they are. Everything else is translated.
    [].forEach.call(document.querySelectorAll("a.co,code,pre"),function(e){e.classList.add("notranslate")});
    var box=document.createElement("div");box.id="google_translate_element";box.hidden=true;document.body.appendChild(box);
    function done(){return/translated-(ltr|rtl)/.test(root.className)}
    function dress(){if(!done())return;var t=TAG[now]||now;if(root.lang!==t)root.lang=t;root.dir=RTL.test(now)?"rtl":"ltr"}
    new MutationObserver(dress).observe(root,{attributes:true,attributeFilter:["class"]});
    window.googleTranslateElementInit=function(){new google.translate.TranslateElement({pageLanguage:"en",autoDisplay:false},"google_translate_element");dress()};
    // If Google's script is blocked or asleep, the same page is one tap away as Google's own translated copy.
    function sorry(){if(done()||out.firstChild)return;out.textContent="Google Translate did not answer, so this page is still in English. ";var l=document.createElement("a");l.href="https://translate.google.com/translate?sl=en&tl="+encodeURIComponent(now)+"&u="+encodeURIComponent(SITE+location.pathname);l.textContent="Open it in "+name[now]+" on Google instead.";out.appendChild(l)}
    var j=document.createElement("script");j.src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";j.onerror=sorry;document.head.appendChild(j);
    setTimeout(sorry,15000);
  }catch(e){}
})();

// An emoji in front of a line is decoration. Screen readers skip it; eyes still get it.
(function(){
  function hush(){
    var all=document.querySelectorAll("main li,main summary,main h2,main h3,main h4,main p,main a,main b"),re;
    try{re=new RegExp("^\\s*((?:[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u200d\\ufe0f\\p{Emoji_Modifier}])+)","u");}catch(e){return;}
    for(var i=0;i<all.length;i++){
      var n=all[i].firstChild;if(!n||n.nodeType!==3)continue;
      var m=re.exec(n.nodeValue);if(!m||n.nodeValue.trim()===m[1]&&!n.nextSibling)continue;
      var rest=n.splitText(m[0].length),s=document.createElement("span");
      s.className="emo";s.setAttribute("aria-hidden","true");s.style.display="contents";rest.parentNode.insertBefore(s,rest);s.appendChild(n);
    }
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",hush);else hush();
})();

// Big numbers are short to look at: 15.4K, 2.69M, $9.18B. The exact one is still in the page, in the tooltip, and under a tap.
(function(){
  var TILES=".popcard b,#tally-n,ol.chart b,ul.tiles b,.tiles b,ul.barkey b,ul.bars b,ul.ppl b,ul.stats b,div.mini b,a>b,ul.split-by b",RE=/^(\u2248 )?(\$?)(\d{1,3}(?:,\d{3})+)(?:\.\d+)?(\+?)$/;
  function short(v){var t=function(x,d){return String(+x.toFixed(d))};return v>=1e9?t(v/1e9,2)+"B":v>=1e6?t(v/1e6,2)+"M":v>=99950?Math.round(v/1e3)+"K":t(v/1e3,1)+"K"}
  function put(e){
    var full=e.textContent.trim(),m=RE.exec(full),v=m&&Number(m[3].replace(/,/g,"")),least=e.closest(".split-by")?1e3:e.matches(TILES)?1e4:1e6;
    if(!m||v<least||e.closest("ol.bill,blockquote,.letter,.said,.paper")){if(e.hasAttribute("data-k")){e.removeAttribute("data-k");e.removeAttribute("title")}return}
    var k=(m[1]||"")+m[2]+short(v)+m[4];if(e.getAttribute("data-k")===k&&e.title===full)return;
    if(!e.hasAttribute("data-k"))e.style.setProperty("--kf",getComputedStyle(e).fontSize);
    e.setAttribute("data-k",k);e.title=full;
  }
  function all(){
    [].forEach.call(document.querySelectorAll(TILES+",main b,main strong"),put);
    [].forEach.call(document.querySelectorAll("main figure svg text"),function(t){var m=RE.exec(t.textContent.trim());if(!m||t.querySelector("title"))return;var v=Number(m[3].replace(/,/g,""));if(v<1e4)return;var full=t.textContent.trim();t.textContent=m[2]+short(v);var n=document.createElementNS("http://www.w3.org/2000/svg","title");n.textContent=full;t.appendChild(n)});
  }
  function go(){
    var st=document.createElement("style");st.textContent="[data-k][data-k][data-k]{font-size:0!important}[data-k]::before{content:attr(data-k);font-size:var(--kf)}[data-k][data-k][data-k].exact{font-size:var(--kf)!important}[data-k].exact::before{content:none}";document.head.appendChild(st);
    all();var wait;new MutationObserver(function(list){if(!list.some(function(x){return x.type==="childList"||x.type==="characterData"}))return;clearTimeout(wait);wait=setTimeout(all,30)}).observe(document.body,{childList:true,characterData:true,subtree:true});
    var wide=innerWidth,turn;addEventListener("resize",function(){if(innerWidth===wide)return;wide=innerWidth;clearTimeout(turn);turn=setTimeout(function(){[].forEach.call(document.querySelectorAll("[data-k]"),function(e){e.removeAttribute("data-k");e.removeAttribute("title");e.style.removeProperty("--kf")});all()},30)});
    document.addEventListener("click",function(e){var k=e.target.closest&&e.target.closest("[data-k]");if(k&&!k.closest("a,summary"))k.classList.toggle("exact")});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go();
})();
