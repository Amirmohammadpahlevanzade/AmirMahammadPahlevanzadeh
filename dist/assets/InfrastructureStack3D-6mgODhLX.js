import{a as e,i as t,o as n}from"./index-Dvx4Sa2G.js";import{a as r,b as i,c as a,d as o,g as s,h as c,i as l,n as u,o as d,p as f,r as p,s as ee,t as m,u as te,y as ne}from"./Scene3DCanvas-BH79Xt77.js";var h=n(e(),1),g=t(),re=`
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,ie=`
  uniform vec3 uAccent;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform vec3 uBase;
  uniform float uTime;
  uniform float uFocus;
  uniform float uDensity;
  uniform float uIsDark;

  varying vec2 vUv;

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    vec2 size = vec2(3.15, 2.0);
    vec2 p = (vUv - 0.5) * size;
    float d = sdRoundedBox(p, vec2(1.48, 0.91), 0.14);

    // Anti-aliased rounded silhouette
    float shapeMask = 1.0 - smoothstep(-0.015, 0.018, d);
    if (shapeMask < 0.01) discard;

    // Crisp luminous perimeter stroke + subtle outer glow inside box bounds
    float borderLine = 1.0 - smoothstep(0.0, 0.032, abs(d));
    float innerRim = exp(-max(0.0, -d) * 5.0) * 0.42;

    // Internal blueprint grid scaled slightly by layer capability density
    vec2 gridUv = vUv * vec2(10.0 + uDensity, 6.0 + uDensity * 0.6);
    vec2 gridDist = abs(fract(gridUv) - 0.5);
    float gridX = 1.0 - smoothstep(0.0, 0.045, gridDist.x);
    float gridY = 1.0 - smoothstep(0.0, 0.045, gridDist.y);
    float grid = max(gridX, gridY) * 0.24;

    // Micro intersection nodes
    float nodeDot = 1.0 - smoothstep(0.04, 0.11, length(fract(gridUv) - 0.5));
    grid += nodeDot * 0.22;

    // Internal corner telemetry L-bracket ticks inside box bounds
    vec2 cornerCoord = abs(p) - vec2(1.28, 0.71);
    float tickH = (1.0 - smoothstep(0.0, 0.018, abs(cornerCoord.y))) *
      step(-0.09, cornerCoord.x) * step(cornerCoord.x, 0.02);
    float tickV = (1.0 - smoothstep(0.0, 0.018, abs(cornerCoord.x))) *
      step(-0.09, cornerCoord.y) * step(cornerCoord.y, 0.02);
    float cornerTick = max(tickH, tickV) * 0.58;

    // Subtle animated diagonal optical sweep
    float sweepCoord = vUv.x * 0.7 + vUv.y * 0.45 - fract(uTime * 0.12) * 1.8 + 0.35;
    float sweep = exp(-sweepCoord * sweepCoord * 28.0) * 0.22;

    vec3 accent = mix(uAccent, mix(uPrimary, uSecondary, 0.5), 0.22);
    vec3 col;
    if (uIsDark > 0.5) {
      col = mix(uBase, accent, innerRim * (0.55 + 0.45 * uFocus));
      col += accent * grid * (0.45 + 0.65 * uFocus);
      col += accent * borderLine * (0.75 + 0.85 * uFocus);
      col += accent * cornerTick * (0.65 + 0.75 * uFocus);
      col += mix(accent, vec3(1.0), 0.35) * sweep * uFocus;
    } else {
      col = mix(uBase, accent, innerRim * (0.38 + 0.32 * uFocus));
      col = mix(col, accent, clamp(grid * (0.55 + 0.70 * uFocus), 0.0, 0.82));
      col = mix(col, accent, clamp(borderLine * (0.68 + 0.32 * uFocus), 0.0, 0.96));
      col = mix(col, accent, clamp(cornerTick * (0.72 + 0.28 * uFocus), 0.0, 0.96));
      col = mix(col, accent * 0.85, clamp(sweep * uFocus * 0.65, 0.0, 0.45));
    }

    float fillAlpha = uIsDark > 0.5 ? 0.24 : 0.38;
    float strokeAlpha = max(borderLine, cornerTick) * mix(0.45, 0.98, uFocus);
    float alpha = shapeMask * max(fillAlpha * mix(0.45, 1.0, uFocus) + grid * 0.35 * uFocus, strokeAlpha);

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }
`,ae=`
  attribute float aProgress;
  varying float vProgress;

  void main() {
    vProgress = aProgress;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,oe=`
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform float uTime;
  uniform float uOffset;
  uniform float uActive;
  uniform float uIsDark;

  varying float vProgress;

  void main() {
    float head = fract(uTime * 0.42 + uOffset);
    float d = abs(vProgress - head);
    d = min(d, 1.0 - d);
    float pulse = exp(-d * d * 95.0);

    vec3 col = mix(uPrimary, uSecondary, vProgress);
    col = mix(col, vec3(1.0), pulse * (uIsDark > 0.5 ? 0.55 : 0.2));

    float baseAlpha = mix(uIsDark > 0.5 ? 0.16 : 0.22, uIsDark > 0.5 ? 0.42 : 0.52, uActive);
    float pulseAlpha = pulse * mix(0.55, 0.95, uActive);
    gl_FragColor = vec4(col, clamp(baseAlpha + pulseAlpha, 0.0, 1.0));
  }
`;function _({container:e,initialPalette:t,layers:n,getActiveLayerId:m,getHoveredLayerId:h,onSelectLayer:g,onHoverLayer:_,createRenderer:v}){let y=Math.max(260,e.clientWidth||440),b=Math.max(260,e.clientHeight||380),x=Math.min(window.devicePixelRatio||1,2),S=(e,t)=>{let n=e/Math.max(1,t);return n<1.1?1.1/Math.max(n,.72):1},C=S(y,b),w=new c,T=new te(34,y/b,.1,100);T.position.set(.55*C,2.45*C,6.25*C),T.lookAt(0,-.06,0);let E=v?v():new u({antialias:!0,alpha:!0,powerPreference:`high-performance`});E.setPixelRatio(x),E.setSize(y,b,!1),E.domElement.style.width=`100%`,E.domElement.style.height=`100%`,E.domElement.style.display=`block`,e.appendChild(E.domElement);let D=new d;D.rotation.y=-.34,w.add(D);let O=[],k=[],A=[],j=t.isDark?2:1,M=+!!t.isDark,N=new o(3.15,2,1,1);O.push(N);let P=[.78,0,-.78],F=[];n.slice(0,3).forEach((e,n)=>{let i=P[n]??0,o=n===1,c=o?t.secondary:t.primary,l=new s({vertexShader:re,fragmentShader:ie,transparent:!0,depthWrite:!1,side:2,blending:j,uniforms:{uAccent:{value:new r(c)},uPrimary:{value:new r(t.primary)},uSecondary:{value:new r(t.secondary)},uBase:{value:new r(t.isDark?`#071121`:`#e8f1f8`)},uTime:{value:0},uFocus:{value:1},uDensity:{value:Math.max(2,e.skillCount)*.45},uIsDark:{value:M}}});k.push(l),A.push(l);let u=new a(N,l);u.rotation.x=-Math.PI/2,u.position.set(0,i,0),u.renderOrder=3-n,u.userData={layerId:e.id},D.add(u),F.push({id:e.id,baseY:i,mesh:u,material:l,isSecondary:o})});let I=[[-1.14,-.64],[1.14,-.64],[-1.14,.64],[1.14,.64]],L=[];I.forEach(([e,n],a)=>{let o=[],c=new Float32Array(25);for(let t=0;t<=24;t+=1){let r=t/24;c[t]=r,o.push(new i(e,-.78+r*1.56,n))}let u=new l().setFromPoints(o);u.setAttribute(`aProgress`,new p(c,1)),O.push(u);let d=new s({vertexShader:ae,fragmentShader:oe,transparent:!0,depthWrite:!1,blending:j,uniforms:{uPrimary:{value:new r(t.primary)},uSecondary:{value:new r(t.secondary)},uTime:{value:0},uOffset:{value:a*.25},uActive:{value:.45},uIsDark:{value:M}}});k.push(d),A.push(d),L.push(d);let f=new ee(u,d);f.renderOrder=1,D.add(f)});let R=new f,z=new ne,B=0,V=0,H=(e,t)=>{let n=E.domElement.getBoundingClientRect();if(n.width<=0||n.height<=0)return null;z.x=(e-n.left)/n.width*2-1,z.y=-((t-n.top)/n.height)*2+1,B=z.x*.18,V=z.y*.12,R.setFromCamera(z,T);let r=R.intersectObjects(F.map(e=>e.mesh),!1);return r.length>0?r[0].object.userData.layerId:null},U=e=>{if(e.pointerType===`touch`)return;let t=H(e.clientX,e.clientY);E.domElement.style.cursor=t?`pointer`:`default`,_?.(t)},W=()=>{z.set(0,0),B=0,V=0,E.domElement.style.cursor=`default`,_?.(null)},G=e=>{let t=H(e.clientX,e.clientY);t&&g(m()===t?null:t)};E.domElement.addEventListener(`pointermove`,U),E.domElement.addEventListener(`pointerleave`,W),E.domElement.addEventListener(`click`,G);let K=null;typeof ResizeObserver<`u`&&(K=new ResizeObserver(e=>{let t=e[0];if(!t)return;let n=Math.max(240,Math.floor(t.contentRect.width)),r=Math.max(220,Math.floor(t.contentRect.height));C=S(n,r),T.aspect=n/r,T.updateProjectionMatrix(),E.setSize(n,r,!1)}),K.observe(e));let q=!0,J=0,Y=performance.now(),X=0,Z=new i(.55*C,2.45*C,6.25*C),Q=e=>{X+=e;let t=m(),n=h?.()??null??t;Z.set(.55*C+B*.85,2.45*C+V*.65,6.25*C),T.position.lerp(Z,.07),T.lookAt(0,-.06,0),D.rotation.y+=(-.34+B*.25+Math.sin(X*.35)*.04-D.rotation.y)*.06,F.forEach(e=>{let t=n===e.id,r=t?1:n===null||t?.76:.24,i=t?.16:0,a=t?.08:0;e.mesh.position.z+=(i-e.mesh.position.z)*.1,e.mesh.position.x+=(a-e.mesh.position.x)*.1,e.material.uniforms.uTime.value=X,e.material.uniforms.uFocus.value+=(r-e.material.uniforms.uFocus.value)*.1}),L.forEach(e=>{e.uniforms.uTime.value=X;let t=n===null?.45:.9;e.uniforms.uActive.value+=(t-e.uniforms.uActive.value)*.08}),E.render(w,T)};Q(0);let $=e=>{if(!q)return;J=window.requestAnimationFrame($);let t=Math.min(.05,(e-Y)/1e3);Y=e,Q(t)};return J=window.requestAnimationFrame($),{setActive(e){e!==q&&(q=e,q?(Y=performance.now(),J=window.requestAnimationFrame($)):J&&=(window.cancelAnimationFrame(J),0))},setPalette(e){let t=+!!e.isDark,n=e.isDark?2:1;A.forEach(r=>{r.blending!==n&&(r.blending=n,r.needsUpdate=!0),r.uniforms.uPrimary&&r.uniforms.uPrimary.value.set(e.primary),r.uniforms.uSecondary&&r.uniforms.uSecondary.value.set(e.secondary),r.uniforms.uIsDark&&(r.uniforms.uIsDark.value=t)}),F.forEach(t=>{let n=t.isSecondary?e.secondary:e.primary;t.material.uniforms.uAccent.value.set(n),t.material.uniforms.uBase.value.set(e.isDark?`#071121`:`#e8f1f8`)})},dispose(){q=!1,J&&window.cancelAnimationFrame(J),K?.disconnect(),E.domElement.removeEventListener(`pointermove`,U),E.domElement.removeEventListener(`pointerleave`,W),E.domElement.removeEventListener(`click`,G);for(let e of O)e.dispose();for(let e of k)e.dispose();E.dispose(),E.domElement.remove()}}}function v({layers:e,activeLayerId:t,hoveredLayerId:n}){let r=n??t,i=[34,86,138];return(0,g.jsx)(`div`,{className:`flex h-full w-full items-center justify-center p-4`,children:(0,g.jsxs)(`svg`,{viewBox:`0 0 280 220`,className:`h-full w-full max-w-[280px]`,fill:`none`,"aria-hidden":`true`,children:[(0,g.jsx)(`line`,{x1:`78`,y1:`52`,x2:`78`,y2:`168`,stroke:`currentColor`,strokeOpacity:`0.22`,strokeDasharray:`3 4`,className:`text-primary`}),(0,g.jsx)(`line`,{x1:`202`,y1:`52`,x2:`202`,y2:`168`,stroke:`currentColor`,strokeOpacity:`0.22`,strokeDasharray:`3 4`,className:`text-secondary`}),e.slice(0,3).map((e,t)=>{let n=i[t]??86,a=r===e.id,o=r!==null&&!a,s=a?8:0;return(0,g.jsx)(`g`,{opacity:o?.35:1,children:(0,g.jsx)(`polygon`,{points:`${140+s},${n} ${228+s},${n+22} ${140+s},${n+44} ${52+s},${n+22}`,fill:`currentColor`,fillOpacity:a?.16:.06,stroke:`currentColor`,strokeWidth:a?1.8:1.1,className:t===1?`text-secondary`:`text-primary`})},e.id)})]})})}function y({layers:e,activeLayerId:t,hoveredLayerId:n=null,onSelectLayer:r,onHoverLayer:i,ariaLabel:a}){let o=h.useRef(t),s=h.useRef(n),c=h.useRef(r),l=h.useRef(i);h.useEffect(()=>{o.current=t},[t]),h.useEffect(()=>{s.current=n??null},[n]),h.useEffect(()=>{c.current=r},[r]),h.useEffect(()=>{l.current=i},[i]);let u=e.map(e=>`${e.id}:${e.code}:${e.skillCount}`).join(`|`),d=h.useCallback((t,n)=>_({container:t,initialPalette:n,layers:e,getActiveLayerId:()=>o.current,getHoveredLayerId:()=>s.current,onSelectLayer:e=>c.current(e),onHoverLayer:e=>l.current?.(e)}),[u]);return(0,g.jsx)(m,{ariaLabel:a,className:`h-full w-full`,mountScene:d,fallback:(0,g.jsx)(v,{layers:e,activeLayerId:t,hoveredLayerId:n})})}export{y as InfrastructureStack3D,y as default,_ as createInfrastructureStackScene};