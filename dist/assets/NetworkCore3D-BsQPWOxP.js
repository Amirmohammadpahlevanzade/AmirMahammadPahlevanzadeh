import{a as e,i as t,o as n}from"./index-CB1RTnGb.js";import{_ as r,a as i,b as a,c as o,f as s,g as c,h as l,i as ee,l as u,m as d,n as te,o as ne,r as f,s as re,t as p,u as m,v as h,x as g,y as ie}from"./Scene3DCanvas-t1ITDl8w.js";var _=n(e(),1),v=t(),ae=`
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = position;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`,oe=`
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform vec3 uBase;
  uniform float uIsDark;
  uniform float uTime;
  uniform vec2 uPointer;

  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(vViewDir);
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - ndv, 3.1);

    // Cursor-reactive rim spotlight on the globe surface
    vec3 pointerDir = normalize(vec3(uPointer.x * 0.85, uPointer.y * 0.85, 1.0));
    float cursorSpec = pow(max(0.0, dot(N, pointerDir)), 6.0) * 0.35;

    // Subtle architectural latitude / longitude hairlines
    vec3 p = normalize(vLocalPos);
    float lat = abs(fract(p.y * 5.0) - 0.5);
    float lonAngle = atan(p.z, p.x) / 3.14159265;
    float lon = abs(fract(lonAngle * 6.0) - 0.5);
    float gridLat = 1.0 - smoothstep(0.0, 0.035, lat);
    float gridLon = 1.0 - smoothstep(0.0, 0.035, lon);
    float grid = max(gridLat, gridLon) * (0.14 + 0.12 * fresnel + cursorSpec * 0.3);

    vec3 rimColor = mix(uSecondary, uPrimary, 0.55 + 0.45 * sin(uTime * 0.6 + p.y * 2.0));
    float rimStrength = uIsDark > 0.5 ? 0.88 : 0.62;
    vec3 col = mix(uBase, rimColor, fresnel * rimStrength);
    col += uPrimary * grid * (uIsDark > 0.5 ? 0.55 : 0.35);
    col += uPrimary * cursorSpec * (uIsDark > 0.5 ? 0.65 : 0.35);

    float alpha = mix(uIsDark > 0.5 ? 0.88 : 0.42, 0.96, fresnel);
    gl_FragColor = vec4(col, alpha);
  }
`,se=`
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`,ce=`
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform float uIsDark;

  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(vViewDir);
    float ndv = clamp(-dot(N, V), 0.0, 1.0);
    float rim = pow(ndv, 3.0);
    vec3 col = mix(uSecondary, uPrimary, 0.6);
    float alpha = rim * (uIsDark > 0.5 ? 0.52 : 0.22);
    gl_FragColor = vec4(col, alpha);
  }
`,le=`
  attribute float aSeed;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec3 uFocusDir;
  uniform float uHasFocus;

  varying float vFocusWeight;
  varying float vDepthAlpha;
  varying float vSeed;

  void main() {
    vSeed = aSeed;
    vec3 n = normalize(position);

    float wave = sin(n.x * 5.0 + uTime * 1.15) * cos(n.z * 5.0 - uTime * 0.9) * 0.025;
    float focusDot = max(0.0, dot(n, normalize(uFocusDir)));
    vFocusWeight = uHasFocus > 0.5 ? pow(focusDot, 5.0) : 0.0;

    vec3 displaced = position + n * (wave + vFocusWeight * 0.05);
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vec3 viewNormal = normalize(normalMatrix * n);
    vDepthAlpha = smoothstep(-0.08, 0.48, viewNormal.z);

    float baseSize = 10.5 + 5.5 * fract(aSeed * 13.37);
    gl_PointSize = (baseSize + vFocusWeight * 6.0) * uPixelRatio / max(1.0, -mvPos.z);
    gl_Position = projectionMatrix * mvPos;
  }
`,ue=`
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform float uIsDark;

  varying float vFocusWeight;
  varying float vDepthAlpha;
  varying float vSeed;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float glow = exp(-dist * dist * 16.0);
    vec3 baseCol = mix(uSecondary, uPrimary, fract(vSeed * 7.13));
    vec3 col = mix(baseCol, vec3(1.0), vFocusWeight * (uIsDark > 0.5 ? 0.55 : 0.15));

    float opacity = glow * (0.28 + 0.72 * vDepthAlpha) * (uIsDark > 0.5 ? 0.92 : 0.78);
    gl_FragColor = vec4(col, opacity);
  }
`,de=`
  attribute float aProgress;
  varying float vProgress;

  void main() {
    vProgress = aProgress;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,fe=`
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uOffset;
  uniform float uActive;
  uniform float uIsDark;

  varying float vProgress;

  void main() {
    float head = fract(uTime * 0.34 + uOffset);
    float d = abs(vProgress - head);
    d = min(d, 1.0 - d);
    float pulse = exp(-d * d * 120.0);

    float baseAlpha = mix(uIsDark > 0.5 ? 0.16 : 0.2, uIsDark > 0.5 ? 0.52 : 0.58, uActive);
    float pulseAlpha = pulse * mix(0.65, 1.0, uActive);
    vec3 col = mix(uColor, vec3(1.0), pulse * (uIsDark > 0.5 ? 0.65 : 0.25));

    gl_FragColor = vec4(col, clamp(baseAlpha + pulseAlpha, 0.0, 1.0));
  }
`;function pe(e,t,n,r=56){let i=[],a=new Float32Array(r+1),o=e.clone().normalize(),s=t.clone().normalize();for(let e=0;e<=r;e+=1){let t=e/r;a[e]=t;let c=new g().lerpVectors(o,s,t).normalize(),l=Math.sin(t*Math.PI)*n;i.push(c.multiplyScalar(1.43+l))}return{points:i,progress:a}}function y({container:e,initialPalette:t,nodeCount:n,getActiveIndex:p,onSelectIndex:_,createRenderer:v}){let y=Math.max(240,e.clientWidth||360),b=Math.max(220,e.clientHeight||280),x=Math.min(window.devicePixelRatio||1,2),me=new c,S=new m(38,y/b,.1,100);S.position.set(0,.22,6.05);let C=v?v():new te({antialias:!0,alpha:!0,powerPreference:`high-performance`});C.setPixelRatio(x),C.setSize(y,b,!1),C.domElement.style.width=`100%`,C.domElement.style.height=`100%`,C.domElement.style.display=`block`,C.domElement.style.cursor=`grab`,e.appendChild(C.domElement);let w=new ne;w.rotation.x=.2,me.add(w);let T=[],E=[],he=new h(1.36,56,56);T.push(he);let D=new r({vertexShader:ae,fragmentShader:oe,transparent:!0,depthWrite:t.isDark,uniforms:{uPrimary:{value:new i(t.primary)},uSecondary:{value:new i(t.secondary)},uBase:{value:new i(t.isDark?`#050a16`:`#e2edf5`)},uIsDark:{value:+!!t.isDark},uTime:{value:0},uPointer:{value:new a(0,0)}}});E.push(D);let ge=new o(he,D);ge.renderOrder=2,w.add(ge);let _e=new h(1.54,48,48);T.push(_e);let O=new r({vertexShader:se,fragmentShader:ce,side:1,transparent:!0,depthWrite:!1,blending:t.isDark?2:1,uniforms:{uPrimary:{value:new i(t.primary)},uSecondary:{value:new i(t.secondary)},uIsDark:{value:+!!t.isDark}}});E.push(O);let ve=new o(_e,O);ve.renderOrder=1,w.add(ve);let k=3200,A=new Float32Array(k*3),ye=new Float32Array(k),be=Math.PI*(3-Math.sqrt(5));for(let e=0;e<k;e+=1){let t=1-e/3199*2,n=Math.sqrt(Math.max(0,1-t*t)),r=be*e,i=1.42;A[e*3]=Math.cos(r)*n*i,A[e*3+1]=t*i,A[e*3+2]=Math.sin(r)*n*i,ye[e]=e%997/997}let j=new ee;j.setAttribute(`position`,new f(A,3)),j.setAttribute(`aSeed`,new f(ye,1)),T.push(j);let M=new r({vertexShader:le,fragmentShader:ue,transparent:!0,depthWrite:!1,blending:t.isDark?2:1,uniforms:{uTime:{value:0},uPixelRatio:{value:x},uFocusDir:{value:new g(0,0,1)},uHasFocus:{value:0},uPrimary:{value:new i(t.primary)},uSecondary:{value:new i(t.secondary)},uIsDark:{value:+!!t.isDark}}});E.push(M);let N=new s(j,M);N.renderOrder=3,w.add(N);let xe=new l(.048,.068,32),Se=new h(.18,12,12),Ce=new u({transparent:!0,opacity:0,depthWrite:!1});T.push(xe,Se),E.push(Ce);let P=Math.max(3,n),F=[];for(let e=0;e<P;e+=1){let t=(e%2==0?.36:-.32)+(e-P/2)*.14,n=e/P*Math.PI*2;F.push(new g(Math.cos(t)*Math.cos(n),Math.sin(t),Math.cos(t)*Math.sin(n)).normalize())}let I=[],we=new g(0,0,1);for(let e=0;e<P;e+=1){let n=F[e],a=F[(e+2)%P],s=n.clone().multiplyScalar(1.44),c=new u({color:e%2==0?t.primary:t.secondary,side:2,transparent:!0,opacity:.72});E.push(c);let l=new o(xe,c);l.position.copy(s),l.quaternion.setFromUnitVectors(we,n),l.renderOrder=4,w.add(l);let d=new o(Se,Ce);d.position.copy(s),d.userData={index:e},w.add(d);let{points:te,progress:ne}=pe(n,a,.2+e%3*.06),p=new ee().setFromPoints(te);p.setAttribute(`aProgress`,new f(ne,1)),T.push(p);let m=new r({vertexShader:de,fragmentShader:fe,transparent:!0,depthWrite:!1,blending:t.isDark?2:1,uniforms:{uColor:{value:new i(e%2==0?t.primary:t.secondary)},uTime:{value:0},uOffset:{value:e/P},uActive:{value:0},uIsDark:{value:+!!t.isDark}}});E.push(m);let h=new re(p,m);h.renderOrder=4,w.add(h),I.push({dir:n,pos:s,reticleMesh:l,reticleMat:c,hitMesh:d,arcMat:m})}let Te=new ie(1.66,.0045,6,128),L=new u({color:t.primary,transparent:!0,opacity:t.isDark?.22:.26});T.push(Te),E.push(L);let R=new o(Te,L);R.rotation.x=Math.PI/2.2,R.rotation.y=.3,R.renderOrder=4,w.add(R);let z=new d,B=new a,V=!1,H=0,U=0,W=-.5,G=.18,K=t,Ee=e=>{V=!0,H=e.clientX,U=e.clientY,C.domElement.style.cursor=`grabbing`},De=e=>{let t=C.domElement.getBoundingClientRect();if(t.width>0&&t.height>0&&(B.x=(e.clientX-t.left)/t.width*2-1,B.y=-((e.clientY-t.top)/t.height)*2+1),V){let t=e.clientX-H,n=e.clientY-U;H=e.clientX,U=e.clientY,W+=t*.008,G=Math.max(-.55,Math.min(.55,G+n*.006));return}z.setFromCamera(B,S);let n=z.intersectObjects(I.map(e=>e.hitMesh),!1);C.domElement.style.cursor=n.length>0?`pointer`:`grab`},q=e=>{let t=C.domElement.getBoundingClientRect();if(t.width<=0||t.height<=0)return;B.x=(e.clientX-t.left)/t.width*2-1,B.y=-((e.clientY-t.top)/t.height)*2+1,z.setFromCamera(B,S);let n=z.intersectObjects(I.map(e=>e.hitMesh),!1);if(n.length>0){let e=n[0].object.userData.index;_?.(p()===e?null:e)}},Oe=()=>{V=!1,C.domElement.style.cursor=`grab`};C.domElement.addEventListener(`pointerdown`,Ee),C.domElement.addEventListener(`pointermove`,De),C.domElement.addEventListener(`click`,q),window.addEventListener(`pointerup`,Oe);let J=null;typeof ResizeObserver<`u`&&(J=new ResizeObserver(e=>{let t=e[0];if(!t)return;let n=Math.max(220,Math.floor(t.contentRect.width)),r=Math.max(200,Math.floor(t.contentRect.height));S.aspect=n/r,S.updateProjectionMatrix(),C.setSize(n,r,!1)}),J.observe(e));let Y=!0,X=0,Z=performance.now(),Q=0,ke=e=>{Q+=e,V||(W+=e*.14),w.rotation.y+=(W-w.rotation.y)*.06,w.rotation.x+=(G-w.rotation.x)*.06,R.rotation.z+=e*.12,D.uniforms.uTime.value=Q,D.uniforms.uPointer.value.lerp(B,.08),M.uniforms.uTime.value=Q;let t=p();t!==null&&I[t]?(M.uniforms.uFocusDir.value.copy(I[t].dir),M.uniforms.uHasFocus.value=1):M.uniforms.uHasFocus.value=0,I.forEach((e,n)=>{let r=t===n,i=r?1.85:1;e.reticleMesh.scale.lerp(new g(i,i,i),.12),e.reticleMat.opacity=r?1:.48,e.reticleMat.color.set(r||n%2==0?K.primary:K.secondary),e.arcMat.uniforms.uTime.value=Q,e.arcMat.uniforms.uActive.value+=(+!!r-e.arcMat.uniforms.uActive.value)*.1}),C.render(me,S)};ke(0);let $=e=>{if(!Y)return;X=window.requestAnimationFrame($);let t=Math.min(.05,(e-Z)/1e3);Z=e,ke(t)};return X=window.requestAnimationFrame($),{setActive(e){e!==Y&&(Y=e,Y?(Z=performance.now(),X=window.requestAnimationFrame($)):X&&=(window.cancelAnimationFrame(X),0))},setPalette(e){K=e;let t=+!!e.isDark,n=e.isDark?2:1;D.uniforms.uPrimary.value.set(e.primary),D.uniforms.uSecondary.value.set(e.secondary),D.uniforms.uBase.value.set(e.isDark?`#050a16`:`#e2edf5`),D.uniforms.uIsDark.value=t,D.depthWrite!==e.isDark&&(D.depthWrite=e.isDark,D.needsUpdate=!0),O.uniforms.uPrimary.value.set(e.primary),O.uniforms.uSecondary.value.set(e.secondary),O.uniforms.uIsDark.value=t,O.blending!==n&&(O.blending=n,O.needsUpdate=!0),M.uniforms.uPrimary.value.set(e.primary),M.uniforms.uSecondary.value.set(e.secondary),M.uniforms.uIsDark.value=t,M.blending!==n&&(M.blending=n,M.needsUpdate=!0),L.color.set(e.primary),L.opacity=e.isDark?.22:.26,I.forEach((r,i)=>{let a=i%2==0?e.primary:e.secondary;r.arcMat.uniforms.uColor.value.set(a),r.arcMat.uniforms.uIsDark.value=t,r.arcMat.blending!==n&&(r.arcMat.blending=n,r.arcMat.needsUpdate=!0)})},dispose(){Y=!1,X&&window.cancelAnimationFrame(X),J?.disconnect(),C.domElement.removeEventListener(`pointerdown`,Ee),C.domElement.removeEventListener(`pointermove`,De),C.domElement.removeEventListener(`click`,q),window.removeEventListener(`pointerup`,Oe);for(let e of T)e.dispose();for(let e of E)e.dispose();C.dispose(),C.domElement.remove()}}}function b({focusAreas:e,activeIndex:t}){let n=Math.max(1,e.length);return(0,v.jsx)(`div`,{className:`flex h-full w-full items-center justify-center p-4`,children:(0,v.jsxs)(`svg`,{viewBox:`0 0 320 240`,className:`h-full w-full max-w-[320px]`,fill:`none`,"aria-hidden":`true`,children:[(0,v.jsx)(`circle`,{cx:160,cy:120,r:`76`,stroke:`currentColor`,strokeOpacity:`0.22`,className:`text-primary`}),(0,v.jsx)(`ellipse`,{cx:160,cy:120,rx:86,ry:60,stroke:`currentColor`,strokeOpacity:`0.16`,strokeDasharray:`3 5`,className:`text-secondary`}),(0,v.jsx)(`ellipse`,{cx:160,cy:120,rx:`36`,ry:`76`,stroke:`currentColor`,strokeOpacity:`0.14`,className:`text-primary`}),e.map((e,r)=>{let i=r/n*Math.PI*2-Math.PI/2,a=160+Math.cos(i)*76,o=120+Math.sin(i)*76,s=t===r;return(0,v.jsxs)(`g`,{children:[(0,v.jsx)(`path`,{d:`M 160 120 Q ${(160+a)/2} 92 ${a} ${o}`,stroke:`currentColor`,strokeOpacity:s?.85:.2,strokeWidth:s?1.4:.8,className:s?`text-primary`:`text-muted-foreground`}),(0,v.jsx)(`circle`,{cx:a,cy:o,r:s?4.5:2.8,stroke:`currentColor`,strokeWidth:`1.2`,className:s?`text-primary`:`text-secondary`})]},r)})]})})}function x({focusAreas:e,activeIndex:t,onSelectIndex:n,ariaLabel:r}){let i=_.useRef(t),a=_.useRef(n);_.useEffect(()=>{i.current=t},[t]),_.useEffect(()=>{a.current=n},[n]);let o=Math.max(3,e.length),s=_.useCallback((e,t)=>y({container:e,initialPalette:t,nodeCount:o,getActiveIndex:()=>i.current,onSelectIndex:e=>a.current?.(e)}),[o]);return(0,v.jsx)(p,{ariaLabel:r,className:`h-full w-full`,mountScene:s,fallback:(0,v.jsx)(b,{focusAreas:e,activeIndex:t})})}export{x as NetworkCore3D,x as default,y as createNetworkCoreScene};