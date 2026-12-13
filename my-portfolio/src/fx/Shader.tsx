import { useEffect, useRef } from 'react';

// Domain-warped noise in the site palette. Follows the pointer, pauses off screen,
// draws one still frame for reduced motion, and leaves the CSS fallback if WebGL is missing.
const FRAG = `
precision highp float;
uniform vec2 r; uniform float t; uniform vec2 m;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.02+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/r;
  vec2 p=(gl_FragCoord.xy-.5*r)/r.y;
  vec2 mm=(m-.5)*vec2(r.x/r.y,1.);
  float d=length(p-mm);
  vec2 q=vec2(fbm(p*1.5+t*.05),fbm(p*1.5+vec2(5.2,1.3)-t*.04));
  vec2 w=vec2(fbm(p*1.3+3.*q+vec2(1.7,9.2)+t*.03+.5*mm),fbm(p*1.3+3.*q+vec2(8.3,2.8)-t*.025));
  float f=fbm(p*1.2+3.6*w);
  vec3 bg=vec3(.075,.075,.09);
  vec3 rose=vec3(.663,.29,.29);
  vec3 coral=vec3(.918,.549,.549);
  vec3 cream=vec3(.957,.937,.902);
  vec3 c=mix(bg,rose*.6,smoothstep(.38,.82,f));
  c=mix(c,coral*.75,smoothstep(.6,.95,f*length(w))*.75);
  c+=cream*.07*smoothstep(.78,1.,f);
  c+=rose*.35*exp(-d*3.2);
  c*=1.-.6*smoothstep(.25,1.15,length(uv-.5)*1.35);
  c+=(h(gl_FragCoord.xy+fract(t))-.5)*.04;
  gl_FragColor=vec4(c,1.);
}`;
const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

export default function Shader({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // A fresh canvas per mount: a context lost in cleanup can never be reused.
    const canvas = document.createElement('canvas');
    if (className) canvas.className = className;
    ref.current!.appendChild(canvas);
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) return () => canvas.remove();
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return () => canvas.remove();
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(prog, 'r');
    const uT = gl.getUniformLocation(prog, 't');
    const uM = gl.getUniformLocation(prog, 'm');
    canvas.classList.add('is-live');

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const target = { x: 0.62, y: 0.55 };
    const mouse = { x: 0.62, y: 0.55 };
    let raf = 0;
    let visible = true;
    const start = performance.now();

    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const draw = (now: number) => {
      mouse.x += (target.x - mouse.x) * 0.05;
      mouse.y += (target.y - mouse.y) * 0.05;
      gl.uniform2f(uR, canvas.width, canvas.height);
      gl.uniform1f(uT, reduced ? 12 : (now - start) / 1000);
      gl.uniform2f(uM, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => {
      draw(now);
      if (visible && !reduced) raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      target.x = (e.clientX - b.left) / b.width;
      target.y = 1 - (e.clientY - b.top) / b.height;
    };
    const ro = new ResizeObserver(() => {
      size();
      if (reduced) draw(performance.now());
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !reduced) raf = requestAnimationFrame(loop);
    });
    io.observe(canvas);
    window.addEventListener('pointermove', onMove, { passive: true });
    size();
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
    };
  }, [className]);

  return <div ref={ref} className="gl-host" aria-hidden="true" />;
}
