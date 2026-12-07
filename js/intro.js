(() => {
  const root = document.documentElement;
  const intro = document.getElementById("intro");
  const sky = document.getElementById("sky");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const enabled = () => !reduced.matches && !root.classList.contains("motion-off");
  let finished = false, opening = false;
  const animations = [];
  const ease = "cubic-bezier(.22,1,.36,1)";
  function play(node, frames, duration, delay = 0, easing = ease) {
    const animation = node.animate(frames, {duration, delay, easing, fill:"both"});
    animations.push(animation);
    return animation;
  }
  function reveal() {
    const brand = document.querySelector(".nav-inner .brand");
    if (!brand || !enabled() || scrollY > 8) return dismiss();
    opening = true;
    const rect = brand.getBoundingClientRect();
    const logo = brand.cloneNode(true);
    logo.removeAttribute("href");
    logo.removeAttribute("aria-label");
    logo.setAttribute("aria-hidden","true");
    Object.assign(logo.style,{position:"fixed",left:rect.left+"px",top:rect.top+"px",
      width:rect.width+"px",height:rect.height+"px",zIndex:201,pointerEvents:"none"});
    document.body.append(logo);
    const welcome = document.createElement("div");
    welcome.className = "intro-welcome";
    welcome.innerHTML = "Welcome to <em>my portfolio</em>";
    intro.append(welcome);
    const scale = Math.min(2.8,innerWidth*.68/rect.width);
    const center = "translate("+(innerWidth/2-rect.left-rect.width/2)+"px,"+
      (innerHeight/2-rect.top-rect.height/2)+"px) scale("+scale+")";
    play(intro.firstElementChild,[{opacity:1},{opacity:0,transform:"translateY(-20px)"}],250,140);
    play(welcome,[{opacity:0,clipPath:"inset(0 0 100% 0)"},{opacity:1,clipPath:"inset(0)",offset:.32},
      {opacity:1,offset:.75},{opacity:0,transform:"translateY(-14px)"}],920,360,"ease-in-out");
    play(logo,[{opacity:0,transform:center+" scale(.76)",clipPath:"inset(0 100% 0 0)"},
      {opacity:1,transform:center,clipPath:"inset(0)",offset:.28},
      {opacity:1,transform:center,offset:.52},{opacity:1,transform:"translate(0,0) scale(1)"}],
      1550,1230,"cubic-bezier(.65,0,.23,1)");
    const hideBrand = play(brand,[{opacity:0},{opacity:0}],2780);
    play(intro,[{opacity:1},{opacity:0}],440,2310);
    const stage = document.getElementById("lanyardStage");
    for(const part of stage.querySelectorAll(".strap,#badgeAnchor")) play(part,[{translate:"0 -"+stage.clientHeight+"px"},{translate:"0 0"}],690,2590,"cubic-bezier(.45,0,.7,1)");
    play(document.querySelector(".hero-copy"),[{opacity:0,transform:"translateY(24px)"},{opacity:1,transform:"none"}],660,2510);
    setTimeout(()=>{if(!finished){logo.remove();hideBrand.cancel();intro.hidden=true;}},2790);
    setTimeout(()=>{if(!finished){document.dispatchEvent(new Event("lanyardDrop"));dismiss();}},3280);
    function clear() {
      logo.remove();
      animations.forEach(a=>a.cancel());
    }
    document.addEventListener("introend",clear,{once:true});
  }
  function dismiss() {
    if (finished) return;
    finished = true;
    document.dispatchEvent(new Event("introend"));
    if (opening) intro.hidden = true;
    intro.classList.add("leaving");
    setTimeout(() => intro.remove(), 350);
  }

  // Interpolate only toward completed milestones. Never block a deep link.
  if (enabled() && !location.hash) {
    intro.hidden = false;
    const number = intro.querySelector("strong");
    const bar = intro.querySelector("i");
    const card = new Image();
    card.fetchPriority = "high";
    card.src = "assets/portrait/kartu-ardhan.webp";
    const ready = new Promise(resolve => addEventListener("DOMContentLoaded", resolve, {once:true}));
    const tasks = [document.fonts.load("800 48px Manrope"), card.decode(), ready];
    let done = 0, value = 0, last = performance.now();
    tasks.forEach(task => task.then(() => done++, () => done++));
    function progress(now) {
      if (finished) return;
      value = Math.min(done * 100 / tasks.length, value + Math.min(now-last,50) / 10);
      last = now;
      number.textContent = Math.floor(value);
      bar.style.transform = "scaleX(" + value / 100 + ")";
      if (value < 100) requestAnimationFrame(progress);
      else {
        reveal();
      }
    }
    requestAnimationFrame(progress);
    setTimeout(()=>{if(!opening) dismiss()},3000);
    setTimeout(dismiss,6500);
    addEventListener("resize",()=>{if(opening) dismiss()});
    for (const event of ["pointerdown","keydown","wheel","pagehide"]) {
      addEventListener(event,dismiss,{once:true,passive:true});
    }
  } else dismiss();

  const ctx = sky.getContext("2d");
  if (!ctx) return;
  let width, height, stars, frame, lastTime, time = 0, next = 1, trail;
  function resize() {
    width = innerWidth;
    height = innerHeight;
    const ratio = Math.min(devicePixelRatio,2);
    sky.width = width * ratio;
    sky.height = height * ratio;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    stars = Array.from({length:Math.min(108,Math.max(32,Math.round(width*height/14000)))},() => ({
      x:Math.random()*width,y:Math.random()*height,r:.45+Math.random()*1.05,
      phase:Math.random()*6.28,speed:4+Math.random()*10
    }));
  }
  function draw(now) {
    frame = requestAnimationFrame(draw);
    if (now-lastTime<30) return;
    const dt = Math.min(.06,(now-lastTime)/1000);
    lastTime = now;
    time += dt;
    ctx.clearRect(0,0,width,height);
    const light = root.dataset.theme === "light";
    ctx.fillStyle = light ? "#2452af" : "#d1e5ff";
    for (const s of stars) {
      s.y = (s.y+height-dt*s.speed)%height;
      s.x = (s.x+dt*s.speed*.28)%width;
      ctx.globalAlpha = (.45+.28*Math.sin(time*1.35+s.phase))*(light?.56:1);
      ctx.beginPath();
      ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
      ctx.fill();
    }
    if (time>=next) {
      trail = {x:width*(.04+Math.random()*.68),y:height*Math.random()*.7,start:time};
      next = time + 3 + Math.random()*3;
    }
    if (!trail || time-trail.start>1.3) return;
    const t = (time-trail.start)/1.3;
    const x = trail.x+t*250, y = trail.y+t*230;
    const gradient = ctx.createLinearGradient(x-100,y-92,x,y);
    gradient.addColorStop(0,"transparent");
    gradient.addColorStop(1,light?"#2452af":"#cee3ff");
    ctx.globalAlpha = Math.sin(Math.PI*t)*.52;
    ctx.strokeStyle = gradient;
    ctx.beginPath();ctx.moveTo(x-100,y-92);ctx.lineTo(x,y);ctx.stroke();
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (!enabled()) { dismiss();ctx.clearRect(0,0,width,height);return; }
    if (document.hidden) return;
    lastTime = performance.now();
    frame = requestAnimationFrame(draw);
  }
  resize();
  addEventListener("resize",resize);
  document.addEventListener("visibilitychange",sync);
  document.addEventListener("motionchange",sync);
  reduced.addEventListener("change",sync);
  sync();
})();
