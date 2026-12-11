import{a as e,i as t,o as n}from"./index-BoMYuUHB.js";import{a as r,c as i,d as a,f as o,g as s,h as c,i as l,n as u,o as d,r as f,t as p,u as m}from"./Scene3DCanvas-DZI57Xrv.js";var h=n(e(),1),g=t(),_=`
  uniform float uTime;
  uniform float uAmplitude;
  uniform float uFrequency;
  uniform float uLayerOffset;
  uniform float uPulse;

  varying vec2 vUv;
  varying float vElev;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float wave1 = sin(pos.x * uFrequency + uTime * 1.45 + uLayerOffset) * uAmplitude;
    float wave2 = cos(pos.x * (uFrequency * 0.55) - uTime * 0.95 + pos.y * 1.8) * (uAmplitude * 0.52);
    float radial = exp(-dot(pos.xy * vec2(0.32, 0.72), pos.xy * vec2(0.32, 0.72)));
    float burst = sin(length(pos.xy) * 3.8 - uTime * 3.2) * uPulse * 0.12 * radial;

    float elev = (wave1 + wave2) * (0.45 + 0.55 * radial) + burst;
    pos.z += elev;
    vElev = elev;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`,v=`
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform float uTime;
  uniform float uLayerMix;
  uniform float uLayerOpacity;
  uniform float uPulse;
  uniform float uIsDark;

  varying vec2 vUv;
  varying float vElev;

  void main() {
    // 2D Gaussian + boundary smoothstep fade so ribbon borders dissolve to exact 0
    vec2 centered = (vUv - 0.5) * 2.0;
    float maskX = exp(-centered.x * centered.x * 3.2);
    float maskY = exp(-centered.y * centered.y * 4.4);
    float boundX = smoothstep(1.0, 0.72, abs(centered.x));
    float boundY = smoothstep(1.0, 0.72, abs(centered.y));
    float edgeMask = maskX * maskY * boundX * boundY;

    // Fine contour isolines + subtle traveling harmonic crest
    float iso = 0.5 + 0.5 * cos(vElev * 28.0 - uTime * 1.1);
    float contour = pow(iso, 4.5);
    float crest = smoothstep(-0.08, 0.24, vElev);

    vec3 col = mix(uPrimary, uSecondary, clamp(uLayerMix + centered.x * 0.25, 0.0, 1.0));
    col = mix(col, vec3(1.0), contour * (uIsDark > 0.5 ? 0.36 : 0.14) + uPulse * 0.18);

    float themeGain = uIsDark > 0.5 ? 1.0 : 0.72;
    float alpha = edgeMask * (0.14 + 0.62 * contour + 0.24 * crest) * uLayerOpacity * themeGain;
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }
`,y=`
  attribute float aSeed;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uAmplitude;
  uniform float uFrequency;

  varying float vSeed;
  varying float vFade;

  void main() {
    vSeed = aSeed;
    vec3 pos = position;

    // Drift along X seamlessly in [-3.1, 3.1]
    float span = 6.2;
    float shiftedX = mod(pos.x + uTime * (0.45 + aSeed * 0.25) + 3.1, span) - 3.1;
    pos.x = shiftedX;

    float wave = sin(pos.x * uFrequency + uTime * 1.45) * uAmplitude;
    float sub = cos(pos.x * (uFrequency * 0.55) - uTime * 0.95 + pos.y * 1.8) * (uAmplitude * 0.52);
    float radial = exp(-dot(pos.xy * vec2(0.32, 0.72), pos.xy * vec2(0.32, 0.72)));
    pos.z += (wave + sub) * (0.45 + 0.55 * radial) + 0.06;

    float edgeX = exp(-(pos.x / 2.2) * (pos.x / 2.2)) * smoothstep(3.1, 2.3, abs(pos.x));
    vFade = edgeX;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = (9.0 + 7.0 * fract(aSeed * 11.7)) * uPixelRatio / max(1.0, -mvPos.z);
    gl_Position = projectionMatrix * mvPos;
  }
`,b=`
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform float uIsDark;

  varying float vSeed;
  varying float vFade;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float glow = exp(-dist * dist * 16.0);
    vec3 col = mix(uPrimary, uSecondary, fract(vSeed * 6.31));
    float alpha = glow * vFade * (uIsDark > 0.5 ? 0.92 : 0.78);
    gl_FragColor = vec4(col, alpha);
  }
`;function x(e,t){let n=Math.sin(e*19.13+t*73.91)*43758.5453;return n-Math.floor(n)}function S({container:e,initialPalette:t,getActivityState:n,createRenderer:p}){let h=Math.max(240,e.clientWidth||360),g=Math.max(130,e.clientHeight||160),S=Math.min(window.devicePixelRatio||1,2),C=new c,w=new m(40,h/g,.1,100);w.position.set(0,1.35,3.85),w.lookAt(0,0,0);let T=p?p():new u({antialias:!0,alpha:!0,powerPreference:`high-performance`});T.setPixelRatio(S),T.setSize(h,g,!1),T.domElement.style.width=`100%`,T.domElement.style.height=`100%`,T.domElement.style.display=`block`,e.appendChild(T.domElement);let E=new d;E.rotation.x=-Math.PI/2.65,C.add(E);let D=[],O=[],k=[],A=t.isDark?2:1,j=+!!t.isDark,M=new a(6.8,2.8,128,36);D.push(M);let N=[{offset:0,mix:.15,opacity:.92,yShift:0,zShift:0},{offset:1.45,mix:.55,opacity:.68,yShift:.14,zShift:-.14},{offset:2.85,mix:.88,opacity:.5,yShift:-.14,zShift:-.26}],P=[];for(let e of N){let n=new s({vertexShader:_,fragmentShader:v,transparent:!0,depthWrite:!1,side:2,blending:A,uniforms:{uTime:{value:0},uAmplitude:{value:.16},uFrequency:{value:1.55},uLayerOffset:{value:e.offset},uLayerMix:{value:e.mix},uLayerOpacity:{value:e.opacity},uPulse:{value:0},uPrimary:{value:new r(t.primary)},uSecondary:{value:new r(t.secondary)},uIsDark:{value:j}}});O.push(n),k.push(n),P.push(n);let a=new i(M,n);a.position.set(0,e.yShift,e.zShift),E.add(a)}let F=new Float32Array(1080),I=new Float32Array(360);for(let e=0;e<360;e+=1)F[e*3]=(x(e,1)-.5)*6.2,F[e*3+1]=(x(e,2)-.5)*1.9,F[e*3+2]=(x(e,3)-.5)*.08,I[e]=e%499/499;let L=new l;L.setAttribute(`position`,new f(F,3)),L.setAttribute(`aSeed`,new f(I,1)),D.push(L);let R=new s({vertexShader:y,fragmentShader:b,transparent:!0,depthWrite:!1,blending:A,uniforms:{uTime:{value:0},uPixelRatio:{value:S},uAmplitude:{value:.16},uFrequency:{value:1.55},uPrimary:{value:new r(t.primary)},uSecondary:{value:new r(t.secondary)},uIsDark:{value:j}}});O.push(R),k.push(R),E.add(new o(L,R));let z=null;typeof ResizeObserver<`u`&&(z=new ResizeObserver(e=>{let t=e[0];if(!t)return;let n=Math.max(220,Math.floor(t.contentRect.width)),r=Math.max(120,Math.floor(t.contentRect.height));w.aspect=n/r,w.updateProjectionMatrix(),T.setSize(n,r,!1)}),z.observe(e));let B=!0,V=0,H=performance.now(),U=0,W=.16,G=1.55,K=1.15,q=0,J=e=>{let t=n(),r=t===`submitting`?.34:t===`typing`?.27:t===`success`?.23:.15,i=t===`submitting`?2.25:t===`typing`?1.9:t===`success`?1.4:1.5,a=t===`submitting`?2.8:t===`typing`?1.95:t===`success`?1.35:1.05,o=t===`success`?1:t===`submitting`?.65:.1;W+=(r-W)*.08,G+=(i-G)*.08,K+=(a-K)*.08,q+=(o-q)*.08,U+=e*K;for(let e of P)e.uniforms.uTime.value=U,e.uniforms.uAmplitude.value=W,e.uniforms.uFrequency.value=G,e.uniforms.uPulse.value=q;R.uniforms.uTime.value=U,R.uniforms.uAmplitude.value=W,R.uniforms.uFrequency.value=G,T.render(C,w)};J(0);let Y=e=>{if(!B)return;V=window.requestAnimationFrame(Y);let t=Math.min(.05,(e-H)/1e3);H=e,J(t)};return V=window.requestAnimationFrame(Y),{setActive(e){e!==B&&(B=e,B?(H=performance.now(),V=window.requestAnimationFrame(Y)):V&&=(window.cancelAnimationFrame(V),0))},setPalette(e){let t=+!!e.isDark,n=e.isDark?2:1;k.forEach(r=>{r.blending!==n&&(r.blending=n,r.needsUpdate=!0),r.uniforms.uPrimary&&r.uniforms.uPrimary.value.set(e.primary),r.uniforms.uSecondary&&r.uniforms.uSecondary.value.set(e.secondary),r.uniforms.uIsDark&&(r.uniforms.uIsDark.value=t)})},dispose(){B=!1,V&&window.cancelAnimationFrame(V),z?.disconnect();for(let e of D)e.dispose();for(let e of O)e.dispose();T.dispose(),T.domElement.remove()}}}function C({activityState:e}){let t=e===`typing`||e===`submitting`,n=e===`success`;return(0,g.jsx)(`div`,{className:`flex h-full w-full items-center justify-center p-3`,children:(0,g.jsxs)(`svg`,{viewBox:`0 0 300 120`,className:`h-full w-full max-w-[300px]`,fill:`none`,"aria-hidden":`true`,children:[(0,g.jsx)(`path`,{d:t?`M 10 60 Q 45 18 80 60 T 150 60 T 220 60 T 290 60`:`M 10 60 Q 45 42 80 60 T 150 60 T 220 60 T 290 60`,stroke:`currentColor`,strokeWidth:n?2.2:1.5,className:n?`text-primary`:`text-secondary`}),(0,g.jsx)(`path`,{d:`M 10 60 Q 45 78 80 60 T 150 60 T 220 60 T 290 60`,stroke:`currentColor`,strokeOpacity:`0.4`,strokeWidth:`1.1`,className:`text-primary`}),(0,g.jsx)(`circle`,{cx:`150`,cy:`60`,r:n?22:14,stroke:`currentColor`,strokeOpacity:`0.3`,strokeDasharray:`3 4`,className:`text-primary`})]})})}function w({activityState:e,ariaLabel:t}){let n=h.useRef(e);h.useEffect(()=>{n.current=e},[e]);let r=h.useCallback((e,t)=>S({container:e,initialPalette:t,getActivityState:()=>n.current}),[]);return(0,g.jsx)(p,{ariaLabel:t,className:`h-full w-full`,mountScene:r,fallback:(0,g.jsx)(C,{activityState:e})})}export{w as ContactSignal3D,w as default,S as createContactSignalScene};