// The list sign-up. One copy, used by every page.
// The form says where it lives with data-source, so the list knows which door you used.
// Every form asks for one thing: an email.
(function(){
  var URL_="https://qgyxffmvtnjgwdnrpvaz.supabase.co/rest/v1/maki_email_list";
  var KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFneXhmZm12dG5qZ3dkbnJwdmF6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc0NTgyMzYsImV4cCI6MjA3MzAzNDIzNn0.2qfHYdLZq-MfgcMEZD7bJLuF8ofMvCue3loAVvXFS4U";
  var form=document.getElementById("join-form");
  if(!form)return;
  window.joinReady=true;
  var out=document.getElementById("join-out"),go=document.getElementById("join-go");
  // A trap for robots: a field no person can see. Anything typed in it means a robot filled the form.
  var trap=document.createElement("textarea");trap.name="website";trap.tabIndex=-1;trap.autocomplete="off";trap.hidden=true;trap.setAttribute("aria-hidden","true");form.appendChild(trap);
  form.addEventListener("submit",function(e){
    e.preventDefault();
    if(trap.value){form.reset();out.textContent="You are on it. Forever. Welcome to the full room.";return;}
    var email=form.email.value.trim().toLowerCase();
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){out.textContent="That is not an email address. Try one with an @ in it.";form.email.focus();return;}
    var row={email:email,agreed_never_leaving:true,source:form.getAttribute("data-source")||"maki-lisk"};
    go.disabled=true;out.textContent="Adding you...";
    fetch(URL_,{method:"POST",headers:{"apikey":KEY,"Authorization":"Bearer "+KEY,"Content-Type":"application/json","Prefer":"return=minimal"},
      body:JSON.stringify(row)})
    .then(function(r){
      if(r.status===201||r.status===409){form.reset();out.textContent="You are on it. Forever. Welcome to the full room.";}
      else{out.textContent="The list did not take that just now, so you are not on it yet. Try again in a minute.";}
    })
    .catch(function(){out.textContent="The list could not be reached, so you are not on it yet. Check your connection and try again.";})
    .then(function(){go.disabled=false;});
  });
})();
