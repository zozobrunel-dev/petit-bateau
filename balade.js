/* LA BALADE en attendant la partie : chacun conduit son bateau au joystick. liste() rend [{id,c,x,y (joystick)}]. */
function creeBalade(sc,liste){const F=new Map();let av=performance.now(),actif=false;
  function bouge(b,c,dt){const l=Math.hypot(c.x,c.y),sx=Math.sin(b.a),sz=Math.cos(b.a);let gaz=0,tourne=0;if(l>.12){const e0=Math.atan2(c.x,c.y)-b.a,e=Math.atan2(Math.sin(e0),Math.cos(e0));tourne=limite(e*4,-4,4)*Math.min(1,.35+l);gaz=l*Math.max(.3,Math.cos(e))}
    b.w+=(tourne-b.w)*Math.min(1,dt*11);b.a+=b.w*dt;const v=b.vx*sx+b.vz*sz,la=b.vx*Math.cos(b.a)-b.vz*sx,na=v+(gaz*11-v*2)*dt,nl=la*Math.exp(-4*dt);b.vx=sx*na+Math.cos(b.a)*nl;b.vz=sz*na-sx*nl;b.x+=b.vx*dt;b.z+=b.vz*dt;const[x,z]=dansEau(b.x,b.z);if(x!==b.x){b.x=x;b.vx=0}if(z!==b.z){b.z=z;b.vz=0}
    b.roul+=(-b.w*.04*Math.min(1,Math.abs(na)/2)-b.roul)*Math.min(1,dt*6)}
  function tour(){if(!actif)return;requestAnimationFrame(tour);const n=performance.now();let dt=Math.min(.12,(n-av)/1000);av=n;const L=liste();
    for(const[id,b]of F)if(!L.some(j=>j.id===id)){sc.rond(b.x,b.z);b.v.part();F.delete(id)}
    for(const j of L){let b=F.get(j.id);if(!b){const p=[[-2.6,-2.6],[2.6,-2.6],[-2.6,2.6],[2.6,2.6]][j.c];b={x:p[0],z:p[1],a:.6,vx:0,vz:0,w:0,roul:0,q:0,v:sc.bateau(j.c)};F.set(j.id,b);b.v.pose(b.x,b.z,b.a).arrive()}
      for(let k=0,m=Math.ceil(dt/.02);k<m;k++)bouge(b,j,dt/m)}
    const T=[...F.values()];for(let i=0;i<T.length;i++)for(let k=i+1;k<T.length;k++){const a=T[i],b=T[k],dx=b.x-a.x||.01,dz=b.z-a.z,d=Math.hypot(dx,dz),m=1.9-d;if(m>0){const nx=dx/d,nz=dz/d,v=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz;a.x-=nx*m/2;a.z-=nz*m/2;b.x+=nx*m/2;b.z+=nz*m/2;if(v<0){a.vx+=nx*v*.8;a.vz+=nz*v*.8;b.vx-=nx*v*.8;b.vz-=nz*v*.8;if(v<-2)sc.rond(a.x+nx,a.z+nz,6,1)}}}
    for(const b of T){b.v.roul=b.roul+Math.sin(n/700+b.x)*.03;b.v.pose(b.x,b.z,b.a);b.q+=Math.hypot(b.vx,b.vz)*dt*1.5;if(b.q>1){b.q=0;const sx=Math.sin(b.a),sz=Math.cos(b.a);for(const s of[-1,1])sc.mousse(b.x-sx*1.2+sz*s*.3,b.z-sz*1.2-sx*s*.3,sz*s*.5,-sx*s*.5,.17,900)}}}
  return{marche(){if(actif)return;actif=true;av=performance.now();tour()},arrete(){actif=false;for(const b of F.values())b.v.part();F.clear()},F}}
