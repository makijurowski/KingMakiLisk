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
    (document.querySelector("main")||document.body).appendChild(nav);
  }catch(e){}
})();
