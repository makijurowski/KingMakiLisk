// The fight-back kit: a letter builder and a log. Everything typed here stays in this browser. Nothing is sent anywhere.
(function(){
  var f=document.getElementById("kit-form"),log=document.getElementById("log-form");if(!f||!log)return;
  var $=function(id){return document.getElementById(id);},KEY="maki-kit-log";
  var today=new Date().toLocaleDateString("en-US",{weekday:"long",year:"numeric",month:"long",day:"numeric"});
  function letter(){
    var to=f.to.value.trim()||"[who did it]",what=f.what.value.trim()||"[what they did, with the day and the hour]",want=f.want.value.trim()||"[the one thing you want]",by=f.by.value.trim()||"[a day two weeks from now]",me=f.me.value.trim()||"[your name]";
    return "Subject: Formal notice, and a demand that you keep every record\n\n"+today+"\n\nTo "+to+",\n\nThis is formal notice. Here is what happened:\n\n"+what+"\n\nHere is what I want, in writing, by "+by+":\n\n"+want+"\n\nFrom today, keep every record you have about me and about this. That means emails, messages, call recordings, case notes, drafts, logs, deleted items and backups. Do not delete, edit or overwrite any of it, and tell everybody who works on this to do the same.\n\nPlease confirm in writing that you received this, who is handling it, and the date I will hear back. If you do not answer, I will say that you did not.\n\n"+me;
  }
  function draw(){$("kit-letter").value=letter();}
  f.addEventListener("input",draw);f.addEventListener("submit",function(e){e.preventDefault();});draw();
  function copy(text,out){
    var ok=function(){out.textContent="Copied. Go get them.";},no=function(){out.textContent="Your browser will not let us copy. Press and hold the words to take them.";};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(ok,no);else no();
  }
  $("kit-copy").addEventListener("click",function(){copy($("kit-letter").value,$("kit-out"));});
  $("kit-mail").addEventListener("click",function(){
    var t=$("kit-letter").value,cut=t.indexOf("\n\n"),s=t.slice(0,cut).replace(/^Subject: /,"");
    location.href="mailto:?subject="+encodeURIComponent(s)+"&body="+encodeURIComponent(t.slice(cut+2));
  });
  var rows=[];try{rows=JSON.parse(localStorage.getItem(KEY))||[];}catch(e){}
  function keep(){try{localStorage.setItem(KEY,JSON.stringify(rows));return true;}catch(e){$("log-out").textContent="This browser will not save. Copy your log before you leave.";return false;}}
  function line(r){return r.when.replace("T"," at ")+" | "+r.who+" | "+r.what+(r.proof?" | Proof: "+r.proof:"");}
  function list(){
    var ol=$("log-list");ol.textContent="";
    rows.sort(function(a,b){return a.when<b.when?-1:1;});
    rows.forEach(function(r,i){
      var li=document.createElement("li"),b=document.createElement("button");li.textContent=line(r)+" ";
      b.type="button";b.textContent="Take it off";b.setAttribute("aria-label","Take off: "+r.what);
      b.addEventListener("click",function(){rows.splice(i,1);if(keep())$("log-out").textContent="Gone.";list();});li.appendChild(b);ol.appendChild(li);
    });
    $("log-copy").hidden=$("log-wipe").hidden=!rows.length;
  }
  log.addEventListener("submit",function(e){
    e.preventDefault();
    if(!log.when.value||!log.what.value.trim()){$("log-out").textContent="Give it a time and say what happened.";return;}
    rows.push({when:log.when.value,who:log.who.value.trim()||"Nobody named",what:log.what.value.trim(),proof:log.proof.value.trim()});
    if(keep())$("log-out").textContent="Written down.";log.reset();list();
  });
  $("log-copy").addEventListener("click",function(){copy(rows.map(line).join("\n"),$("log-out"));});
  $("log-wipe").addEventListener("click",function(){rows=[];try{localStorage.removeItem(KEY);}catch(e){}list();$("log-out").textContent="Wiped off this phone.";});
  list();
})();
