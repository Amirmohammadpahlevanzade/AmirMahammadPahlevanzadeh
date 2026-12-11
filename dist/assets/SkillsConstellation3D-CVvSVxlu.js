import{a as e,i as t,o as n}from"./index-CB1RTnGb.js";import{_ as r,a as i,b as a,c as o,f as s,g as c,i as l,l as u,m as d,n as f,o as p,p as m,r as h,s as g,t as _,u as v,v as y,x as b}from"./Scene3DCanvas-t1ITDl8w.js";var x=n(e(),1),S=t(),ee=`
  attribute vec3 aPosInfra;
  attribute vec3 aPosNet;
  attribute vec3 aPosPro;
  attribute float aSeed;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uWInfra;
  uniform float uWNet;
  uniform float uWPro;
  uniform vec2 uPointer;

  varying float vSeed;
  varying float vDepth;
  varying float vClusterMix;

  void main() {
    vSeed = aSeed;
    float wAll = max(0.0, 1.0 - (uWInfra + uWNet + uWPro));

    vec3 targetPos =
      position * wAll +
      aPosInfra * uWInfra +
      aPosNet * uWNet +
      aPosPro * uWPro;

    // Subtle organic curl drift without losing architectural silhouette
    float driftPhase = uTime * 0.85 + aSeed * 6.28318;
    targetPos.x += sin(driftPhase + targetPos.y * 1.4) * 0.032;
    targetPos.y += cos(driftPhase * 0.9 + targetPos.x * 1.1) * 0.028;
    targetPos.z += sin(driftPhase * 0.7 - targetPos.x * 0.9) * 0.03;

    // Subtle cursor parallax influence
    targetPos.x += uPointer.x * 0.08 * (0.4 + aSeed * 0.6);
    targetPos.y += uPointer.y * 0.06 * (0.4 + aSeed * 0.6);

    vec4 mvPos = modelViewMatrix * vec4(targetPos, 1.0);
    vDepth = smoothstep(-7.2, -3.4, mvPos.z);
    vClusterMix = clamp(0.5 + targetPos.x * 0.16, 0.0, 1.0);

    float size = (9.5 + 8.5 * fract(aSeed * 17.31)) * uPixelRatio;
    gl_PointSize = size / max(1.0, -mvPos.z);
    gl_Position = projectionMatrix * mvPos;
  }
`,te=`
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform float uIsDark;

  varying float vSeed;
  varying float vDepth;
  varying float vClusterMix;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float glow = exp(-dist * dist * 16.5);
    vec3 col = mix(uPrimary, uSecondary, fract(vSeed * 5.7 + vClusterMix * 0.45));
    float alpha = glow * (0.28 + 0.72 * vDepth) * (uIsDark > 0.5 ? 0.88 : 0.72);
    gl_FragColor = vec4(col, alpha);
  }
`,ne=`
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
`,re=`
  uniform vec3 uColor;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform vec3 uBase;
  uniform float uTime;
  uniform float uFocus;
  uniform float uIsDark;

  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(vViewDir);
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - ndv, 2.75);

    // Subtle precision latitude scanlines
    float scan = 1.0 - smoothstep(0.0, 0.055, abs(fract(vLocalPos.y * 6.5 - uTime * 0.25) - 0.5));
    vec3 accent = mix(uColor, mix(uPrimary, uSecondary, 0.5), 0.25);
    vec3 col = mix(uBase, accent, fresnel * mix(0.65, 1.0, uFocus));
    col += accent * scan * 0.22 * (0.4 + 0.6 * uFocus);

    float baseAlpha = uIsDark > 0.5 ? 0.62 : 0.32;
    float alpha = mix(baseAlpha, 0.96, fresnel) * mix(0.45, 1.0, uFocus);
    gl_FragColor = vec4(col, alpha);
  }
`,ie=`
  attribute float aProgress;
  varying float vProgress;

  void main() {
    vProgress = aProgress;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,ae=`
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform float uTime;
  uniform float uOffset;
  uniform float uActive;
  uniform float uIsDark;

  varying float vProgress;

  void main() {
    float head = fract(uTime * 0.36 + uOffset);
    float d = abs(vProgress - head);
    d = min(d, 1.0 - d);
    float pulse = exp(-d * d * 95.0);

    vec3 col = mix(uPrimary, uSecondary, vProgress);
    col = mix(col, vec3(1.0), pulse * (uIsDark > 0.5 ? 0.55 : 0.2));

    float baseAlpha = mix(uIsDark > 0.5 ? 0.14 : 0.18, uIsDark > 0.5 ? 0.44 : 0.5, uActive);
    float pulseAlpha = pulse * mix(0.55, 0.95, uActive);
    gl_FragColor = vec4(col, clamp(baseAlpha + pulseAlpha, 0.0, 1.0));
  }
`;function C(e,t){let n=Math.sin(e*12.9898+t*78.233)*43758.5453;return n-Math.floor(n)}function w({container:e,initialPalette:t,clusters:n,getActiveClusterId:_,onSelectCluster:x,createRenderer:S}){let w=Math.max(300,e.clientWidth||720),T=Math.max(180,e.clientHeight||240),E=Math.min(window.devicePixelRatio||1,2),oe=new c,D=new v(40,w/T,.1,100);D.position.set(0,.72,6.2);let O=S?S():new f({antialias:!0,alpha:!0,powerPreference:`high-performance`});O.setPixelRatio(E),O.setSize(w,T,!1),O.domElement.style.width=`100%`,O.domElement.style.height=`100%`,O.domElement.style.display=`block`,e.appendChild(O.domElement);let k=new p;oe.add(k);let A=[],j=[],M=[],se=[new b(-2.35,-.1,.12),new b(0,.36,-.26),new b(2.35,-.1,.12)],N=2400,P=new Float32Array(N*3),F=new Float32Array(N*3),I=new Float32Array(N*3),L=new Float32Array(N*3),ce=new Float32Array(N),le=Math.PI*(3-Math.sqrt(5));for(let e=0;e<N;e+=1){let t=e%997/997;ce[e]=t;let n=C(e,1),r=C(e,2),i=C(e,3),a=se[e%3],o=e*le,s=Math.acos(1-2*n),c=.56+.58*r**.65;P[e*3]=a.x+Math.sin(s)*Math.cos(o)*c,P[e*3+1]=a.y+Math.cos(s)*c*.62+(i-.5)*.12,P[e*3+2]=a.z+Math.sin(s)*Math.sin(o)*c;let l=(e%4-1.5)*.42,u=(n-.5)*3.8,d=(r-.5)*1.9;F[e*3]=u*.92+d*.25,F[e*3+1]=l+(i-.5)*.04,F[e*3+2]=d*.88-u*.14;let f=e%6,p=n*2-1,m=f/6*Math.PI,h=.26+Math.abs(p)**1.45*.95;I[e*3]=p*3.1,I[e*3+1]=Math.sin(p*3+m)*h*.72+(r-.5)*.08,I[e*3+2]=Math.cos(p*3+m)*h*.72+(i-.5)*.08;let g=1-e/2399*2,_=Math.sqrt(Math.max(0,1-g*g)),v=le*e,y=1.32+(n-.5)*.12;L[e*3]=Math.cos(v)*_*y*1.45,L[e*3+1]=g*y*.85,L[e*3+2]=Math.sin(v)*_*y}let R=new l;R.setAttribute(`position`,new h(P,3)),R.setAttribute(`aPosInfra`,new h(F,3)),R.setAttribute(`aPosNet`,new h(I,3)),R.setAttribute(`aPosPro`,new h(L,3)),R.setAttribute(`aSeed`,new h(ce,1)),A.push(R);let z=t.isDark?2:1,B=new r({vertexShader:ee,fragmentShader:te,transparent:!0,depthWrite:!1,blending:z,uniforms:{uTime:{value:0},uPixelRatio:{value:E},uWInfra:{value:0},uWNet:{value:0},uWPro:{value:0},uPointer:{value:new a(0,0)},uPrimary:{value:new i(t.primary)},uSecondary:{value:new i(t.secondary)},uIsDark:{value:+!!t.isDark}}});j.push(B),M.push(B),k.add(new s(R,B));let ue=new y(.42,40,40),de=new y(.68,14,14),fe=new u({transparent:!0,opacity:0,depthWrite:!1});A.push(ue,de),j.push(fe);let V=[];n.slice(0,3).forEach((e,n)=>{let a=se[n]??new b(0,0,0),s=n===1,c=s?t.secondary:t.primary,l=new r({vertexShader:ne,fragmentShader:re,transparent:!0,depthWrite:!1,blending:z,uniforms:{uColor:{value:new i(c)},uPrimary:{value:new i(t.primary)},uSecondary:{value:new i(t.secondary)},uBase:{value:new i(t.isDark?`#050b17`:`#e4eef6`)},uTime:{value:0},uFocus:{value:1},uIsDark:{value:+!!t.isDark}}});j.push(l),M.push(l);let u=new o(ue,l);u.position.copy(a),k.add(u);let d=new o(de,fe);d.position.copy(a),d.userData={clusterId:e.id},k.add(d),V.push({id:e.id,anchor:a,beaconMesh:u,beaconMat:l,hitMesh:d,isSecondary:s})});let pe=[];for(let e=0;e<V.length;e+=1){let n=V[(e+1)%V.length];if(!n||n===V[e])continue;let a=V[e].anchor.clone().add(n.anchor).multiplyScalar(.5);a.y+=e===1?-.32:.42;let o=new m(V[e].anchor,a,n.anchor).getPoints(48),s=new Float32Array(49);for(let e=0;e<=48;e+=1)s[e]=e/48;let c=new l().setFromPoints(o);c.setAttribute(`aProgress`,new h(s,1)),A.push(c);let u=new r({vertexShader:ie,fragmentShader:ae,transparent:!0,depthWrite:!1,blending:z,uniforms:{uPrimary:{value:new i(t.primary)},uSecondary:{value:new i(t.secondary)},uTime:{value:0},uOffset:{value:e*.33},uActive:{value:.4},uIsDark:{value:+!!t.isDark}}});j.push(u),M.push(u),pe.push(u),k.add(new g(c,u))}let H=new d,U=new a,W=0,G=0,me=e=>{let t=O.domElement.getBoundingClientRect();if(t.width<=0||t.height<=0)return;U.x=(e.clientX-t.left)/t.width*2-1,U.y=-((e.clientY-t.top)/t.height)*2+1,W=U.x*.2,G=U.y*.1,H.setFromCamera(U,D);let n=H.intersectObjects(V.map(e=>e.hitMesh),!1);O.domElement.style.cursor=n.length>0?`pointer`:`default`},he=e=>{let t=O.domElement.getBoundingClientRect();if(t.width<=0||t.height<=0)return;U.x=(e.clientX-t.left)/t.width*2-1,U.y=-((e.clientY-t.top)/t.height)*2+1,H.setFromCamera(U,D);let n=H.intersectObjects(V.map(e=>e.hitMesh),!1);if(n.length>0){let e=n[0].object.userData.clusterId;x(_()===e?null:e)}};O.domElement.addEventListener(`pointermove`,me),O.domElement.addEventListener(`click`,he);let K=null;typeof ResizeObserver<`u`&&(K=new ResizeObserver(e=>{let t=e[0];if(!t)return;let n=Math.max(260,Math.floor(t.contentRect.width)),r=Math.max(180,Math.floor(t.contentRect.height));D.aspect=n/r,D.updateProjectionMatrix(),O.setSize(n,r,!1)}),K.observe(e));let q=!0,J=0,Y=performance.now(),X=0,Z=new b(0,.72,6.2),ge=new b(0,.05,0),Q=new b(0,.05,0),_e=new b,ve=e=>{X+=e;let t=_(),n=V.findIndex(e=>e.id===t),r=n>=0?V[n]:null,i=+(n===0),a=+(n===1),o=+(n===2);B.uniforms.uTime.value=X,B.uniforms.uWInfra.value+=(i-B.uniforms.uWInfra.value)*.07,B.uniforms.uWNet.value+=(a-B.uniforms.uWNet.value)*.07,B.uniforms.uWPro.value+=(o-B.uniforms.uWPro.value)*.07,B.uniforms.uPointer.value.lerp(U,.08),r?(Z.set(r.anchor.x*.16+W,r.anchor.y+.56+G,5.65),Q.set(r.anchor.x*.14,r.anchor.y*.45,0)):(Z.set(W*1.6,.72+G,6.2),Q.set(0,.05,0)),D.position.lerp(Z,.06),ge.lerp(Q,.08),D.lookAt(ge),V.forEach(e=>{let n=t===null||t===e.id,r=t===e.id?1.18:n?.94:.62,i=t===e.id?1:n?.72:.25;e.beaconMesh.scale.lerp(_e.set(r,r,r),.09),e.beaconMat.uniforms.uTime.value=X,e.beaconMat.uniforms.uFocus.value+=(i-e.beaconMat.uniforms.uFocus.value)*.09}),pe.forEach(e=>{e.uniforms.uTime.value=X;let n=t===null?.4:.85;e.uniforms.uActive.value+=(n-e.uniforms.uActive.value)*.08}),O.render(oe,D)};ve(0);let $=e=>{if(!q)return;J=window.requestAnimationFrame($);let t=Math.min(.05,(e-Y)/1e3);Y=e,ve(t)};return J=window.requestAnimationFrame($),{setActive(e){e!==q&&(q=e,q?(Y=performance.now(),J=window.requestAnimationFrame($)):J&&=(window.cancelAnimationFrame(J),0))},setPalette(e){let t=+!!e.isDark,n=e.isDark?2:1;M.forEach(r=>{r.blending!==n&&(r.blending=n,r.needsUpdate=!0),r.uniforms.uPrimary&&r.uniforms.uPrimary.value.set(e.primary),r.uniforms.uSecondary&&r.uniforms.uSecondary.value.set(e.secondary),r.uniforms.uIsDark&&(r.uniforms.uIsDark.value=t)}),V.forEach(t=>{let n=t.isSecondary?e.secondary:e.primary;t.beaconMat.uniforms.uColor.value.set(n),t.beaconMat.uniforms.uBase.value.set(e.isDark?`#050b17`:`#e4eef6`)})},dispose(){q=!1,J&&window.cancelAnimationFrame(J),K?.disconnect(),O.domElement.removeEventListener(`pointermove`,me),O.domElement.removeEventListener(`click`,he);for(let e of A)e.dispose();for(let e of j)e.dispose();O.dispose(),O.domElement.remove()}}}function T({clusters:e,activeClusterId:t}){let n=[{x:95,y:120},{x:240,y:58},{x:385,y:120}];return(0,S.jsx)(`div`,{className:`flex h-full w-full items-center justify-center px-4 py-3`,children:(0,S.jsxs)(`svg`,{viewBox:`0 0 480 180`,className:`h-full w-full max-w-[480px]`,fill:`none`,"aria-hidden":`true`,children:[(0,S.jsx)(`path`,{d:`M 95 120 Q 168 62 240 58 Q 312 62 385 120 Q 240 156 95 120 Z`,stroke:`currentColor`,strokeOpacity:`0.22`,strokeDasharray:`4 6`,className:`text-primary`}),e.slice(0,3).map((e,r)=>{let i=n[r]??{x:240,y:90},a=t===null||t===e.id;return(0,S.jsxs)(`g`,{opacity:a?1:.4,children:[(0,S.jsx)(`circle`,{cx:i.x,cy:i.y,r:`26`,stroke:`currentColor`,strokeOpacity:`0.32`,className:r===1?`text-secondary`:`text-primary`}),(0,S.jsx)(`circle`,{cx:i.x,cy:i.y,r:`8`,fill:`currentColor`,fillOpacity:`0.25`,stroke:`currentColor`,strokeWidth:`1.4`,className:r===1?`text-secondary`:`text-primary`})]},e.id)})]})})}function E({clusters:e,activeClusterId:t,onSelectCluster:n,ariaLabel:r}){let i=x.useRef(t),a=x.useRef(n);x.useEffect(()=>{i.current=t},[t]),x.useEffect(()=>{a.current=n},[n]);let o=e.map(e=>`${e.id}:${e.skillCount}`).join(`|`),s=x.useCallback((t,n)=>w({container:t,initialPalette:n,clusters:e,getActiveClusterId:()=>i.current,onSelectCluster:e=>a.current(e)}),[o]);return(0,S.jsx)(_,{ariaLabel:r,className:`h-full w-full`,mountScene:s,fallback:(0,S.jsx)(T,{clusters:e,activeClusterId:t})})}export{E as SkillsConstellation3D,E as default,w as createSkillsConstellationScene};