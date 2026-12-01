/* Draw an original bridge elevation at the device's pixel density. */
window.drawBridge = function drawBridge(canvas) {
  if (!canvas) return;
  const box = canvas.getBoundingClientRect();
  if (!box.width || !box.height) return;
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(box.width * ratio);
  canvas.height = Math.round(box.height * ratio);
  const c = canvas.getContext('2d');
  if (!c) return;
  const W = 660, H = 240, scale = Math.min(box.width / W, box.height / H);
  c.scale(ratio, ratio);
  c.translate(box.width - W * scale, (box.height - H * scale) / 2);
  c.scale(scale, scale);
  const line = (pts, color, width = 1) => {
    c.beginPath(); pts.forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y));
    c.strokeStyle = color; c.lineWidth = width; c.stroke();
  };
  const poly = (pts,color) => {
    c.beginPath(); pts.forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y));
    c.closePath(); c.fillStyle=color; c.fill();
  };
  let seed=1807;
  const noise=()=>{seed=(seed*1664525+1013904223)>>>0; return seed/4294967296;};
  // A setting sun, distant ridgelines, and a thicket of fine technical hatching.
  c.save(); c.beginPath(); c.arc(447,72,38,0,Math.PI*2); c.clip();
  c.fillStyle='#ffac69'; c.fillRect(405,30,84,86);
  for(let y=65;y<114;y+=4) line([[402,y],[492,y]],'rgba(44,83,133,.35)',.7+(y-65)/60);
  c.restore();
  for(let layer=0;layer<3;layer++){
    const ridges=[]; const base=142+layer*15;
    for(let x=15;x<=695;x+=4) ridges.push([x,base-15*Math.sin(x/45+layer*3)-12*Math.sin(x/21+layer*2)-noise()*3]);
    poly([...ridges,[695,203],[15,203]],['#3864a2','#2f5993','#254b88'][layer]);
    line(ridges,'rgba(186,215,232,.28)',.8);
  }
  for (let i=0;i<160;i++){const x=80+noise()*600,y=181+noise()*48;line([[x,y],[x+3+noise()*18,y]],'rgba(154,209,239,.28)',.6+noise()*.45);}
  const proj=([x,y,z])=>[x+z*.76, y-z*.43-(x-80)*.105];
  const seg=(a,b,col,w)=>line([proj(a),proj(b)],col,w);
  const face=(p,col)=>poly(p.map(proj),col);
  const white='#d4e9ed',shade='#7eabca', dark='#5184b0';
  const height=x=>190-.004*(x-345);
  // Truss and deck converge from the lower left toward the far bank.
  for (const z of [17,0]){
    for(let x=86;x<639;x+=13) {
      seg([x,height(x),z],[x+13,height(x+13)+6,z],shade,.7);
      seg([x+13,height(x+13)+6,z],[x+13,height(x+13),z],shade,.7);
    }
    seg([78,190,z],[655,188,z],white,1.6);
    seg([78,196,z],[655,194,z],shade,1);
  }
  face([[76,189,0],[655,187,0],[655,187,17],[76,189,17]],'#84a6ba');
  seg([76,189,1],[656,187,1],white,1.7);
  seg([76,189,17],[656,187,17],white,1.1);
  const towers=[{x:277,top:45,spread:170},{x:487,top:83,spread:111}];
  for(const {x,top,spread} of towers){
    for(const z of [20,0]){
      const leg=(s)=>{
        const points=[[x+s*10,218,z],[x+s*9,178,z],[x+s*5,top+34,z],[x+s*3,top,z]];
        line(points.map(proj), z ? shade : white, z ? 2.2 : 3.1);
        seg([x+s*9,218,z],[x+s*4,top,z],shade,.7);
      };
      leg(-1);leg(1);
      seg([x-10,181,z],[x+10,181,z],white,2);
      seg([x-5,top+32,z],[x+5,top+32,z],shade,1);
      seg([x-3,top,z],[x+3,top,z],white,2.5);
      for(const direction of [-1,1]){
        for(let k=1;k<=12;k++){
          const end=x+direction*(15+spread*k/12);
          seg([x+direction*4,top+5+(12-k)*2.3,z],[end,height(end)-1,z],z?'rgba(153,190,212,.6)':'rgba(225,239,235,.9)',z?.65:.92);
        }
      }
    }
    for(const y of [top,top+29,177,212]){
      seg([x-5,y,0],[x-5,y,20],white,1.4); seg([x+5,y,0],[x+5,y,20],shade,1);
    }
    face([[x-14,215,-3],[x+13,215,-3],[x+13,219,21],[x-14,219,21]],dark);
    seg([x-13,215,-3],[x+13,215,-3],white,1);
  }
  // Survey alignment marks and birds keep the background legible at small sizes.
  for(const x of [103,554,619]){const y=x===103?75:42;line([[x-3,y],[x+3,y]],'#86aad0',.8);line([[x,y-3],[x,y+3]],'#86aad0',.8);}
  for(const [x,y] of [[360,48],[370,44],[542,64]])line([[x-4,y-1],[x,y+1],[x+4,y-2]],'#b5d1e2',.9);
};
