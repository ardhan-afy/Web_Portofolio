(() => {
  const root = document.documentElement;
  const intro = document.getElementById("intro");
  const sky = document.getElementById("sky");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const enabled = () => !reduced.matches && !root.classList.contains("motion-off");
  let finished = false;
  function dismiss() {
    if (finished) return;
    finished = true;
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
        intro.querySelector("small").textContent = "Ardhan";
        setTimeout(dismiss,160);
      }
    }
    requestAnimationFrame(progress);
    setTimeout(dismiss,3000);
    for (const event of ["pointerdown","keydown","wheel"]) {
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
