"use client";

/**
 * Capelo de formatura em three.js puro, construído no código (sem arquivo de
 * modelo): tábua fina de bordas arredondadas, calota levemente alargada, botão,
 * cordão e borla que balança com a velocidade da rolagem (uma mola simples).
 * Cores chapadas (material toon em 3 tons), como o capelo em vetor dos vídeos
 * da Casa Brasília. O capelo gira devagar sozinho.
 *
 * Sem @react-three/fiber: só as classes usadas do three entram no pacote.
 * Desenha só quando algo muda (o capelo girando na tela, a borla); fora disso
 * o canvas fica parado.
 */
import { useEffect, useRef } from "react";
import {
  AmbientLight,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DataTexture,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  LatheGeometry,
  MathUtils,
  Mesh,
  MeshToonMaterial,
  NearestFilter,
  NoToneMapping,
  PerspectiveCamera,
  RGBAFormat,
  Scene,
  Shape,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
} from "three";
import { cap, capBridge, pointer } from "./capState";

/* ---------- Geometria ---------- */

function roundedBoardGeometry(size = 2, radius = 0.1, thickness = 0.05) {
  const h = size / 2;
  const s = new Shape();
  s.moveTo(-h + radius, -h);
  s.lineTo(h - radius, -h);
  s.quadraticCurveTo(h, -h, h, -h + radius);
  s.lineTo(h, h - radius);
  s.quadraticCurveTo(h, h, h - radius, h);
  s.lineTo(-h + radius, h);
  s.quadraticCurveTo(-h, h, -h, h - radius);
  s.lineTo(-h, -h + radius);
  s.quadraticCurveTo(-h, -h, -h + radius, -h);
  const g = new ExtrudeGeometry(s, { depth: thickness, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.018, bevelSegments: 3, curveSegments: 8 });
  g.translate(0, 0, -thickness / 2);
  g.rotateX(-Math.PI / 2); // deitada
  return g;
}

function skullcapGeometry() {
  // Perfil girado: um pouco mais largo embaixo, como a calota de um capelo real.
  const pts = [new Vector2(0.6, 0), new Vector2(0.62, -0.18), new Vector2(0.66, -0.4), new Vector2(0.69, -0.52)];
  return new LatheGeometry(pts, 56);
}

/** Rampa de luz em 3 degraus: cada face ganha uma de três tonalidades chapadas. */
function flatSteps() {
  const t = new DataTexture(new Uint8Array([90, 90, 90, 255, 170, 170, 170, 255, 255, 255, 255, 255]), 3, 1, RGBAFormat);
  t.minFilter = t.magFilter = NearestFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
}

/* ---------- Cena ---------- */

const FOV = 32;
const CAMERA_Z = 9;

export default function Cap3D({ onReady }: { onReady: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const ready = useRef(onReady);
  useEffect(() => {
    ready.current = onReady;
  }, [onReady]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    renderer.toneMapping = NoToneMapping;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.domElement.setAttribute("aria-hidden", "true");
    el.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(FOV, 1, 0.1, 100);
    camera.position.set(0, 0, CAMERA_Z);
    // Luz suave: principal (janela), contorno por trás e ambiente quente. Sem HDRI.
    scene.add(new HemisphereLight("#fff4e6", "#3a2420", 0.9));
    const key = new DirectionalLight("#fff1e0", 2.1);
    key.position.set(-4, 6, 5);
    const rim = new DirectionalLight("#ffd9b6", 1.6);
    rim.position.set(3, 2, -6);
    scene.add(key, rim, new AmbientLight("#ffffff", 0.25));

    const steps = flatSteps();
    const mats = {
      board: new MeshToonMaterial({ color: cap.board, gradientMap: steps }),
      skull: new MeshToonMaterial({ color: cap.board, gradientMap: steps, side: DoubleSide }),
      tassel: new MeshToonMaterial({ color: cap.tassel, gradientMap: steps }),
    };
    const cordCurve = new CatmullRomCurve3([new Vector3(0, 0.055, 0), new Vector3(0.45, 0.06, 0.45), new Vector3(0.9, 0.05, 0.9)]);
    const hangCurve = new CatmullRomCurve3([new Vector3(0, 0, 0), new Vector3(0.01, -0.18, 0), new Vector3(0, -0.36, 0)]);
    const geo = {
      board: roundedBoardGeometry(),
      skull: skullcapGeometry(),
      cord: new TubeGeometry(cordCurve, 24, 0.014, 8, false),
      hang: new TubeGeometry(hangCurve, 16, 0.014, 8, false),
      tassel: new CylinderGeometry(0.03, 0.085, 0.34, 20, 1),
      knot: new SphereGeometry(0.035, 16, 12),
      button: new CylinderGeometry(0.07, 0.07, 0.03, 24),
    };

    // O capelo principal
    const group = new Group();
    const mesh = (g: BufferGeometry, m: Material, y = 0) => {
      const x = new Mesh(g, m);
      x.position.y = y;
      return x;
    };
    group.add(mesh(geo.board, mats.board), mesh(geo.skull, mats.skull, -0.02), mesh(geo.button, mats.tassel, 0.06), mesh(geo.cord, mats.tassel));
    // Cordão que pende com a borla
    const swing = new Group();
    swing.position.set(0.9, 0.05, 0.9);
    swing.add(mesh(geo.hang, mats.tassel), mesh(geo.knot, mats.tassel, -0.36), mesh(geo.tassel, mats.tassel, -0.54));
    group.add(swing);
    scene.add(group);

    const tmpColor = new Color();

    // Tamanho visível no plano z = 0.
    const viewport = { width: 1, height: 1 };
    const spring = { angle: 0, vel: 0 };
    const look = { x: 0, y: 0 };
    let spinAngle = -0.5;
    let last = performance.now();
    let frame = 0;
    let first = true;

    function update(dt: number) {
      const d = Math.min(Math.max(dt, 0), 1 / 30);
      let moving = false;

      // Ponteiro: o capelo vira um pouco na direção dele (suavizado).
      look.x += (pointer.x - look.x) * 0.08;
      look.y += (pointer.y - look.y) * 0.08;
      if (Math.abs(pointer.x - look.x) + Math.abs(pointer.y - look.y) > 0.001) moving = true;

      const base = Math.min(viewport.width, viewport.height) * 0.26;
      group.position.set((cap.x * viewport.width) / 2, (cap.y * viewport.height) / 2, 0);
      group.visible = cap.s > 0.01;
      // Gira sozinho, devagar, enquanto está na tela.
      if (group.visible && cap.spin > 0) {
        spinAngle += d * cap.spin;
        moving = true;
      }
      group.rotation.set(cap.rx - look.y * 0.25, cap.ry + spinAngle + look.x * 0.45, cap.rz);
      group.scale.setScalar(Math.max(cap.s, 0.0001) * base);

      for (const [mat, target] of [[mats.board, cap.board], [mats.skull, cap.board], [mats.tassel, cap.tassel]] as const) {
        tmpColor.set(target);
        if (!mat.color.equals(tmpColor)) {
          mat.color.lerp(tmpColor, 0.12);
          if (Math.abs(mat.color.r - tmpColor.r) + Math.abs(mat.color.g - tmpColor.g) + Math.abs(mat.color.b - tmpColor.b) < 0.004) mat.color.copy(tmpColor);
          else moving = true;
        }
      }

      // Borla: mola amortecida, empurrada pela velocidade da rolagem.
      const push = MathUtils.clamp(cap.velocity / 2500, -1, 1) * 0.9;
      const acc = -28 * (spring.angle - push) - 5 * spring.vel;
      spring.vel += acc * d;
      spring.angle += spring.vel * d;
      swing.rotation.set(spring.angle * 0.6, 0, -spring.angle);
      if (Math.abs(spring.vel) > 0.002 || Math.abs(spring.angle - push) > 0.002) moving = true;

      return moving;
    }

    function tick(now: number) {
      frame = 0;
      const moving = update((now - last) / 1000);
      last = now;
      renderer.render(scene, camera);
      if (first) {
        first = false;
        ready.current();
      }
      if (moving) invalidate();
    }
    function invalidate() {
      if (frame) return;
      // Depois de uma pausa, o primeiro passo não pula (no máximo um quadro).
      last = Math.max(last, performance.now() - 1000 / 30);
      frame = requestAnimationFrame(tick);
    }

    const resize = () => {
      const w = el.clientWidth || window.innerWidth;
      const h = el.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      viewport.height = 2 * Math.tan(MathUtils.degToRad(FOV / 2)) * CAMERA_Z;
      viewport.width = viewport.height * camera.aspect;
      invalidate();
    };

    capBridge.invalidate = invalidate;
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    return () => {
      capBridge.invalidate = () => {};
      cancelAnimationFrame(frame);
      ro.disconnect();
      Object.values(geo).forEach((g) => g.dispose());
      Object.values(mats).forEach((m) => m.dispose());
      steps.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} style={{ position: "absolute", inset: 0 }} />;
}
