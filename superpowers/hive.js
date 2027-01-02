// The hive at the top of the page. Every hexagon is a real story on this page, in the color of its section, wired to the Queen in the middle.
// Read from the headings, so a new story grows its own cell. Plain WebGL, no library. Glowing additive points, curved axons, pulses that ride
// them and a wave from wherever you tap: the methods the public three.js neuron demos use, written small for a phone.
// Maki, Friday, January 1st, 2027, 9:41 PM Pacific.
(function(){
  var fig=document.getElementById("hive-map");if(!fig)return;
  var cv=fig.querySelector("canvas"),card=fig.querySelector(".cell-card"),small=card.querySelector("small"),big=card.querySelector("b"),btn=fig.querySelector(".hive-stop");
  var gl=cv.getContext("webgl",{alpha:true,antialias:true,premultipliedAlpha:false});if(!gl){fig.hidden=true;return}
  var C=[[1,.44,.71],[1,.62,.42],[1,.85,.42],[.71,.95,.29],[.37,.89,.84],[.49,.72,1],[.72,.61,1]];
  function words(h){var c=h.cloneNode(true);[].forEach.call(c.querySelectorAll("sup"),function(s){s.remove()});return c.textContent.replace(/\s+/g," ").trim()}
  // Sections and their stories, straight off the page.
  var secs=[],all=document.querySelectorAll("main h2[id],main h3[id]");
  [].forEach.call(all,function(h){if(h.id==="notes"||h.id==="coming")return;if(h.tagName==="H2")secs.push({id:h.id,t:words(h),s:[]});else if(secs.length)secs[secs.length-1].s.push({id:h.id,t:words(h)})});
  secs=secs.filter(function(s){return s.s.length});
  var seed=7;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
  function norm(a){var l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}
  function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
  function fib(i,n){var y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),p=i*2.399963;return[Math.cos(p)*r,y,Math.sin(p)*r]}
  // A brain: two halves, a groove down the middle, folds on top, flat underneath.
  function brain(d,k){var s=d[0]<0?-1:1,f=1+.055*Math.sin(11*d[1]+5*Math.sin(6*d[2])+s)+.03*Math.sin(17*d[2]+9*d[0]),g=Math.exp(-Math.pow(d[0]/.13,2))*.17*Math.max(0,d[1]+.35);
    var y=d[1]*.84;if(y<-.42)y=-.42+(y+.42)*.35;return[(d[0]*.86+s*.045)*f*k,(y*f-g)*k,d[2]*1.06*f*k]}
  var P=[],L=[],B=[],cells=[];
  function pt(p,c,size,kind,id){P.push(p[0],p[1],p[2],c[0],c[1],c[2],size,kind,rnd()*6.28,id)}
  function ln(p,c,t,a,s){L.push(p[0],p[1],p[2],c[0],c[1],c[2],t,a,s)}
  var N=innerWidth<700?1150:1300,grey=[.55,.45,1],pos=[],i,j;
  for(i=0;i<N;i++){var d0=fib(i,N);d0=norm([d0[0]+(rnd()-.5)*.09,d0[1]+(rnd()-.5)*.09,d0[2]+(rnd()-.5)*.09]);pos.push(brain(d0,i%4?1:.45+rnd()*.45))}
  // Every small neuron wears the color of the section it sits nearest to.
  var mid=secs.map(function(s,k){return fib(k,secs.length)});
  function near(p){var q=norm(p),b=-2,w=0;mid.forEach(function(m,k){var x=q[0]*m[0]+q[1]*m[1]+q[2]*m[2];if(x>b){b=x;w=k}});return C[w%7]}
  pos.forEach(function(p){var c=near(p),m=.85;pt(p,[c[0]*m+grey[0]*.3,c[1]*m+grey[1]*.3,c[2]*m+grey[2]*.3],(innerWidth<700?.02:.013)+rnd()*.018,0,-1)});
  for(i=0;i<N;i++){var best=[[9,0],[9,0],[9,0]];for(j=0;j<N;j++)if(j!==i){var x=pos[i][0]-pos[j][0],y=pos[i][1]-pos[j][1],z=pos[i][2]-pos[j][2],q=x*x+y*y+z*z;if(q<best[2][0]){best[2]=[q,j];best.sort(function(a,b){return a[0]-b[0]})}}
    best.forEach(function(b){if(b[0]<.05&&(i<b[1]||rnd()<.3)){var c=near(pos[i]),sd=rnd()*6.28;ln(pos[i],c,0,.34,sd);ln(pos[b[1]],c,1,.34,sd)}})}
  // Honeycomb: each section is a patch of cells on the surface, laid out in rings.
  var ring=[[0,0]];for(var r=1;r<5;r++){var a=r,b=0,step=[[0,-1],[-1,0],[-1,1],[0,1],[1,0],[1,-1]];b=0;a=r;[[-1,1],[-1,0],[0,-1],[1,-1],[1,0],[0,1]].forEach(function(s){for(var k=0;k<r;k++){ring.push([a,b]);a+=s[0];b+=s[1]}})}
  secs.forEach(function(s,k){var m=mid[k],u=norm(cross(m,Math.abs(m[1])>.9?[1,0,0]:[0,1,0])),v=cross(m,u),c=C[k%7],hub=brain(m,.52);pt(hub,c,.07,0,-1);
    s.s.forEach(function(st,n){var h=ring[n%ring.length],ox=(h[0]+h[1]/2)*.17,oy=h[1]*.147,d=norm([m[0]+u[0]*ox+v[0]*oy,m[1]+u[1]*ox+v[1]*oy,m[2]+u[2]*ox+v[2]*oy]),p=brain(d,1.13),id=cells.length,sd=rnd();
      cells.push({p:p,id:st.id,t:st.t,s:s.t,c:c});pt(p,c,.105,1,id);
      var q=[hub[0]*1.05+(rnd()-.5)*.3,hub[1]*1.05+(rnd()-.5)*.3,hub[2]*1.05+(rnd()-.5)*.3],was=null;
      for(var t=0;t<=16;t++){var w=t/16,e=[0,1,2].map(function(z){return 2*w*(1-w)*q[z]+w*w*p[z]});if(was){ln(was,c,(t-1)/16,.36,sd*6.28);ln(e,c,w,.36,sd*6.28)}was=e}
      for(var g=0;g<7;g++)B.push(q[0],q[1],q[2],p[0],p[1],p[2],c[0],c[1],c[2],sd,g,id)})});
  pt([0,0,0],[1,.8,.3],.62,2,-1);
  var HEAD="precision highp float;uniform float uT,uF,uA,uH;uniform vec2 uR;uniform vec4 uW[4];"+
    "vec3 turn(vec3 p){float c=cos(uR.x),s=sin(uR.x);p=vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);c=cos(uR.y);s=sin(uR.y);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}"+
    "float wave(vec3 p){float w=0.;for(int i=0;i<4;i++){float d=uT-uW[i].w;if(d>0.&&d<4.){float x=(distance(p,uW[i].xyz)-d*.95)*6.5;w+=exp(-x*x)*exp(-d*.75);}}return w;}"+
    "vec4 cam(vec3 q){float z=3.5-q.z;return vec4(q.x*uF/uA,q.y*uF,0.,z);}";
  var FADE="float fog=smoothstep(4.75,2.5,gl_Position.w);";
  function prog(vs,fs){var p=gl.createProgram();[[gl.VERTEX_SHADER,HEAD+vs],[gl.FRAGMENT_SHADER,"precision highp float;"+fs]].forEach(function(x){var s=gl.createShader(x[0]);gl.shaderSource(s,x[1]);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));gl.attachShader(p,s)});gl.linkProgram(p);return p}
  var pP=prog("attribute vec3 p,c;attribute vec4 m;uniform float uOn;varying vec3 vC;varying vec2 vK;void main(){vec3 q=turn(p);gl_Position=cam(q);"+FADE+"float w=wave(p),on=step(.5,1.-abs(m.w-uOn))*step(0.,m.w),b=.75+.25*sin(uT*1.7+m.z);float s=m.x*(1.+w*1.3+on*(.75+.15*sin(uT*5.)));if(m.y>1.5)s*=1.+.08*sin(uT*2.2);gl_PointSize=max(2.,s*uH*uF*1.9/gl_Position.w);vC=(c*b+w*(c*.7+.15)+on*.4)*(m.y>1.5?1.:(.16+.84*fog));vK=vec2(m.y,uT+m.z);}",
    "varying vec3 vC;varying vec2 vK;float hex(vec2 p){p=abs(p);return max(p.x*.866+p.y*.5,p.y);}void main(){vec2 u=gl_PointCoord*2.-1.;float r=length(u),a;if(vK.x<.5){a=pow(max(0.,1.-r),2.2)*1.5;}else if(vK.x<1.5){float h=hex(u);a=smoothstep(.06,0.,abs(h-.62))*1.1+smoothstep(.62,.0,h)*.5+pow(max(0.,1.-r),2.)*.45;}else{float h=hex(u),g=fract(vK.y*.35);a=pow(max(0.,1.-r),3.)*1.6+smoothstep(.02,0.,abs(h-.2))*.8+smoothstep(.02,0.,abs(h-.2-g*.6))*(1.-g)*.7;}gl_FragColor=vec4(vC,a);}");
  var pL=prog("attribute vec3 p,c;attribute vec3 m;varying vec4 vC;void main(){vec3 q=turn(p);gl_Position=cam(q);"+FADE+"float w=wave(p),d=m.x-fract(uT*.22+m.z);vC=vec4(c+w*.2,(m.y*(.3+.7*fog))*(.5+w*1.5+.9*exp(-d*d*40.)));}","varying vec4 vC;void main(){gl_FragColor=vC;}");
  var pB=prog("attribute vec3 q0,p1,c;attribute vec3 m;uniform float uOn;varying vec4 vC;void main(){float on=step(.5,1.-abs(m.z-uOn)),t=fract(uT*(.2+on*.35)+m.x)-m.y*.016,k=step(0.,t);t=max(t,0.);vec3 p=2.*t*(1.-t)*q0+t*t*p1,q=turn(p);gl_Position=cam(q);"+FADE+"gl_PointSize=max(2.,(.042-.004*m.y)*(1.+on)*uH*uF*1.9/gl_Position.w);vC=vec4(mix(vec3(1.),c,.5+m.y*.09),k*(1.-m.y/7.)*(.2+.8*fog)*(.3+.7*smoothstep(.05,.5,t)));}","varying vec4 vC;void main(){float r=length(gl_PointCoord*2.-1.);gl_FragColor=vec4(vC.rgb,vC.a*pow(max(0.,1.-r),2.)*1.4);}");
  function buf(a){var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);return b}
  var bP=buf(P),bL=buf(L),bB=buf(B);
  var still=matchMedia("(prefers-reduced-motion:reduce)").matches,run=!still,seen=true,T=0,last=0,rx=.5,ry=.28,vx=.16,on=0,next=0,F=2.35,W=1,H=1,waves=[[0,0,0,.2],[0,0,0,-9],[0,0,0,-9],[0,0,0,-9]],wn=1;
  function size(){var r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=Math.round(W*d);cv.height=Math.round(H*d);F=2.1*Math.min(1,W/H*1.12)}
  function spin(p){var c=Math.cos(rx),s=Math.sin(rx),x=c*p[0]+s*p[2],z=c*p[2]-s*p[0],y=p[1];c=Math.cos(ry);s=Math.sin(ry);return[x,c*y-s*z,s*y+c*z]}
  function spot(p){var q=spin(p),z=3.5-q[2];return[(q[0]*F/(W/H)/z*.5+.5)*W,(.5-q[1]*F/z*.5)*H,q[2]]}
  function burst(p){waves[wn]=[p[0],p[1],p[2],T];wn=(wn+1)%4}
  function pick(k,loud){on=k;var c=cells[k];small.textContent=c.s;big.textContent=c.t;card.href="#"+c.id;card.style.setProperty("--k","rgb("+c.c.map(function(x){return Math.round(x*255)}).join(",")+")");if(loud)burst(c.p);next=T+4.2}
  function draw(){
    gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE);
    var flat=[].concat.apply([],waves);
    [[pL,bL,9,gl.LINES,L.length/9,[["p",3],["c",3],["m",3]]],[pP,bP,10,gl.POINTS,P.length/10,[["p",3],["c",3],["m",4]]],[pB,bB,12,gl.POINTS,B.length/12,[["q0",3],["p1",3],["c",3],["m",3]]]].forEach(function(x){
      var p=x[0],o=0;gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,x[1]);for(var k=0;k<5;k++)gl.disableVertexAttribArray(k);
      x[5].forEach(function(a){var l=gl.getAttribLocation(p,a[0]);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,a[1],gl.FLOAT,false,x[2]*4,o*4)}o+=a[1]});
      function u(n){return gl.getUniformLocation(p,n)}
      gl.uniform1f(u("uT"),T);gl.uniform1f(u("uF"),F);gl.uniform1f(u("uA"),W/H);gl.uniform1f(u("uH"),cv.height*.5);gl.uniform2f(u("uR"),rx,ry);gl.uniform4fv(u("uW"),flat);gl.uniform1f(u("uOn"),on);
      gl.drawArrays(x[3],0,x[4])});
  }
  function loop(now){if(!run||!seen||document.hidden){last=0;return}var dt=last?Math.min(.05,(now-last)/1000):.016;last=now;T+=dt;if(!held){rx+=vx*dt;vx+=(.16*(vx<0?-1:1)-vx)*dt*1.5}
    // The Queen calls on whoever is facing you.
    if(T>next){var front=[];cells.forEach(function(c,k){if(k!==on&&spin(c.p)[2]>.45)front.push(k)});pick(front.length?front[Math.floor(Math.random()*front.length)]:(on+1)%cells.length,true);if(Math.random()<.5)burst([0,0,0])}
    draw();requestAnimationFrame(loop)}
  function go(){if(run&&seen&&!document.hidden){last=0;requestAnimationFrame(loop)}}
  var held=null;
  cv.addEventListener("pointerdown",function(e){held={x:e.clientX,y:e.clientY,rx:rx,ry:ry,m:0,t:0};try{cv.setPointerCapture(e.pointerId)}catch(x){}});
  cv.addEventListener("pointermove",function(e){if(!held)return;var dx=e.clientX-held.x,dy=e.clientY-held.y;held.m=Math.max(held.m,Math.abs(dx)+Math.abs(dy));vx=(held.rx+dx*.008-rx)*18;rx=held.rx+dx*.008;if(e.pointerType==="mouse")ry=Math.max(-1.1,Math.min(1.1,held.ry+dy*.006));if(!run)draw()});
  cv.addEventListener("pointerup",function(e){if(!held)return;var tap=held.m<9;held=null;vx=Math.max(-2.5,Math.min(2.5,vx));if(!tap)return;
    var r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,b=1e9,w=-1;cells.forEach(function(c,k){var s=spot(c.p);if(s[2]<0)return;var q=Math.hypot(s[0]-x,s[1]-y);if(q<b){b=q;w=k}});if(w>=0&&b<70){vx=.05;pick(w,true);next=T+9}else burst([0,0,0]);if(!run)draw()});
  cv.addEventListener("pointercancel",function(){held=null});
  function face(){btn.setAttribute("aria-label",run?"Stop the hive":"Start the hive");btn.setAttribute("aria-pressed",run?"false":"true");btn.firstElementChild.innerHTML=run?'<path d="M8 5v14M16 5v14"/>':'<path d="M7 4l13 8-13 8z"/>'}
  btn.addEventListener("click",function(){run=!run;face();go()});
  document.addEventListener("visibilitychange",go);
  if("IntersectionObserver"in window)new IntersectionObserver(function(e){seen=e[0].isIntersecting;go()}).observe(cv);
  addEventListener("resize",function(){size();draw()});
  size();face();pick(Math.max(0,cells.findIndex(function(c){return c.id==="galaxy"})),false);T=still?1.1:0;next=T+3;draw();go();fig.setAttribute("data-cells",cells.length);
})();
