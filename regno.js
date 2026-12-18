function buildRegno(THREE, opts = {}) {
  const T=THREE, group=new T.Group(), colliders=[], floors=[], pi=Math.PI;
  let seed=opts.seed??7241;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const wood=0x663827, oak=0xaa6536, stone=0xaaa19a, trim=0xe1cba6, dark=0x40313a,
    slate=0x354269, red=0xb43c36, gold=0xffbc47, glass=0xffcf72, cream=0xffe6af;
  const cube=new T.BoxGeometry(), ball=new T.DodecahedronGeometry(1), cache={}, batches={};
  const frame=new T.Object3D(), part=new T.Object3D(), matrix=new T.Matrix4(), normal=new T.Matrix3(), v=new T.Vector3(), color=new T.Color();
  function at(x=0,y=0,z=0,a=0){frame.position.set(x,y,z);frame.rotation.y=a;frame.updateMatrix()}
  function put(g,c,x,y,z,w,h,d,ry=0,rz=0,rx=0,key=c===glass?'light':'solid'){
    const b=batches[key]??={p:[],n:[],c:[],i:[]}, start=b.p.length/3;
    part.position.set(x,y,z);part.scale.set(w,h,d);part.rotation.set(rx,ry,rz,'YXZ');part.updateMatrix();
    matrix.multiplyMatrices(frame.matrix,part.matrix);normal.getNormalMatrix(matrix);color.set(c);
    const {position,normal:n}=g.attributes;
    for(let i=0;i<position.count;i++){
      v.fromBufferAttribute(position,i).applyMatrix4(matrix);b.p.push(v.x,v.y,v.z);
      v.fromBufferAttribute(n,i).applyNormalMatrix(normal);b.n.push(v.x,v.y,v.z);
      b.c.push(color.r,color.g,color.b);
    }
    if(g.index) for(const i of g.index.array)b.i.push(start+i);
    else for(let i=0;i<position.count;i++)b.i.push(start+i);
  }
  const box=(c,...a)=>put(cube,c,...a);
  function cyl(c,x,y,z,r,h,t=r,n=10){
    const k=[t/r,n];put(cache[k]??=new T.CylinderGeometry(t/r,1,1,n),c,x,y,z,r,h,r);
  }
  const blob=(c,x,y,z,r,h=r,d=r)=>put(ball,c,x,y,z,r,h,d,rand()*6);
  const rect=(x,z,w,d,top)=>({c:false,x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,top});
  const circle=(x,z,r,top)=>colliders.push({c:true,x,z,r,top});
  function slope(x,z,width,length,rise,base=0,uz=-1){
    floors.push({...rect(x,z+uz*length/2,width,length,base+rise),ramp:{x,z,ux:0,uz,length,width,rise}});
  }
  // Segmento orientato lungo X
  function segment(x,z,X,Z){
    at((x+X)/2,0,(z+Z)/2,Math.atan2(z-Z,X-x));return Math.hypot(X-x,Z-z);
  }
  const outline=[[-6,-2.7],[-29,-5],[-48,-17],[-55,-45],[-49,-75],[-33,-101],[0,-106],[33,-101],[49,-75],[55,-45],[48,-17],[29,-5],[6,-2.7]];
  const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)));
  if(!opts.noBase)put(new T.ExtrudeGeometry(shape,{depth:1.6,bevelEnabled:false}),0x79aa45,0,-1.6,0,1,1,1,0,0,-pi/2);
  box(0x79aa45,0,-.8,-1.5,12,1.6,3);
  function road(x,z,X,Z,w){
    const l=segment(x,z,X,Z);
    box(0xe4c18c,0,.013,0,l,.03,w);
    for(let i=0;i<l*2;i++)box(rand()<.5?0xcfa77a:0xf6d9a1,(rand()-.5)*l,.032,(rand()-.5)*w,.12+rand()*.32,.012,.16,rand());
    at();
  }
  road(0,0,0,-68,6);road(-37,-31,37,-31,4);road(-32,-61,32,-61,4);
  for(const x of [-21,21]){road(x,-14,x,x<0?-42:-70,3.8);if(x<0)road(x,-54,x,-70,3.8)};
  cyl(0xd9b481,0,.018,-31,14,.04,14,24);
  for(let i=0;i<40;i++)box(trim,12*Math.sin(i*pi/20),.05,-31+12*Math.cos(i*pi/20),1.78,.04,.36,i*pi/20);
  // Ruscello e attraversamenti
  for(let i=-13;i<13;i++){
    const f=x=>-48+1.6*Math.sin(x*pi/12),x=i*4;
    const l=segment(x,f(x),x+4,f(x+4));
    put(cube,0x329eaf,0,.054,0,l+1.12,.025,5,0,0,0,'water');
    for(let j=0;j<5;j++){
      const s=j%2?1:-1;
      blob(0x809684,rand()*4-2,.11,s*2.6,.3+rand()*.45,.28,.45);
      put(cube,0x90e1d8,rand()*4-2,.082,rand()*4-2,.25+rand(),.015,.07,0,0,0,'foam');
    }
  }
  at();
  for(const x of [0,21]){
    const z=-48+1.6*Math.sin(x*pi/12);
    floors.push(rect(x,z,5,4,.85));box(stone,x,.42,z,5.8,.86,4);
    for(const s of [-1,1]){
      slope(x,z+s*6,5,4,.85,0,-s);
      box(stone,x,.32,z+s*4,5.8,.22,4.1,0,0,s*Math.atan(.85/4));
      for(let j=0;j<6;j++){
        const h=.85-Math.max(0,j-1.5)*.2125;
        for(const k of [-1,1]){
          box(stone,x+k*2.68,(h+.63)/2,z+s*(j+.5),.44,h+.63,.99);
          box(trim,x+k*2.68,h+.7,z+s*(j+.5),.54,.15,1);
        }
      }
    }
    for(const k of [-1,1])colliders.push(rect(x+k*2.68,z,.48,12,1.65));
  }
  // Cortine, torri e aperture
  function wall(x,z,X,Z,h=7){
    const l=segment(x,z,X,Z),n=Math.ceil(l/1.65);
    box(stone,0,h/2,0,l,h,1.55);
    for(const y of [.5,h-.65,h])box(y===h?trim:0x898287,0,y,0,l,.27,1.86);
    for(let j=0;j<n;j++){
      const u=l*((j+.5)/n-.5);
      box(stone,u,h+.48,0,.88,1,1.48);
      if(j%3===0)box(0x958c89,u,h*.45,0,.57,h*.9,2);
      circle(x+(X-x)*(j+.5)/n,z+(Z-z)*(j+.5)/n,1.13,h+1);
    }
    at();
  }
  const flags=[];
  function tower(x,z,y,r,h,roof,flag=false){
    at(x,y,z);
    cyl(stone,0,h/2,0,r,h,r,14);
    for(const a of [.45,h-2.8,h-.4])cyl(trim,0,a,0,r*1.1,.42,r*1.08,14);
    cyl(0x968a86,0,h-1.4,0,r*1.08,1.7,r*1.1,14);
    for(let j=0;j<12;j++){
      const a=j*pi/6,s=Math.sin(a),c=Math.cos(a);
      box(stone,s*r,h+.25,c*r,r*.32,.88,.57,a);
      if(j%2===0){
        box(dark,s*r,h-4.6,c*r,.58,1.86,.19,a);
        box(glass,s*(r+.11),h-4.55,c*(r+.11),.28,1.44,.09,a);
      }
    }
    if(roof){
      cyl(roof,0,h+r*.8,0,r*1.28,r*1.85,r*.26,14);
      cyl(roof,0,h+r*1.98,0,r*.37,r*.86,0,14);
      cyl(gold,0,h+r*2.38,0,.16,.42);
    }
    if(flag){
      const b=h+(roof?r*2.4:0);
      cyl(wood,0,b+1.3,0,.067,3);flags.push([x,y+b+2.7,z]);
    }
    circle(x,z,r,y+h);at();
  }
  outline.forEach(([x,z],i)=>{
    if(i===6){wall(-33,-101,-20.5,-102.9);wall(20.5,-102.9,33,-101)}   // dietro il castello le mura si fermano alla terrazza
    else{if(i&&i!==7)wall(...outline[i-1],x,z);tower(x,z,0,2,10.9,i%3===0?slate:null,i%3===0)}
  });
  function arch(z,y,closed){
    at(0,y,z);
    for(const s of [-1,1])box(stone,s*3.65,3.9,0,2.4,7.8,2.8);
    box(stone,0,6.65,0,5,2.3,2.8);
    for(let i=0;i<17;i++){
      const a=(i-8)*pi/17;
      box(i%2?trim:0xc2b3a5,2.83*Math.sin(a),3+2.83*Math.cos(a),0,1.08,1.13,3.18,0,-a);
    }
    for(let j=-5;j<=5;j++){
      const h=3+Math.sqrt(6.25-(j*.44)**2);
      if(closed)box(wood,j*.44,h/2,0,.43,h,.4);
      else box(dark,j*.44,5.7,0,.11,3.3,.14);
    }
    for(const h of closed?[1,2.7]:[4.45,5])box(dark,0,h,.23,4.8,.14,.12);
    box(trim,0,7.86,0,9.5,.36,3.2);
    for(let i=-3;i<=3;i++)box(stone,i*1.35,8.48,0,.75,1,2.7);
    for(const s of [-1,1])colliders.push(rect(3.65*s,z,2.4,2.8,y+8));
    if(closed)colliders.push(rect(0,z,5,.45,y+6));
    at();
  }
  arch(-2,0,false);

  // Terrazza e scalinata
  box(0x91837b,0,2.9,-95.75,42,5.8,33.5);
  box(0x8db84e,0,5.85,-95.75,42,.3,33.5);
  floors.push(rect(0,-95.75,42,33.5,6));
  box(stone,0,6.45,-112.3,42,.9,.5);box(trim,0,6.95,-112.3,42.2,.16,.7);colliders.push(rect(0,-112.3,42,.5,7.4));
  for(const s of [-1,1]){
    colliders.push(rect(s*12.5,-79,17,.4,6),rect(s*20.8,-95.75,.5,33.5,7.4));
    box(stone,s*20.8,6.45,-95.75,.5,.9,33.5);box(trim,s*20.8,6.95,-95.75,.7,.16,33.6);
    for(let i=0;i<11;i++){
      const x=s*(5+i*1.52);
      blob(0x96857a,x,2,-79,1.7,3+rand(),1.7);
      blob(0x618b33,x,4.7,-79,1.6,1,1.4);
    }
  }
  slope(0,-63,8,16,6);
  for(let i=0;i<32;i++){
    const h=(i+1)*6/32;
    box(i%2?stone:0xc2b3a5,0,h/2,-63.25-i*.5,8,h,.5);
    for(const s of [-1,1])box(trim,s*4,(h+.58)/2,-63.25-i*.5,.46,h+.58,.5);
  }
  for(const s of [-1,1]){
    colliders.push(rect(s*4,-71,.46,16,6.6));
  }
  // Castello: modello castello.b64.txt (il gioco lo mette in CASTELLO), qui ingombro, corridoio d'ingresso e porta a due ante
  for(let z=-79.4;z>-83;z-=.9)for(let i=-2;i<=2;i++)box((i+Math.round(z*10/9))%2?trim:0xc2b3a5,i*.95,6.01,z,.88,.05,.82);
  box(0x8f8a88,0,5.97,-91.6,16,.1,13.4);box(0x8f8a88,0,5.97,-84,5.4,.1,2.4);box(0x8f8a88,1,5.97,-103.2,18,.1,10);   // lastricato del corridoio
  for(let j=0;j<17;j++)for(let i=j<2?-2:-8;i<=(j<2?2:8);i++)box((i*3+j*5)%4?stone:0x9a9290,i*.95+(j%2?.24:-.24),6.02,-83.3-j*.9,.9,.05,.84);
  colliders.push(rect(-9.3,-96.8,13.9,28.8,40),rect(7.95,-96.8,11.2,28.8,40),rect(0,-103.3,4.8,15.8,40));
  for(const s of [-1,1]){
    const k=s<0?'antaS':'antaD',P=(c,x,y,z,w,h,d)=>put(cube,c,x,y,z,w,h,d,0,0,0,k);
    for(let j=0;j<6;j++){
      const u=(j+.5)*.43,h=2.5+2.4*Math.sqrt(1-(u/2.66)**2);          // u = distanza dal centro dell'arco
      P(j%2?wood:0x74422e,s*(u-2.6),h/2,0,.42,h,.2);
    }
    for(const y of [.7,2.3])for(const f of [-1,1])P(dark,-s*1.32,y,f*.12,2.5,.2,.06);
    for(const f of [-1,1])P(gold,-s*2.28,1.45,f*.17,.16,.34,.12);
  }
  // Case, facciate rivolte alle strade
  const smoke=[], roofs=[red,0x296f79,slate,0x754974,0xd3983d,0xc45c33];
  function house(x,z,a,type){
    a+=(rand()-.5)*.16;
    const w=5.7+rand(),d=5+rand(),h=type===4?3.5:5.35+rand()*.45,r=w*.42,c=roofs[type],f=d/2;
    at(x,0,z,a);
    box(type===2?stone:cream,0,h/2,0,w,h,d);
    box(stone,0,.4,0,w+.18,.8,d+.18);
    for(const y of [1,2.85,h])box(wood,0,y,0,w+.24,.2,d+.24);
    for(const s of [-1,1]){
      for(const k of [-1,1]){
        box(wood,s*w/2,h/2,k*f,.28,h,.28);
        box(wood,s*w*.31,h*.72,k*(f+.06),.16,h*.43,.14,0,s*.61);
      }
      box(wood,s*w/2,h/2,0,.21,h,.2);
      for(const y of h>4?[1.7,4.17]:[1.7]){
        for(const side of [0,1]){
          const u=side?s*(w/2+.1):s*w*.31,b=side?0:f+.1;
          box(wood,u,y,b,1.21,1.48,.21,side?pi/2:0);
          box(glass,u+(side?s*.12:0),y,b+(side?0:.12),.9,1.1,.08,side?pi/2:0);
          box(wood,u+(side?s*.18:0),y,b+(side?0:.18),.08,1.12,.08);
        }
      }
      const angle=Math.atan2(r,w/2),len=Math.hypot(w/2,r)+.66;
      box(c,s*(w/4+.18),h+r/2-.14,0,len,.32,d+.95,0,-s*angle);
      for(let j=1;j<=6;j++)box(c,s*w*j/12,h+r*(1-j/6)+.19,0,.14,.12,d+1,0,-s*angle);
      box(wood,s*w/4,h+r/2,f+.51,len,.22,.21,0,-s*angle);
    }
    const tri=new T.Shape();tri.moveTo(-w/2,0);tri.lineTo(w/2,0);tri.lineTo(0,r);tri.closePath();
    put(new T.ExtrudeGeometry(tri,{depth:d,bevelEnabled:false}),cream,0,h,-f,1,1,1);
    box(wood,0,h+r,0,.27,.25,d+1.17);
    box(wood,0,h+r*.42,f+.05,.18,r*.84,.14);
    box(wood,0,1.17,f+.1,1.63,2.34,.22);box(oak,0,1.1,f+.24,1.29,2.2,.1);
    box(gold,.42,1,f+.32,.12,.12,.1);
    box(c,0,2.58,f+.49,2.23,.17,1.16,0,0,.22);
    box(stone,1.65,h+r-.45,-1,.76,2.95,.8);box(trim,1.65,h+r+1,-1,.95,.32,.96);
    v.set(1.65,h+r+1.25,-1).applyMatrix4(frame.matrix);
    if(smoke.length<6&&type!==4)smoke.push(v.clone());
    if(type===3){
      box(trim,0,h+1.2,-1.2,2,4.8,2);cyl(c,0,h+4.9,-1.2,1.84,3,0,4);
      box(gold,0,h+6.65,-1.2,.13,1.4,.13);box(gold,0,h+6.91,-1.2,.8,.14,.14);
    }
    const co=Math.abs(Math.cos(a)),si=Math.abs(Math.sin(a));
    colliders.push(rect(x,z,w*co+d*si,d*co+w*si,h+r));at();
  }
  for(const s of [-1,1]){
    for(let i=0;i<8;i++)rand(); // due case dell'orologio
    if(s<0)for(let i=0;i<4;i++)rand(); // negozio
    else for(let i=0;i<3;i++)rand(); // posta, ex casa tipo 4 ad altezza fissa
    for(let i=0;i<4;i++)rand(); // gilda e locanda
    if(s<0)for(let i=0;i<3;i++)rand(); // allevatore, ex tipo 4
    else house(31,-39,0,1);
    if(s<0)house(-12,-56,pi/2,1);else for(let i=0;i<4;i++)rand();   // a est c'e' la bottega delle armi (stessi numeri casuali per le altre case)
    if(s<0)house(-29,-67,0,0);else for(let i=0;i<4;i++)rand(); // tempio
  }
  // Bottega delle armi: modello bottega-armi.b64.txt (messo dal gioco in EDIFICI), qui ingombro e porta chiusa
  colliders.push(rect(12.05,-57,6.4,4.1,10),rect(8.6,-55.9,.9,1.5,4),rect(12.4,-53.6,4.9,2.9,5));
  at(9.1,0,-57.46,-pi/2);
  for(let i=-2;i<=2;i++)box(i%2?wood:0x74422e,i*.27,(1.55+.95*Math.pow(1-Math.abs(i)/2.9,.7))/2,0,.265,1.55+.95*Math.pow(1-Math.abs(i)/2.9,.7),.1);
  for(const y of [.5,1.45])box(dark,0,y,.06,1.3,.12,.05);
  box(gold,.46,1.05,.09,.1,.2,.1);at();
  // Piante misurate sotto i 2,1 m. Coordinate locali del villaggio.
  // Gilda: retro, corpo centrale e ali laterali.
  colliders.push(rect(-35.05,-20.75,6,11.4,19.69),rect(-30.1,-20.75,4.2,13.5,19.69),
    rect(-26.9,-20.75,3.8,14.9,19.69));
  // Locanda: sala, ala posteriore, ingresso e veranda.
  colliders.push(rect(28.9,-20.95,4.2,13.5,14.22),rect(32.1,-16.8,4.1,5.2,14.22),
    rect(25.85,-23.35,2.2,3.6,14.22),rect(26,-17.6,2,7.1,14.22));
  // Tempio: abside, transetto, navata e torrette.
  colliders.push(rect(31.52,-85.7,6.9,5.5,21.42),rect(31.52,-79,18.5,9,21.42),
    rect(31.52,-70.5,9.7,10,21.42),rect(31.52,-65.25,11,2.5,21.42));

  // Porte statiche nello stesso batch del legno delle case.
  function portale(x,z,a,w,h,ogiva=false){
    at(x,0,z,a);
    const passo=w/12;
    for(let i=0;i<12;i++){
      const u=(i-5.5)*passo,t=Math.max(0,Math.abs(u)-passo/2)*2/w;
      const cima=ogiva?h-1.6*(1-Math.sqrt(1-t)):h-.75*(1-Math.sqrt(1-t*t));
      box(i%2?wood:0x78442a,u,cima/2,0,passo,cima,.12);
    }
    for(const s of [-1,1]){
      for(const y of [.42,1.58])box(dark,s*w*.285,y,.08,w*.4,.1,.05);
      box(gold,s*.14,1.04,.11,.09,.18,.09);
    }
    if(ogiva)box(dark,0,3.08,.08,w,.14,.05); // lunetta sopra le ante
    at();
  }
  portale(-25.47,-20.75,pi/2,2,3.15);
  portale(25.23,-23.35,-pi/2,1.46,2.5);
  portale(31.52,-64.54,0,2.14,4.95,true);
  // Pianta in assi di facciata: u verso destra, v verso la strada.
  function fronte(x,z,s,u,v,w,d,h){
    colliders.push(rect(x+s*v,z-s*u,d,w,h));
  }
  for(const s of [-1,1])for(const [x,z] of [[-10*s,-13],[-14*s,-22]]){
    fronte(x,z,s,-1.06,-.03,2.54,5.78,9.24);
    fronte(x,z,s,1.28,-.03,2.2,4.2,9.24);
    fronte(x,z,s,-.12,-.04,5.85,1.76,9.24);
    portale(x+s*2.08,z-s*1.04,s*pi/2,1.04,1.83);
  }
  // Posta: torre, passaggio chiuso e corpo a due piani.
  for(const r of [[-3.65,-.06,3,2.96],[-1.2,-.04,2,1.98],[2,-.06,4.56,4.92]])
    fronte(14,-39,-1,...r,10.1);
  portale(12.56,-42.83,-pi/2,.76,1.76);
  portale(13.09,-40.58,-pi/2,2.04,1.94);
  // Allevatore di uccelli, affacciato sulla strada dell'orto.
  colliders.push(rect(-30.31,-39.02,8.76,4.2,9.03));
  portale(-27.41,-36.95,0,.94,2.2);
  // Negozio, vetrina e oggetti ai lati della porta.
  for(const r of [[-.55,-.42,5.96,6.52],[2.99,-.84,1.22,3.55],[3.85,-.88,.62,2.5],
    [-2.46,3.64,.86,1.62],[-1.85,3.07,.7,.62],[1.24,3.37,1.61,1.34]])
    fronte(-16,-40,1,...r,8.96);
  portale(-13.19,-39.51,pi/2,1.51,2.22);
  // Torre: base arrotondata, ingresso e annesso.
  for(const r of [[-.1,1.05,4.25,4.15],[-.12,.99,5.12,2.31],[-.13,3.8,2.46,1.52],[.55,-3.48,4.11,2.92]])
    fronte(-36,-55,1,...r,13.53);
  portale(-31.47,-54.89,pi/2,1.18,1.85);
  cyl(cream,36,4,-55,3,8,1.9);cyl(red,36,9.5,-55,2.6,3.4,0);
  circle(36,-55,3,8);box(wood,36,1.1,-52,1.4,2.2,.35);
  for(let i=0;i<4;i++){
    const a=i*pi/2;
    put(cube,wood,-2.4*Math.sin(a),2.4*Math.cos(a),0,.19,4.8,.22,0,a,0,'mill');
    put(cube,cream,-3.1*Math.sin(a)+.56*Math.cos(a),3.1*Math.cos(a)+.56*Math.sin(a),0,.96,3,.12,0,a,0,'mill');
  }
  // Piazza
  for(const s of [-1,1])for(let j=0;j<3;j++){
    const x=s*8,z=-24-j*6.8;
    at(x,0,z,-s*pi/2);
    box(oak,0,.53,0,4,1.06,1.9);
    for(const k of [-1,1])for(const l of [-1,1])box(wood,k*1.88,1.57,l*.91,.13,3.14,.13);
    for(let i=-4;i<=4;i++){
      const c=i%2?cream:[red,0x337f62,0x4262a4,gold][(j+(s+1))%4];
      for(const k of [-1,1])box(c,i*.5,3.26,k*.73,.5,.13,1.62,0,0,k*.41);
      box(c,i*.5,2.76,1.45,.49,.42,.1);
      blob([red,gold,0x80b438][j],i*.42,1.21,.57,.23);
    }
    colliders.push(rect(x,z,2,4,3.6));at();
  }
  cyl(trim,0,.38,-31,2.35,.76);cyl(0x56bac5,0,.77,-31,2,.06);
  cyl(stone,0,1.47,-31,.66,1.5,.32);cyl(trim,0,2.28,-31,.51,.5,1.25);
  blob(gold,0,2.78,-31,.39);circle(0,-31,2.35,2.8);

  for(const s of [-1,1]){
    for(const [x,z] of [[30,-14],[41,-36],[31,-76]]){
      // Ogni orto sostituito consumava un rand per ciascuna delle 9 x 7 piante.
      if(z===-14||(s>0&&z===-76)){for(let i=0;i<63;i++)rand();continue}
      const X=x*s;
      box(0x88502d,X,.07,z,10,.12,5);
      for(let j=-4;j<=4;j++){
        box(j%2?0xa9bc38:0xe9aa34,X+j,.33,z,.64,.56,4.7);
        for(let i=-3;i<=3;i++)blob(j%2?0x739331:0xffcb53,X+j,.62,z+i*.63,.34,.5,.37);
      }
      for(const k of [-1,1]){
        for(let i=-2;i<=2;i++)box(wood,X+i*2.6,.6,z+k*2.8,.18,1.2,.18);
        for(const y of [.44,.94])box(oak,X,y,z+k*2.8,10.6,.15,.13);
        colliders.push(rect(X,z+k*2.8,10.6,.2,1.2));
      }
    }
    for(const z of [-8,-18,-41,-55,-62,-77]){
      const x=s*(z===-77?5:3.64);
      cyl(wood,x,1.55,z,.11,3.1);box(wood,x,3,z,.99,.13,.16);
      box(glass,x-s*.39,2.61,z,.38,.59,.38);cyl(dark,x-s*.39,2.99,z,.4,.32,0,6);
      circle(x,z,.15,3);
      if(z===-18||z===-62)box(oak,x,1.62,z,1.64,.45,.17,0,.09);
    }
    for(let [x,z] of [[17,-15],[17,-34],[25,-18],[40,-23],[44,-29],[45,-41],[44,-56],[38,-62],[35,-69],[24,-73],[9,-70],[26,-87],[6,-57],[26,-38]]){
      if(s>0&&x===6){x=25.5;z=-54}   // l'albero davanti alla bottega si sposta
      const h=3+rand()*2,r=1.7+rand(),c=z===-34?(s<0?0xed87a4:0xf28532):[0x498932,0x296947,0x79a935][Math.floor(rand()*3)];
      if(z===-34||(s<0&&x===26&&z===-38)||x===25||(s<0&&x===40)||(s>0&&[35,24,26].includes(x)&&z<=-69)){
        for(let i=0;i<4;i++)rand(); // chioma e tre rami
        continue;
      }
      cyl(wood,x*s,h/2,z,.36,h,.22,7);circle(x*s,z,.39,h);
      blob(c,x*s,h+.9,z,r,r*1.14,r);
      for(let j=0;j<3;j++)blob(c,x*s+Math.sin(j*2)*r*.69,h,z+Math.cos(j*2)*r*.69,r*.68);
    }
    for(let i=0;i<42;i++){
      const x=s*(i%2?16+rand()*2:5+rand()*2),z=-7-rand()*64;
      if(Math.abs(z+31)<4||Math.abs(z+48)<4||Math.abs(z+61)<3)continue;
      if((Math.abs(x)>14&&Math.abs(z+40)<5)||(Math.abs(x)>15&&Math.abs(z+22)<4)){
        for(let j=0;j<10;j++)rand(); // cespuglio e tre fiori
        continue;
      }
      const giu=s>0&&x<17.5&&z<-51&&z>-60?9:0;   // niente cespugli davanti e dentro la bottega delle armi
      blob(0x588f32,x,.39-giu,z,.91,.72,.72);
      for(let j=0;j<3;j++)blob(j?cream:0xf57979,x+rand()-.5,.89-giu,z+rand()*.63,.13);
      cyl(cream,x-s,.19-giu,z,.09,.38);cyl([red,0x875aaf,0x507bd0][i%3],x-s,.44-giu,z,.28,.29,.05,7);
    }
  }
  const moving={};
  for(const [key,b] of Object.entries(batches)){
    const g=new T.BufferGeometry();
    for(const [name,data] of [['position',b.p],['normal',b.n],['color',b.c]])g.setAttribute(name,new T.Float32BufferAttribute(data,3));
    g.setIndex(b.i);
    const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,flatShading:true});
    if(key==='light')m.emissive.setHex(0xff982f);
    const mesh=moving[key]=new T.Mesh(g,m);mesh.castShadow=key==='solid'||key==='mill';mesh.receiveShadow=true;
    group.add(mesh);
  }
  moving.mill.position.set(36,6.1,-51.8);
  moving.antaS.position.set(-2.6,6,-84.1);moving.antaD.position.set(2.6,6,-84.1);
  const porta={x:0,z:-84.1,aperta:false,k:0};
  const cloth=new T.PlaneGeometry(2.5,1.26,10,2).translate(1.25,-.63,0);
  const fabric=new T.MeshStandardMaterial({color:red,side:T.DoubleSide});
  for(const p of flags){const flag=new T.Mesh(cloth,fabric);flag.position.set(...p);group.add(flag)}
  const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
  const ctx=canvas.getContext('2d'),grad=ctx.createRadialGradient(32,32,1,32,32,32);
  grad.addColorStop(0,'#fff');grad.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
  const map=new T.CanvasTexture(canvas);
  const puffs=smoke.map(()=>{const p=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}));group.add(p);return p});
  let elapsed=0;
  function update(dt=0,time){
    elapsed=time??elapsed+dt;
    moving.mill.rotation.z=elapsed*.49;
    porta.k+=((porta.aperta?1:0)-porta.k)*Math.min(1,dt*3.2);
    moving.antaS.rotation.y=porta.k*1.46;moving.antaD.rotation.y=-porta.k*1.46;
    moving.foam.position.x=-.62*Math.sin(elapsed*1.6);
    const a=cloth.attributes.position;
    for(let i=0;i<a.count;i++){const x=a.getX(i);a.setZ(i,.16*x*Math.sin(4*x-5*elapsed))}
    a.needsUpdate=true;
    puffs.forEach((p,i)=>{
      const u=(elapsed*.28+i*.37)%1;
      p.position.copy(smoke[i]);p.position.y+=u*3;p.position.x+=u*u*1.6;
      p.scale.setScalar(.85+u*2);p.material.opacity=.52*(1-u);
    });
  }
  update();return {group,colliders,floors,update,porta};
}

