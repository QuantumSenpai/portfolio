import { dustFragment, dustVertex, mistFragment, mistVertex } from "./portal-shaders";

const levels = [
  { name: "high", pixels: 740_000, ratio: 1.15, fps: 60, dust: 68, detail: 1 },
  { name: "balanced", pixels: 390_000, ratio: .85, fps: 45, dust: 43, detail: 1 },
  { name: "low", pixels: 180_000, ratio: .62, fps: 26, dust: 22, detail: 0 },
] as const;

function createPass(gl: WebGLRenderingContext, vertex: string, fragment: string, attribute: string, data: Float32Array, size: number) {
  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  if (!program || !buffer) {
    if (program) gl.deleteProgram(program);
    if (buffer) gl.deleteBuffer(buffer);
    return null;
  }

  const shaders = [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const;
  for (const [type, source] of shaders) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
      return null;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    gl.deleteBuffer(buffer);
    return null;
  }
  const position = gl.getAttribLocation(program, attribute);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    viewport: uniform("uViewport"), image: uniform("uImage"), time: uniform("uTime"),
    pointer: uniform("uPointer"), resolution: uniform("uResolution"),
    detail: uniform("uDetail"), pixelRatio: uniform("uPixelRatio"),
  };
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  return {
    u,
    bind() {
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, size, gl.FLOAT, false, 0, 0);
    },
    dispose() {
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
    },
  };
}

export function createPortalRenderer(canvas: HTMLCanvasElement, poster: HTMLImageElement, onFailure: () => void) {
  const hero = canvas.closest("section");
  if (!hero) return null;
  const gl = canvas.getContext("webgl", {
    alpha: true, antialias: false, depth: false, stencil: false,
    premultipliedAlpha: true, powerPreference: "low-power",
  });
  if (!gl) return null;

  const mist = createPass(gl, mistVertex, mistFragment, "aPosition", new Float32Array([-1, -1, 3, -1, -1, 3]), 2);
  const dust = createPass(gl, dustVertex, dustFragment, "aSeed", Float32Array.from({ length: levels[0].dust }, (_, i) => i), 1);
  if (!mist || !dust) {
    mist?.dispose();
    dust?.dispose();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return null;
  }

  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  let quality = !fine ? 2 : (navigator.hardwareConcurrency || 4) >= 8 ? 0 : 1;
  const passes = [mist, dust];
  let width = 0, height = 0, resolution = 1;
  let posterWidth = 0, posterHeight = 0;
  let imageWidth = 0, imageHeight = 0, left = 0, top = 0;
  let frame = 0, time = 0, previous = 0, lastPaint = 0;
  let samples = 0, slowFrames = 0;
  let tx = 0, ty = 0, px = 0, py = 0;
  let active = false, lost = false;

  function resize() {
    if (!gl || lost) return;
    const level = levels[quality];
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const imageAspect = (poster.naturalWidth / poster.naturalHeight) || 1920 / 1081;
    posterWidth = poster.clientWidth;
    posterHeight = poster.clientHeight;
    imageWidth = Math.max(posterWidth, posterHeight * imageAspect);
    imageHeight = imageWidth / imageAspect;
    const [x, y] = getComputedStyle(poster).objectPosition.split(" ").map(parseFloat);
    left = (posterWidth - imageWidth) * x / 100;
    top = (posterHeight - imageHeight) * y / 100;
    resolution = Math.min(devicePixelRatio || 1, level.ratio, Math.sqrt(level.pixels / (width * height)));
    canvas.width = Math.max(1, Math.round(width * resolution));
    canvas.height = Math.max(1, Math.round(height * resolution));
    canvas.dataset.quality = level.name;
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  function pointer(event: PointerEvent) {
    if (!active || event.pointerType === "touch") return;
    const rect = hero!.getBoundingClientRect();
    tx = 2 * (event.clientX - rect.left) / rect.width - 1;
    ty = 2 * (event.clientY - rect.top) / rect.height - 1;
  }

  function center() { tx = 0; ty = 0; }

  function tick(now: number) {
    if (!active || !gl || !mist || !dust) return;
    frame = requestAnimationFrame(tick);
    const gap = previous ? now - previous : 0;
    previous = now;
    if (gap > 0) {
      time += Math.min(gap, 48) / 1000;
      samples++;
      if (gap > 24) slowFrames++;
      if (samples === 100) {
        if (slowFrames >= 22 && quality < levels.length - 1) {
          quality++;
          resize();
        }
        samples = slowFrames = 0;
      }
    }
    const level = levels[quality];
    if (now - lastPaint < 1000 / level.fps - 1 || !width || !height) return;
    const damp = 1 - Math.exp(-Math.min(now - lastPaint, 50) / 180);
    px += (tx - px) * damp;
    py += (ty - py) * damp;
    lastPaint = now;

    const dx = px * 5, dy = py * 3;
    if (fine) poster.style.transform = `translate3d(${dx}px,${dy}px,0) scale(1.012)`;
    const scale = fine ? 1.012 : 1;
    const x = left * scale + dx - posterWidth * (scale - 1) / 2;
    const y = top * scale + dy - posterHeight * (scale - 1) / 2;
    const iw = imageWidth * scale, ih = imageHeight * scale;
    gl.disable(gl.SCISSOR_TEST);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.SCISSOR_TEST);
    // Bound fragment work to the doorway and the ground downwind.
    const sx = Math.max(0, Math.floor((x + iw * .43) * resolution));
    const sy = Math.max(0, Math.floor((height - y - ih * .87) * resolution));
    const maxX = Math.min(canvas.width, Math.ceil((x + iw * 1.07) * resolution));
    const maxY = Math.min(canvas.height, Math.ceil((height - y - ih * .24) * resolution));
    if (maxX <= sx || maxY <= sy) return;
    gl.scissor(sx, sy, maxX - sx, maxY - sy);
    for (const pass of passes) {
      pass.bind();
      gl.uniform2f(pass.u.viewport, width, height);
      gl.uniform4f(pass.u.image, x, y, iw, ih);
      gl.uniform1f(pass.u.time, time);
      gl.uniform2f(pass.u.pointer, px, py);
      if (pass === mist) {
        gl.uniform2f(pass.u.resolution, canvas.width, canvas.height);
        gl.uniform1f(pass.u.detail, level.detail);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      } else {
        gl.uniform1f(pass.u.pixelRatio, resolution);
        gl.drawArrays(gl.POINTS, 0, level.dust);
      }
    }
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  if (fine) {
    hero.addEventListener("pointermove", pointer, { passive: true });
    hero.addEventListener("pointerleave", center);
  }

  function stop() {
    active = false;
    cancelAnimationFrame(frame);
    previous = lastPaint = 0;
    samples = slowFrames = 0;
  }
  function contextLost(event: Event) {
    event.preventDefault();
    lost = true;
    stop();
    poster.style.transform = "";
    delete canvas.dataset.quality;
    canvas.dataset.running = "false";
    onFailure();
  }
  canvas.addEventListener("webglcontextlost", contextLost);
  return {
    setRunning(run: boolean) {
      if (!run || lost) stop();
      else if (!active) {
        active = true;
        frame = requestAnimationFrame(tick);
      }
      canvas.dataset.running = String(active);
    },
    dispose() {
      stop();
      observer.disconnect();
      hero.removeEventListener("pointermove", pointer);
      hero.removeEventListener("pointerleave", center);
      canvas.removeEventListener("webglcontextlost", contextLost);
      poster.style.transform = "";
      mist.dispose();
      dust.dispose();
      if (!lost) gl.getExtension("WEBGL_lose_context")?.loseContext();
      delete canvas.dataset.quality;
      delete canvas.dataset.running;
    },
  };
}
