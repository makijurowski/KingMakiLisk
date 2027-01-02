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
    var BASE=2685534,READ=Date.parse("2027-01-01T20:00:00Z"),tally=document.createElement("p");tally.className="grandtally";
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
    st.textContent=".tongue{position:fixed;right:max(12px,env(safe-area-inset-right,0px));bottom:max(12px,env(safe-area-inset-bottom,0px));z-index:21;display:flex;align-items:center;justify-content:center;gap:.4rem;min-width:48px;min-height:48px;max-width:min(60vw,16rem);padding:0 .7rem;border-radius:999px;border:3px solid #7fe7dc;background:#150a3a;color:#f4e9ff;font-size:1rem;line-height:1.1;direction:ltr}.tongue:focus-within{outline:3px solid #ffd479;outline-offset:2px}.tongue select{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:16px}.tongue small{display:block;font-size:.7rem}.tongue-out{position:fixed;right:12px;bottom:72px;z-index:21;max-width:min(80vw,20rem);padding:.6rem .9rem;border-radius:12px;background:#150a3a;color:#f4e9ff;border:2px solid #ffd479}.tongue-out:empty{display:none}.tongue-out a{color:#ffd479;font-weight:700;display:inline-block;padding:.6rem 0}body>.skiptranslate,iframe.skiptranslate,.goog-te-banner-frame{display:none!important}body{top:0!important}html[dir=rtl] .skip:not(:focus),html[dir=rtl] .findit label{left:auto!important;right:-9999px!important}html[dir=rtl] body{overflow-x:clip}html[dir=rtl] .co-rows>*{padding-left:0!important;padding-right:1rem}html[dir=rtl] .co-rows>*::before,html[dir=rtl] .legend li::before{left:auto;right:0}html[dir=rtl] .bars,html[dir=rtl] svg,html[dir=rtl] table{direction:ltr}@media print{.tongue,.tongue-out{display:none}}";
    document.head.appendChild(st);
    var d=document.createElement("div");d.className="tongue notranslate";d.setAttribute("translate","no");
    var face=document.createElement("span");face.setAttribute("aria-hidden","true");face.textContent="\u6587A";d.appendChild(face);
    var word=now?name[now]:(!en&&mine?name[mine]:"");
    if(word){var w=document.createElement("span");w.setAttribute("aria-hidden","true");w.textContent=word;if(now){var g=document.createElement("small");g.textContent="Google Translate";w.appendChild(g)}d.appendChild(w)}
    var s=document.createElement("select");s.setAttribute("aria-label","Read this page in another language, translated by Google");
    function add(v,t){var o=document.createElement("option");o.value=v;o.textContent=t;o.lang=v?(TAG[v]||v):"en";s.appendChild(o)}
    add("","English, the original");if(mine)add(mine,name[mine]);
    LIST.slice().sort(function(a,b){return a[1].localeCompare(b[1])}).forEach(function(l){if(l[0]!==mine)add(l[0],l[1])});
    s.value=now;d.appendChild(s);document.body.appendChild(d);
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
    var st=document.createElement("style");st.textContent="[data-k]{font-size:0!important}[data-k]::before{content:attr(data-k);font-size:var(--kf)}[data-k].exact{font-size:var(--kf)!important}[data-k].exact::before{content:none}";document.head.appendChild(st);
    all();var wait;new MutationObserver(function(list){if(!list.some(function(x){return x.type==="childList"||x.type==="characterData"}))return;clearTimeout(wait);wait=setTimeout(all,30)}).observe(document.body,{childList:true,characterData:true,subtree:true});
    var wide=innerWidth,turn;addEventListener("resize",function(){if(innerWidth===wide)return;wide=innerWidth;clearTimeout(turn);turn=setTimeout(function(){[].forEach.call(document.querySelectorAll("[data-k]"),function(e){e.removeAttribute("data-k");e.removeAttribute("title");e.style.removeProperty("--kf")});all()},30)});
    document.addEventListener("click",function(e){var k=e.target.closest&&e.target.closest("[data-k]");if(k&&!k.closest("a,summary"))k.classList.toggle("exact")});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go();
})();
