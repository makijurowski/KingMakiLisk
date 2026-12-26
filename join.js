// The list sign-up. One copy, used by the front door and every story page.
// The form says where it lives with data-source, so the list knows which door you used.
(function(){
  var URL_="https://qgyxffmvtnjgwdnrpvaz.supabase.co/rest/v1/maki_email_list";
  var KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFneXhmZm12dG5qZ3dkbnJwdmF6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc0NTgyMzYsImV4cCI6MjA3MzAzNDIzNn0.2qfHYdLZq-MfgcMEZD7bJLuF8ofMvCue3loAVvXFS4U";
  var form=document.getElementById("join-form");
  if(!form)return;
  window.joinReady=true;
  var out=document.getElementById("join-out"),go=document.getElementById("join-go");
  form.addEventListener("submit",function(e){
    e.preventDefault();
    var email=form.email.value.trim().toLowerCase();
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){out.textContent="That is not an email address. Try one with an @ in it.";form.email.focus();return;}
    go.disabled=true;out.textContent="Adding you...";
    fetch(URL_,{method:"POST",headers:{"apikey":KEY,"Authorization":"Bearer "+KEY,"Content-Type":"application/json","Prefer":"return=minimal"},
      body:JSON.stringify({email:email,agreed_never_leaving:true,source:form.getAttribute("data-source")||"maki-lisk"})})
    .then(function(r){
      if(r.status===201){form.reset();out.textContent="You are on it. Forever. Welcome to the full room.";}
      else if(r.status===409){out.textContent="You were already on it. There was never a way off.";}
      else{out.textContent="The list did not take that just now, so you are not on it yet. Try again in a minute.";}
    })
    .catch(function(){out.textContent="The list could not be reached, so you are not on it yet. Check your connection and try again.";})
    .then(function(){go.disabled=false;});
  });
})();
