/* LA BALADE en attendant la partie : chacun conduit son bateau au joystick. liste() rend [{id,c,x,y (joystick),look}]. */
function creeBalade(sc,liste){const F=new Map();let av=performance.now(),actif=false;
  function tour(){if(!actif)return;requestAnimationFrame(tour);const n=performance.now();let dt=Math.min(.12,(n-av)/1000);av=n;sc.cadence(dt);const L=liste();
    for(const[id,b]of F)if(!L.some(j=>j.id===id)){sc.rond(b.x,b.z);b.v.part();F.delete(id)}
    for(const j of L){let b=F.get(j.id);if(!b){const p=DEPART[j.c];b={...neuf(p[0],p[1],p[0]<0?1.57:-1.57),c:j.c,v:sc.bateau(j.c,j.look)};F.set(j.id,b);b.v.pose(b.x,b.z,b.a).arrive();Son.pouet(j.look.f)}
      b.v.habille(j.look);
      for(let k=0,m=Math.ceil(dt/.02);k<m;k++)avance(b,j,dt/m)}
    const T=[...F.values()];for(let i=0;i<T.length;i++)for(let k=i+1;k<T.length;k++){const a=T[i],b=T[k],dx=b.x-a.x||.01,dz=b.z-a.z,d=Math.hypot(dx,dz),m=1.3-d;if(m>0){const nx=dx/d,nz=dz/d,v=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz;a.x-=nx*m/2;a.z-=nz*m/2;b.x+=nx*m/2;b.z+=nz*m/2;if(v<0){a.vx+=nx*v*.8;a.vz+=nz*v*.8;b.vx-=nx*v*.8;b.vz-=nz*v*.8;if(v<-2)sc.rond(a.x+nx,a.z+nz,6,1)}}}
    for(const b of T){b.v.roul=b.roul+Math.sin(n/700+b.x)*.03;b.v.pose(b.x,b.z,b.a);b.q+=Math.hypot(b.vx,b.vz)*dt*1.5;if(b.q>1){b.q=0;sc.sillage(b)}}}
  return{marche(){if(actif)return;actif=true;av=performance.now();tour()},arrete(){actif=false;for(const b of F.values())b.v.part();F.clear()},F}}
