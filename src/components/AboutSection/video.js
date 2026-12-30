/*
  VIDEO: the photo that opens into the aftermovie.
    1. Cloth        the photo folding open like fabric (WebGL)
    2. Aftermovie   the YouTube video on top of it, and the blue tag that follows the cursor

  CSS cannot bend a picture, so the photo is drawn on a grid of points and each point is moved.
  Careful: the text between the backticks ` is real code that runs on the graphics card, not comments.
*/

import gsap from "gsap";
import * as THREE from "three";
import { FOLD_STRENGTH, MEDIA } from "./config";

/* ============================ 1. CLOTH ============================ */

// WHERE each point of the grid is (this makes the fold)
const vertexShader = /* glsl */ `
  uniform vec2 uView;
  uniform vec4 uSmall;   // x, y, w, h in px
  uniform vec4 uBig;
  uniform float uGrow, uIntro, uLag;
  uniform vec2 uTilt, uShift;
  varying vec2 vUv;
  varying float vBend;

  void main() {
    // u runs left to right, v runs top to bottom
    vec2 p = vec2(uv.x, 1.0 - uv.y);
    vUv = p;

    // Every point travels from the small card to the big panel, but points near the
    // bottom-right corner leave later. That delay is what makes the panel fold like cloth.
    float delay = pow(p.y, 1.8) * mix(0.6, 1.0, p.x) * uLag;
    float t = clamp((uGrow - delay) / (1.0 - uLag), 0.0, 1.0);
    t = t * t * (3.0 - 2.0 * t);
    float air = sin(3.14159265 * t);
    vBend = air * p.x;

    vec4 rect = mix(uSmall, uBig, t);
    vec2 pos = rect.xy + p * rect.zw;
    pos.y -= air * p.x * (1.0 - p.y) * min(uBig.w, uBig.z * 0.5) * 0.085;   // top-right corner lifts
    pos.y += (1.0 - uIntro) * uSmall.w * 0.08 * (1.0 + p.x * p.y);

    // Small perspective tilt that follows the pointer
    vec4 whole = mix(uSmall, uBig, uGrow);
    vec2 centre = whole.xy + whole.zw * 0.5;
    vec2 rel = pos - centre;
    float focal = uView.x;
    float z = rel.x * uTilt.x + rel.y * uTilt.y;
    pos = centre + rel * focal / (focal - z) + uShift;

    vec2 ndc = pos / uView * 2.0 - 1.0;
    gl_Position = vec4(ndc.x, -ndc.y, 0.0, 1.0);
  }
`;

// The COLOUR of each pixel
const fragmentShader = /* glsl */ `
  uniform sampler2D uPoster;
  uniform float uPosterAspect, uPosterReady, uGrow, uIntro;
  uniform vec4 uSmall, uBig;
  varying vec2 vUv;
  varying float vBend;

  void main() {
    vec2 size = mix(uSmall.zw, uBig.zw, uGrow);

    // Smooth edges
    vec2 edge = min(vUv, 1.0 - vUv) / max(fwidth(vUv), vec2(0.00001));
    float alpha = clamp(min(edge.x, edge.y), 0.0, 1.0) * uIntro;

    // Fill the card without stretching the picture
    float aspect = size.x / size.y;
    vec2 scale = aspect > uPosterAspect ? vec2(1.0, uPosterAspect / aspect) : vec2(aspect / uPosterAspect, 1.0);
    vec2 st = (vUv - 0.5) * scale + 0.5;
    vec3 col = mix(vec3(0.13, 0.0, 0.2), texture2D(uPoster, vec2(st.x, 1.0 - st.y)).rgb, uPosterReady);

    // Light and shade across the fold
    col += vec3(0.3, 0.16, 0.24) * vBend * vUv.y * (1.0 - vUv.x) * 0.9;
    col *= 1.0 - vBend * vUv.x * vUv.y * 0.35;

    gl_FragColor = vec4(col * alpha, alpha);
  }
`;

function createRenderer(canvas, bend) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const uniforms = {
    uView: { value: new THREE.Vector2(1, 1) },
    uSmall: { value: new THREE.Vector4() },
    uBig: { value: new THREE.Vector4() },
    uTilt: { value: new THREE.Vector2() },
    uShift: { value: new THREE.Vector2() },
    uGrow: { value: 0 },
    uIntro: { value: 0 },
    uLag: { value: bend ? FOLD_STRENGTH : 0 },
    uPoster: { value: null },
    uPosterAspect: { value: 16 / 9 },
    uPosterReady: { value: 0 },
  };
  const poster = new THREE.TextureLoader().load(
    MEDIA.poster,
    ({ image }) => {
      uniforms.uPosterAspect.value = image.width / image.height;
      uniforms.uPosterReady.value = 1;
    },
    undefined,
    () => console.warn(`About section: poster not found at public${MEDIA.poster}. Check config.js.`),
  );
  uniforms.uPoster.value = poster;

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    premultipliedAlpha: true,
    depthTest: false,
    side: THREE.DoubleSide,
  });
  const geometry = new THREE.PlaneGeometry(1, 1, 64, 48);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(mesh);
  const camera = new THREE.Camera();

  return {
    resize(width, height, small, big) {
      renderer.setSize(width, height, false);
      uniforms.uView.value.set(width, height);
      uniforms.uSmall.value.set(small.x, small.y, small.w, small.h);
      uniforms.uBig.value.set(big.x, big.y, big.w, big.h);
    },
    render(grow, intro, tilt, shift) {
      uniforms.uGrow.value = grow;
      uniforms.uIntro.value = intro;
      uniforms.uTilt.value.set(tilt.x, tilt.y);
      uniforms.uShift.value.set(shift.x, shift.y);
      renderer.render(scene, camera);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      poster.dispose();
      renderer.dispose();
    },
  };
}

export function createCloth({ one, state, reduced }) {
  const fallback = one("fallback"); // a normal <img>, for browsers without WebGL
  let renderer = null;
  let small = { x: 0, y: 0, w: 1, h: 1 };
  let big = small;

  try {
    renderer = createRenderer(one("canvas"), !reduced);
  } catch {
    fallback.classList.remove("hidden");
  }

  return {
    // small = where the photo starts, big = the opened aftermovie card
    resize(sizes) {
      small = sizes.small;
      big = sizes.big;
      renderer?.resize(sizes.width, sizes.height, small, big);
    },
    update({ shift, tilt }) {
      if (renderer) {
        renderer.render(state.grow, state.intro, tilt, shift);
        return;
      }
      const mix = (a, b) => a + (b - a) * state.grow;
      Object.assign(fallback.style, {
        left: `${mix(small.x, big.x) + shift.x}px`,
        top: `${mix(small.y, big.y) + shift.y}px`,
        width: `${mix(small.w, big.w)}px`,
        height: `${mix(small.h, big.h)}px`,
        opacity: state.intro,
      });
    },
    destroy: () => renderer?.dispose(),
  };
}

/* ============================ 2. AFTERMOVIE ============================ */

// YouTube loads when the photo starts to open and plays muted on a loop at full size.
// If it cannot play, the photo simply stays.

const clamp = gsap.utils.clamp;

export function createAftermovie({ one, listen, pointer, canHover, state }) {
  const player = one("player");
  const video = one("video");
  const link = one("link");
  const tag = one("tag");
  const frame = player.querySelector("iframe");

  /* ----- Video ----- */

  const tell = (message) => frame.contentWindow?.postMessage(JSON.stringify(message), "*");
  const youtube = (func, ...args) => tell({ event: "command", func, args });
  let ready = false; // the player answers
  let started = false; // the video is really running
  let playing = false; // we want it to run
  let shown = 0; // 0 = photo, 1 = video
  let lastHello = 0;

  listen(window, "message", (e) => {
    if (e.source !== frame.contentWindow) return;
    try {
      const { event, info } = JSON.parse(e.data);
      ready = true;
      const playerState = event === "onStateChange" ? info : info?.playerState;
      if (playerState === 1 && playing) started = true;
    } catch {
      // not a message from the player
    }
  });

  const updateVideo = (dt, full) => {
    if (!frame.src && state.grow > 0) {
      frame.src =
        `https://www.youtube-nocookie.com/embed/${MEDIA.youtubeId}?enablejsapi=1&mute=1&controls=0` +
        `&playsinline=1&rel=0&disablekb=1&iv_load_policy=3&loop=1&playlist=${MEDIA.youtubeId}` +
        `&origin=${window.location.origin}`;
    }
    if (frame.src && !ready && performance.now() - lastHello > 250) {
      lastHello = performance.now();
      tell({ event: "listening", id: 1, channel: "widget" });
    }

    if (full && ready && !playing) {
      playing = true;
      youtube("playVideo");
    } else if (!full && playing) {
      playing = false;
      started = false;
    }

    // Fade in only once it is running, so YouTube's loading screen is never seen
    const before = shown;
    const target = playing && started ? 1 : 0;
    shown += (target - shown) * (1 - Math.exp(-dt * (target ? 6 : 20)));
    if (Math.abs(target - shown) < 0.01) shown = target;
    if (shown !== before) video.style.opacity = shown;
    if (before > 0 && shown === 0) {
      youtube("pauseVideo");
      youtube("seekTo", 0, true); // next time it starts from the beginning
    }
    link.style.pointerEvents = full ? "auto" : "none";
  };

  /* ----- Blue tag ----- */

  const at = { x: 0, y: 0, size: 0, over: false };
  listen(link, "pointerenter", () => {
    at.over = true;
    if (at.size < 0.05) {
      const box = player.getBoundingClientRect();
      at.x = pointer.px - box.left;
      at.y = pointer.py - box.top;
    }
  });
  listen(link, "pointerleave", () => (at.over = false));

  const updateTag = (dt, full) => {
    const target = full && (at.over || !canHover) ? 1 : 0; // on phones the tag just sits at the bottom
    if (!target && at.size === 0) return;
    const box = player.getBoundingClientRect();
    const x = canHover ? clamp(0, box.width, pointer.px - box.left) : box.width / 2;
    const y = canHover ? clamp(0, box.height, pointer.py - box.top) : box.height - 40;
    const ease = canHover ? 1 - Math.exp(-dt * 7) : 1;
    at.x += (x - at.x) * ease;
    at.y += (y - at.y) * ease;
    at.size += (target - at.size) * (1 - Math.exp(-dt * 12));
    if (!target && at.size < 0.01) at.size = 0;
    tag.style.transform = `translate(${at.x}px, ${at.y}px) translate(-50%, -50%) scale(${at.size})`;
  };

  return {
    // Put the player exactly on top of the opened photo
    resize({ big }) {
      Object.assign(player.style, { left: `${big.x}px`, top: `${big.y}px`, width: `${big.w}px`, height: `${big.h}px` });
    },
    update(dt, { shift, tilt }, screenWidth) {
      const full = state.grow > 0.99;
      updateVideo(dt, full);
      updateTag(dt, full);
      player.style.transform =
        `translate(${shift.x}px, ${shift.y}px) perspective(${screenWidth}px) ` +
        `matrix3d(1,0,${tilt.x},0, 0,1,${tilt.y},0, 0,0,1,0, 0,0,0,1)`;
    },
    pause() {
      if (playing) youtube("pauseVideo");
      playing = false;
    },
  };
}
