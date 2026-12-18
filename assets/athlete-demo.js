(() => {
  'use strict';
  const canvas = document.querySelector('#athlete-demo');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = 480, H = 360, CYCLE = 5.6, RELEASE = 1.65, ARRIVE = 2.65;
  const mint = '#49f3b5', dull = '#386e5e', panel = '#101e19';
  // Head, far shoulder/elbow/wrist, near shoulder/elbow/wrist,
  // far hip/knee/ankle, near hip/knee/ankle. Art-directed demo poses,
  // not output from a real pose estimator.
  const poses = [
    [0, [[105,111],[94,138],[80,165],[113,169],[122,140],[148,166],[150,143],[96,212],[116,270],[90,311],[124,213],[150,271],[143,311]]],
    [.65, [[106,127],[94,151],[81,175],[120,180],[123,152],[149,179],[150,160],[94,228],[122,270],[90,311],[123,231],[157,275],[143,311]]],
    [1.22, [[108,101],[97,128],[111,144],[139,116],[126,128],[148,140],[150,105],[101,197],[109,255],[90,311],[128,198],[143,252],[143,311]]],
    [RELEASE, [[112,77],[101,105],[119,108],[143,81],[129,107],[147,84],[165,56],[105,170],[111,227],[105,286],[132,171],[139,225],[144,286]]],
    [2.1, [[116,81],[103,109],[119,119],[129,136],[132,110],[153,88],[171,62],[107,174],[111,231],[104,290],[135,175],[142,231],[144,290]]],
    [2.85, [[110,117],[97,145],[82,177],[104,203],[124,145],[141,175],[154,191],[99,220],[119,267],[90,311],[127,220],[154,270],[143,311]]],
    [3.5, [[105,111],[94,138],[80,173],[90,205],[122,140],[143,174],[152,200],[96,212],[116,270],[90,311],[124,213],[150,271],[143,311]]],
    [4.55, [[105,111],[94,138],[82,165],[113,169],[122,140],[148,166],[150,143],[96,212],[116,270],[90,311],[124,213],[150,271],[143,311]]],
    [CYCLE, [[105,111],[94,138],[80,165],[113,169],[122,140],[148,166],[150,143],[96,212],[116,270],[90,311],[124,213],[150,271],[143,311]]]
  ];
  const edges = [[1,2],[2,3],[4,5],[5,6],[1,4],[1,7],[4,10],[7,10],[7,8],[8,9],[10,11],[11,12]];
  const smooth = x => x*x*(3-2*x);
  const mix = (a,b,f) => a+(b-a)*f;
  function poseAt(t) {
    const i = poses.findIndex((p,j)=>j>0&&t<=p[0]);
    const [a,b] = i<1 ? [poses.at(-2),poses.at(-1)] : [poses[i-1],poses[i]];
    const f=smooth(Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))));
    return a[1].map((p,j)=>[mix(p[0],b[1][j][0],f),mix(p[1],b[1][j][1],f)]);
  }
  const release = [173,44], hoop = [388,116], HOOP_SHIFT = hoop[0]-256;
  const ARC_HEIGHT = 220;
  const BALL_NEAR_RADIUS = 12, BALL_RIM_RADIUS = 5.5;
  function ballRadius(t) {
    // Simulate perspective: the ball recedes toward the hoop, then stays at that depth.
    if(t<=RELEASE||t>=4.55) return BALL_NEAR_RADIUS;
    const u=Math.min(1,(t-RELEASE)/(ARRIVE-RELEASE));
    return mix(BALL_NEAR_RADIUS,BALL_RIM_RADIUS,u);
  }
  function trajectory(u) {
    return [mix(release[0],hoop[0],u),mix(release[1],hoop[1],u)-ARC_HEIGHT*u*(1-u)];
  }
  function ballAt(t,p) {
    if(t<=RELEASE) return {x:p[6][0]+8,y:p[6][1]-12,alpha:1};
    if(t<=ARRIVE){const b=trajectory((t-RELEASE)/(ARRIVE-RELEASE));return{x:b[0],y:b[1],alpha:1};}
    if(t<3.35){let u=(t-ARRIVE)/.7;return{x:hoop[0]+5*u,y:116+187*u*u,alpha:1};}
    if(t<4.2){let u=(t-3.35)/.85;return{x:hoop[0]+5+18*u,y:303-68*Math.sin(Math.PI*u),alpha:1-u};}
    if(t<4.55)return{x:0,y:0,alpha:0};
    return{x:p[6][0]+8,y:p[6][1]-12,alpha:Math.min(1,(t-4.55)/.4)};
  }
  const line=(a,b,color,width)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();};
  function dot(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
  function poly(points, fill, stroke, width=1) {
    ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);
    ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
  }
  function limb(p,a,b,c,width,color) {
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(...p[a]);ctx.lineTo(...p[b]);ctx.lineTo(...p[c]);ctx.stroke();
  }
  function draw(t) {
    const p=poseAt(t);const ball=ballAt(t,p);
    ctx.clearRect(0,0,W,H);
    ctx.lineCap='round';ctx.lineJoin='round';
    const g=ctx.createRadialGradient(132,170,12,220,180,310);g.addColorStop(0,'#1d352d');g.addColorStop(1,'#0c1814');
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    // Low-contrast training-space grid and court plane.
    ctx.strokeStyle='#203a30';ctx.lineWidth=.6;
    for(let x=20;x<W;x+=20){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
    for(let y=20;y<H;y+=20){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
    ctx.fillStyle='#0b1713';ctx.fillRect(0,321,W,39);
    for(let x=-240;x<W+240;x+=54)line([W/2+(x-W/2)*.48,321],[x,360],'#274239',.8);
    line([0,321],[W,321],'#45685a',1);
    for(let y of [332,348])line([0,y],[W,y],'#243f35',.7);
    // Backboard, hoop and net, at the far right of the wider court.
    ctx.save();ctx.translate(HOOP_SHIFT,0);
    line([275,65],[275,116],'#78998d',2);
    line([275,66],[287,66],'#395d50',1);
    ctx.strokeStyle='#75978c';ctx.lineWidth=1.3;ctx.strokeRect(261,80,14,31);
    for(let x=246;x<=266;x+=5)line([x,118],[253+(x-246)*.3,137],'#537568',.8);
    line([249,127],[264,127],'#537568',.8);line([253,137],[259,137],'#537568',.8);
    ctx.restore();
    // Dotted, simulated flight path.
    ctx.setLineDash([3,5]);ctx.strokeStyle='#6b947f';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(...release);
    for(let i=1;i<=32;i++)ctx.lineTo(...trajectory(i/32));
    ctx.stroke();ctx.setLineDash([]);
    if(t>=RELEASE&&t<=ARRIVE){let u=(t-RELEASE)/(ARRIVE-RELEASE);for(let j=1;j<=5;j++){const v=u-j*.045;if(v<0)continue;const q=trajectory(v);dot(q[0],q[1],2.8-j*.25,'rgba(73,243,181,'+(0.48-j*.07)+')');}}
    // Anonymous, featureless athlete. Wide rounded segments provide
    // a body silhouette underneath the visible inference skeleton.
    const ground=(p[9][0]+p[12][0])/2;
    ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(ground,319,44,7,0,0,Math.PI*2);ctx.fill();
    limb(p,7,8,9,16,'#394c47');limb(p,1,2,3,12,'#435751');
    line(p[9],[p[9][0]+17,p[9][1]+4],'#536961',10);
    limb(p,10,11,12,20,'#657b72');
    line(p[12],[p[12][0]+19,p[12][1]+4],'#8ba49a',11);
    const [sF,sN,hF,hN]=[p[1],p[4],p[7],p[10]];
    poly([[sF[0]-8,sF[1]-3],[sN[0]+8,sN[1]-2],[hN[0]+9,hN[1]+6],[hF[0]-8,hF[1]+6]],'#778d82','#93aa9e',1);
    poly([[hF[0]-8,hF[1]-9],[hN[0]+9,hN[1]-8],[hN[0]+11,hN[1]+16],[hF[0]-6,hF[1]+13]],'#435850',null);
    line(p[0],[(sF[0]+sN[0])/2,(sF[1]+sN[1])/2],'#81968b',13);
    ctx.fillStyle='#98ada3';ctx.beginPath();ctx.ellipse(p[0][0],p[0][1],15,19,-.14,0,2*Math.PI);ctx.fill();
    limb(p,4,5,6,13,'#9db4a8');dot(p[6][0],p[6][1],6,'#a9bfb3');
    // Tracker bounding box and joints, drawn on top.
    const xs=p.map(j=>j[0]),ys=p.map(j=>j[1]);
    const l=Math.min(...xs)-23,r=Math.max(...xs)+24,top=Math.min(...ys)-26,bottom=Math.max(...ys)+18;
    ctx.strokeStyle='rgba(73,243,181,.35)';ctx.lineWidth=.8;ctx.setLineDash([3,4]);ctx.strokeRect(l,top,r-l,bottom-top);ctx.setLineDash([]);
    for(const [x,y,sx,sy] of [[l,top,1,1],[r,top,-1,1],[l,bottom,1,-1],[r,bottom,-1,-1]]){
      line([x,y],[x+sx*10,y],mint,1.5);line([x,y],[x,y+sy*10],mint,1.5);
    }
    for(const [a,b] of edges)line(p[a],p[b],a===1||a===7||a===2||a===8?dull:mint,1.7);
    for(let i=0;i<p.length;i++){const [x,y]=p[i];dot(x,y,4.25,'#102c24');dot(x,y,2.6,mint);}
    if(ball.alpha>0){ctx.save();ctx.globalAlpha=ball.alpha;
      // Scale the complete ball (including its seams and glow) about its center.
      const scale=ballRadius(t)/8;
      ctx.translate(ball.x,ball.y);ctx.scale(scale,scale);
      dot(0,0,11,'rgba(250,176,104,.13)');dot(0,0,8,'#f5b36f');
      ctx.strokeStyle='#7b4b2e';ctx.lineWidth=.9;ctx.beginPath();ctx.arc(0,0,8,0,Math.PI*2);ctx.stroke();
      ctx.beginPath();ctx.moveTo(-8,0);ctx.quadraticCurveTo(0,-5,8,0);ctx.moveTo(0,-8);ctx.quadraticCurveTo(5,0,0,8);ctx.stroke();ctx.restore();
    }
    line([244+HOOP_SHIFT,116],[267+HOOP_SHIFT,116],'#e4a36c',2.5);
    // Compact technical overlay.
    ctx.font='600 9px system-ui,sans-serif';ctx.fillStyle='#a2c2b3';ctx.fillText('POSE / 13 POINTS',12,15);
    ctx.fillStyle=mint;ctx.fillText('●',12,30);ctx.fillStyle='#a2c2b3';ctx.fillText('TRACKING DEMO',23,30);
    return {p,ball};
  }
  const elbow = document.querySelector('#demo-elbow'), speed = document.querySelector('#demo-speed');
  const phase = document.querySelector('#demo-phase'), bars = [...document.querySelectorAll('.demo-trace i')];
  const toggle = document.querySelector('#demo-toggle');
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  let running=!mq.matches, frame=0, time=mq.matches?1.5:0, previous=null, lastMetrics=-1, inView=true;
  function metrics(t,p) {
    const a=p[4],b=p[5],c=p[6],u=[a[0]-b[0],a[1]-b[1]],v=[c[0]-b[0],c[1]-b[1]];
    const cos=(u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v));
    elbow.textContent=Math.round(Math.acos(Math.max(-1,Math.min(1,cos)))*180/Math.PI)+'°';
    if(t>RELEASE&&t<ARRIVE){const q=(t-RELEASE)/(ARRIVE-RELEASE);const dx=hoop[0]-release[0],dy=hoop[1]-release[1]-ARC_HEIGHT*(1-2*q);speed.textContent=(Math.hypot(dx,dy)*.055).toFixed(1);}
    else if(t<RELEASE){speed.textContent=(.4+2.8*Math.sin(Math.PI*t/RELEASE)**2).toFixed(1);}
    else speed.textContent='0.0';
    phase.textContent=t<.85?'Load':t<RELEASE?'Extend':t<ARRIVE?'Release':t<3.5?'Recover':'Reset';
    for(let i=0;i<bars.length;i++){
      const sample=(t-i*.12+CYCLE)%CYCLE,e=poseAt(sample),prior=poseAt((sample-.04+CYCLE)%CYCLE);
      const motion=Math.hypot(e[6][0]-prior[6][0],e[6][1]-prior[6][1]);
      bars[bars.length-1-i].style.height=Math.min(100,12+motion*10)+'%';
    }
  }
  function render(force=false) {
    const {p}=draw(time);
    if(force||lastMetrics<0||Math.abs(time-lastMetrics)>.09){metrics(time,p);lastMetrics=time;}
  }
  function tick(now) {
    frame=0;
    if(!running||!inView||document.hidden){previous=null;return;}
    if(previous!==null)time=(time+Math.min(.05,(now-previous)/1000))%CYCLE;
    previous=now;render();frame=requestAnimationFrame(tick);
  }
  function schedule(){
    if(running&&inView&&!document.hidden&&!frame)frame=requestAnimationFrame(tick);
    else if((!running||!inView||document.hidden)&&frame){cancelAnimationFrame(frame);frame=0;previous=null;}
  }
  function sync(){toggle.textContent=running?'Pause':'Play';toggle.setAttribute('aria-label',running?'Pause animated demonstration':'Play animated demonstration');schedule();}
  function size(){
    const dpr=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);render(true);
  }
  toggle.addEventListener('click',()=>{running=!running;previous=null;sync();});
  document.addEventListener('visibilitychange',schedule);
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;schedule();},{threshold:0}).observe(canvas);
  const changeMotion=()=>{if(mq.matches){running=false;time=1.5;render(true);}sync();};
  if(mq.addEventListener)mq.addEventListener('change',changeMotion);
  else if(mq.addListener)mq.addListener(changeMotion);
  toggle.hidden=false;size();sync();
})();
