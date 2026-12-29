import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Pre-allocated scratch helpers (zero GC inside animation loop)
const _mouseTarget = new THREE.Vector2(0, 0);
const _mouseCurrent = new THREE.Vector2(0, 0);

/** Procedural CanvasTexture for industrial "20V MAX XR" side nameplate */
function createToolBadgeTexture(
  bgHex: string,
  accentHex: string,
  title: string,
  subtitle: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle brushed grain lines
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for (let y = 0; y < canvas.height; y += 6) {
      ctx.fillRect(0, y, canvas.width, 2);
    }

    // Crisp side accent stripe
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, 26, canvas.height);
    ctx.fillRect(canvas.width - 14, 0, 14, canvas.height);

    // Bold industrial stencil label
    ctx.fillStyle = '#0D0D0C';
    ctx.font = '900 72px system-ui, -apple-system, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 48, 80);

    ctx.fillStyle = '#1C1B18';
    ctx.font = '700 32px ui-monospace, monospace';
    ctx.fillText(subtitle, 50, 142);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/** Procedural CanvasTexture for knurled dark steel chuck grip */
function createKnurlTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#222220';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#3B3B38';
    ctx.lineWidth = 3;
    for (let i = -256; i < 512; i += 14) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 256, 256);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(i + 256, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/** Procedural CanvasTexture for circular saw blade face markings */
function createBladeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#B8BDC4';
    ctx.fillRect(0, 0, 512, 512);

    // Concentric brushed steel lathe rings
    for (let r = 40; r < 250; r += 8) {
      ctx.beginPath();
      ctx.arc(256, 256, r, 0, Math.PI * 2);
      ctx.strokeStyle = r % 16 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(20,20,22,0.12)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Industrial yellow & black ring accent
    ctx.beginPath();
    ctx.arc(256, 256, 138, 0, Math.PI * 2);
    ctx.strokeStyle = '#F5B301';
    ctx.lineWidth = 18;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(256, 256, 94, 0, Math.PI * 2);
    ctx.strokeStyle = '#151513';
    ctx.lineWidth = 6;
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

interface ToolMaterials {
  dewaltYellow: THREE.MeshPhysicalMaterial;
  cabraOrange: THREE.MeshPhysicalMaterial;
  matteRubber: THREE.MeshStandardMaterial;
  darkPolymer: THREE.MeshStandardMaterial;
  brushedSteel: THREE.MeshPhysicalMaterial;
  chromeVanadium: THREE.MeshPhysicalMaterial;
  knurledSteel: THREE.MeshStandardMaterial;
  triggerRed: THREE.MeshStandardMaterial;
  ledGlow: THREE.MeshStandardMaterial;
  dewaltDecal: THREE.MeshStandardMaterial;
  bladeFace: THREE.MeshStandardMaterial;
}

/**
 * 1. Composite 11-Part Procedural DeWalt 20V MAX Brushless Drill / Parafusadeira
 */
function buildDewaltDrill(mats: ToolMaterials): {
  group: THREE.Group;
  spinner: THREE.Object3D;
} {
  const group = new THREE.Group();

  // 1) Main horizontal yellow motor barrel (beveled extruded profile)
  const bodyGeo = new THREE.CylinderGeometry(0.32, 0.34, 1.38, 20);
  bodyGeo.rotateZ(Math.PI / 2);
  const body = new THREE.Mesh(bodyGeo, mats.dewaltYellow);
  body.position.set(0, 0.42, 0);
  group.add(body);

  // 2) Top rubberized overmold ridge + speed switch
  const topOvermold = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 0.14, 0.42),
    mats.matteRubber
  );
  topOvermold.position.set(-0.04, 0.72, 0);
  group.add(topOvermold);

  const speedSwitch = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.08, 0.18),
    mats.darkPolymer
  );
  speedSwitch.position.set(0.06, 0.81, 0);
  group.add(speedSwitch);

  // 3) Rear brushed cooling cap + vents
  const rearCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.32, 0.2, 18),
    mats.darkPolymer
  );
  rearCap.rotation.z = Math.PI / 2;
  rearCap.position.set(-0.75, 0.42, 0);
  group.add(rearCap);

  // 4) Side 20V MAX XR nameplate plaques (both sides)
  const plaqueGeo = new THREE.BoxGeometry(0.72, 0.25, 0.03);
  const plaqueFront = new THREE.Mesh(plaqueGeo, mats.dewaltDecal);
  plaqueFront.position.set(-0.08, 0.42, 0.32);
  group.add(plaqueFront);

  const plaqueBack = new THREE.Mesh(plaqueGeo, mats.dewaltDecal);
  plaqueBack.rotation.y = Math.PI;
  plaqueBack.position.set(-0.08, 0.42, -0.32);
  group.add(plaqueBack);

  // 5) Ergonomic angled pistol grip (extruded beveled silhouette)
  const gripShape = new THREE.Shape();
  gripShape.moveTo(-0.22, 0.28);
  gripShape.lineTo(0.24, 0.28);
  gripShape.lineTo(0.08, -0.78);
  gripShape.lineTo(-0.36, -0.78);
  gripShape.closePath();

  const gripGeo = new THREE.ExtrudeGeometry(gripShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 3,
  });
  gripGeo.center();
  const grip = new THREE.Mesh(gripGeo, mats.matteRubber);
  grip.position.set(-0.18, -0.18, 0);
  group.add(grip);

  // Yellow side trim strip on grip
  const gripTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.72, 0.44),
    mats.dewaltYellow
  );
  gripTrim.rotation.z = -0.15;
  gripTrim.position.set(-0.22, -0.18, 0);
  group.add(gripTrim);

  // 6) Trigger switch
  const trigger = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.22, 0.14),
    mats.triggerRed
  );
  trigger.rotation.z = 0.25;
  trigger.position.set(0.16, 0.04, 0);
  group.add(trigger);

  // 7) Chunky 20V MAX XR Lithium Battery Pack at base
  const batteryBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.42, 0.68),
    mats.darkPolymer
  );
  batteryBase.position.set(-0.12, -0.88, 0);
  group.add(batteryBase);

  const batteryRail = new THREE.Mesh(
    new THREE.BoxGeometry(1.14, 0.14, 0.64),
    mats.dewaltYellow
  );
  batteryRail.position.set(-0.12, -0.64, 0);
  group.add(batteryRail);

  // Glowing 3-bar LED worklight + battery indicator
  const workLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.1, 0.14),
    mats.ledGlow
  );
  workLed.position.set(0.48, -0.66, 0);
  group.add(workLed);

  // 8) Torque clutch ring + spinning keyless chuck + hex drill bit
  const clutchRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.31, 0.26, 20),
    mats.darkPolymer
  );
  clutchRing.rotation.z = Math.PI / 2;
  clutchRing.position.set(0.76, 0.42, 0);
  group.add(clutchRing);

  const spinner = new THREE.Group();
  spinner.position.set(0.92, 0.42, 0);

  const chuck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.27, 0.46, 20),
    mats.knurledSteel
  );
  chuck.rotation.z = Math.PI / 2;
  chuck.position.x = 0.22;
  spinner.add(chuck);

  const chuckNose = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.2, 0.16, 16),
    mats.brushedSteel
  );
  chuckNose.rotation.z = Math.PI / 2;
  chuckNose.position.x = 0.52;
  spinner.add(chuckNose);

  // Hex drill bit + spiral flutes
  const drillBit = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 0.85, 6),
    mats.chromeVanadium
  );
  drillBit.rotation.z = Math.PI / 2;
  drillBit.position.x = 0.96;
  spinner.add(drillBit);

  const bitTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.048, 0.14, 6),
    mats.chromeVanadium
  );
  bitTip.rotation.z = -Math.PI / 2;
  bitTip.position.x = 1.44;
  spinner.add(bitTip);

  group.add(spinner);

  return { group, spinner };
}

/**
 * 2. Composite 9-Part Procedural DeWalt Circular Saw / Serra Circular 7-1/4"
 */
function buildCircularSaw(mats: ToolMaterials): {
  group: THREE.Group;
  spinner: THREE.Object3D;
} {
  const group = new THREE.Group();

  // 1) Heavy-gauge beveled aluminum base shoe plate
  const shoe = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.08, 0.98),
    mats.brushedSteel
  );
  shoe.position.set(0, -0.35, 0);
  group.add(shoe);

  // 2) Upper half-moon aluminum blade shroud
  const guardShape = new THREE.Shape();
  guardShape.absarc(0, 0, 0.72, 0, Math.PI, false);
  guardShape.lineTo(-0.72, -0.05);
  guardShape.lineTo(0.72, -0.05);
  guardShape.closePath();

  const guardGeo = new THREE.ExtrudeGeometry(guardShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  guardGeo.center();
  const guard = new THREE.Mesh(guardGeo, mats.brushedSteel);
  guard.position.set(0.06, 0.18, 0.24);
  group.add(guard);

  // 3) Side DeWalt yellow cylindrical motor housing
  const motor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.34, 0.84, 20),
    mats.dewaltYellow
  );
  motor.rotation.x = Math.PI / 2;
  motor.position.set(-0.08, 0.22, -0.26);
  group.add(motor);

  const motorCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.32, 0.16, 18),
    mats.darkPolymer
  );
  motorCap.rotation.x = Math.PI / 2;
  motorCap.position.set(-0.08, 0.22, -0.74);
  group.add(motorCap);

  // 4) Rear ergonomic D-handle + front pommel grip
  const handleArch = new THREE.Mesh(
    new THREE.TorusGeometry(0.34, 0.085, 12, 20, Math.PI),
    mats.matteRubber
  );
  handleArch.position.set(-0.56, 0.44, -0.04);
  handleArch.rotation.z = 0.25;
  group.add(handleArch);

  const frontPommel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.13, 0.42, 14),
    mats.matteRubber
  );
  frontPommel.rotation.z = -0.35;
  frontPommel.position.set(0.56, 0.56, -0.1);
  group.add(frontPommel);

  // 5) Compact 20V battery pack at rear
  const pack = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.32, 0.52),
    mats.darkPolymer
  );
  pack.position.set(-0.78, 0.04, -0.04);
  group.add(pack);

  const packAccent = new THREE.Mesh(
    new THREE.BoxGeometry(0.66, 0.1, 0.5),
    mats.dewaltYellow
  );
  packAccent.position.set(-0.78, 0.22, -0.04);
  group.add(packAccent);

  // 6) Spinning 24-tooth tungsten-carbide saw blade
  const spinner = new THREE.Group();
  spinner.position.set(0.06, -0.06, 0.24);

  const teethCount = 24;
  const bladeShape = new THREE.Shape();
  for (let i = 0; i < teethCount; i++) {
    const a1 = (i / teethCount) * Math.PI * 2;
    const a2 = ((i + 0.45) / teethCount) * Math.PI * 2;
    const a3 = ((i + 0.78) / teethCount) * Math.PI * 2;
    const rOut = 0.68;
    const rIn = 0.58;
    if (i === 0) {
      bladeShape.moveTo(Math.cos(a1) * rIn, Math.sin(a1) * rIn);
    } else {
      bladeShape.lineTo(Math.cos(a1) * rIn, Math.sin(a1) * rIn);
    }
    bladeShape.lineTo(Math.cos(a2) * rOut, Math.sin(a2) * rOut);
    bladeShape.lineTo(Math.cos(a3) * rIn, Math.sin(a3) * rIn);
  }
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.035,
    bevelEnabled: false,
  });
  bladeGeo.center();
  const bladeMesh = new THREE.Mesh(bladeGeo, mats.chromeVanadium);
  spinner.add(bladeMesh);

  // Painted circular face graphic disc
  const faceDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.54, 0.54, 0.042, 28),
    mats.bladeFace
  );
  faceDisc.rotation.x = Math.PI / 2;
  spinner.add(faceDisc);

  // Arbor bolt
  const arbor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.09, 6),
    mats.darkPolymer
  );
  arbor.rotation.x = Math.PI / 2;
  spinner.add(arbor);

  group.add(spinner);

  return { group, spinner };
}

/**
 * 3. Composite 8-Part Industrial Angle Grinder / Esmerilhadeira Angular
 */
function buildAngleGrinder(mats: ToolMaterials): {
  group: THREE.Group;
  spinner: THREE.Object3D;
} {
  const group = new THREE.Group();

  // 1) Long cylindrical ergonomic body (vibrant orange + matte rubber grip)
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.22, 1.56, 20),
    mats.cabraOrange
  );
  body.rotation.z = Math.PI / 2;
  body.position.set(-0.32, 0.16, 0);
  group.add(body);

  const gripSleeve = new THREE.Mesh(
    new THREE.CylinderGeometry(0.255, 0.245, 0.82, 20),
    mats.matteRubber
  );
  gripSleeve.rotation.z = Math.PI / 2;
  gripSleeve.position.set(-0.48, 0.16, 0);
  group.add(gripSleeve);

  // Rear vent tail
  const tail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.22, 0.26, 16),
    mats.darkPolymer
  );
  tail.rotation.z = Math.PI / 2;
  tail.position.set(-1.22, 0.16, 0);
  group.add(tail);

  // 2) Die-cast aluminum right-angle gearbox head
  const gearHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.44, 0.46),
    mats.brushedSteel
  );
  gearHead.position.set(0.62, 0.16, 0);
  group.add(gearHead);

  // Spindle lock button
  const lockBtn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.08, 12),
    mats.triggerRed
  );
  lockBtn.position.set(0.64, 0.41, 0);
  group.add(lockBtn);

  // 3) Side auxiliary anti-vibration handle
  const sideHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.105, 0.88, 14),
    mats.matteRubber
  );
  sideHandle.rotation.x = Math.PI / 2;
  sideHandle.rotation.z = 0.22;
  sideHandle.position.set(0.54, 0.12, 0.64);
  group.add(sideHandle);

  // 4) Half-circle steel spark guard
  const guard = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.68, 0.14, 24, 1, true, Math.PI * 0.45, Math.PI * 1.1),
    mats.darkPolymer
  );
  guard.position.set(0.64, -0.22, 0);
  group.add(guard);

  // 5) Spinning abrasive cutting disc + center flange
  const spinner = new THREE.Group();
  spinner.position.set(0.64, -0.24, 0);

  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.62, 0.04, 32),
    mats.darkPolymer
  );
  spinner.add(disc);

  const discRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.025, 8, 28),
    mats.cabraOrange
  );
  discRing.rotation.x = Math.PI / 2;
  discRing.position.y = -0.02;
  spinner.add(discRing);

  const flange = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.09, 16),
    mats.chromeVanadium
  );
  spinner.add(flange);

  group.add(spinner);

  return { group, spinner };
}

/**
 * 4. Composite Forged Chrome-Vanadium Combination Wrench / Chave Combinada
 */
function buildCombinationWrench(mats: ToolMaterials): THREE.Group {
  const group = new THREE.Group();

  // Forged flat I-beam shaft
  const shaft = new THREE.Mesh(
    new THREE.BoxGeometry(1.72, 0.2, 0.09),
    mats.chromeVanadium
  );
  group.add(shaft);

  // Recessed grip groove on both faces
  const groove = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.09, 0.105),
    mats.brushedSteel
  );
  group.add(groove);

  // Open U-jaw head on +X end
  const jawLeft = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.13, 0.13),
    mats.chromeVanadium
  );
  jawLeft.position.set(1.02, 0.16, 0);
  jawLeft.rotation.z = 0.28;
  group.add(jawLeft);

  const jawRight = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.13, 0.13),
    mats.chromeVanadium
  );
  jawRight.position.set(1.02, -0.16, 0);
  jawRight.rotation.z = -0.28;
  group.add(jawRight);

  const jawNeck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.13, 16),
    mats.chromeVanadium
  );
  jawNeck.rotation.x = Math.PI / 2;
  jawNeck.position.set(0.84, 0, 0);
  group.add(jawNeck);

  // 12-point ring head on -X end
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.075, 12, 12),
    mats.chromeVanadium
  );
  ring.position.set(-0.98, 0, 0);
  group.add(ring);

  return group;
}

interface FloatingActor {
  root: THREE.Group;
  spinner?: THREE.Object3D;
  spinSpeed: number;
  direction: 1 | -1;
  speedX: number;
  baseY: number;
  baseZ: number;
  bobAmp: number;
  bobFreq: number;
  phase: number;
  rotSpeedX: number;
  rotSpeedY: number;
  rotSpeedZ: number;
  boundX: number;
}

/**
 * FloatingTools3D
 * Full-bleed Studio PBR Three.js scene with passing procedural 3D DeWalt-style
 * power tools (20V Brushless Drill, Circular Saw, Angle Grinder, Chrome-Vanadium Wrenches)
 * and instanced floating hex hardware gliding across depth lanes.
 */
export function FloatingTools3D() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Detect software WebGL (SwiftShader / llvmpipe / WARP) via GPU renderer string
    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0e0e0c, 0.042);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    camera.position.set(0, 0.2, 13.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(width, height);
    renderer.setClearColor(0x0e0e0c, 0);

    container.appendChild(renderer.domElement);

    // Studio PBR reflection map (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Warm / Cool 3-point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0x88a2c4, 0x1a1510, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe1b8, 2.2);
    keyLight.position.set(8, 10, 9);
    scene.add(keyLight);

    const orangeRim = new THREE.DirectionalLight(0xff6a1a, 2.6);
    orangeRim.position.set(-9, -4, 5);
    scene.add(orangeRim);

    const topRim = new THREE.PointLight(0xffae34, 18, 28);
    topRim.position.set(0, 6, 4);
    scene.add(topRim);

    // Procedural Textures
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const dewaltBadgeTex = createToolBadgeTexture(
      '#F5B301',
      '#141412',
      '20V MAX',
      'XR BRUSHLESS',
      maxAniso
    );
    const knurlTex = createKnurlTexture(maxAniso);
    const bladeTex = createBladeTexture(maxAniso);

    // Shared PBR Material Library (varied roughness >= 0.25 across adjacent parts)
    const mats: ToolMaterials = {
      dewaltYellow: new THREE.MeshPhysicalMaterial({
        color: 0xf5b301,
        roughness: 0.26,
        metalness: 0.08,
        clearcoat: 0.72,
        clearcoatRoughness: 0.2,
      }),
      cabraOrange: new THREE.MeshPhysicalMaterial({
        color: 0xff6a1a,
        roughness: 0.28,
        metalness: 0.1,
        clearcoat: 0.68,
        clearcoatRoughness: 0.22,
      }),
      matteRubber: new THREE.MeshStandardMaterial({
        color: 0x1c1b19,
        roughness: 0.86,
        metalness: 0.05,
      }),
      darkPolymer: new THREE.MeshStandardMaterial({
        color: 0x262522,
        roughness: 0.56,
        metalness: 0.12,
      }),
      brushedSteel: new THREE.MeshPhysicalMaterial({
        color: 0xa7aeb8,
        roughness: 0.24,
        metalness: 0.92,
        clearcoat: 0.15,
      }),
      chromeVanadium: new THREE.MeshPhysicalMaterial({
        color: 0xd9dfe8,
        roughness: 0.14,
        metalness: 0.96,
      }),
      knurledSteel: new THREE.MeshStandardMaterial({
        map: knurlTex,
        roughness: 0.42,
        metalness: 0.78,
      }),
      triggerRed: new THREE.MeshStandardMaterial({
        color: 0xe6451e,
        roughness: 0.34,
        metalness: 0.08,
      }),
      ledGlow: new THREE.MeshStandardMaterial({
        color: 0xfff0c2,
        emissive: 0xffb347,
        emissiveIntensity: 2.2,
        roughness: 0.2,
      }),
      dewaltDecal: new THREE.MeshStandardMaterial({
        map: dewaltBadgeTex,
        roughness: 0.35,
        metalness: 0.1,
      }),
      bladeFace: new THREE.MeshStandardMaterial({
        map: bladeTex,
        roughness: 0.25,
        metalness: 0.82,
      }),
    };

    // Build passing 3D Tool Fleet across layered depth lanes
    const actors: FloatingActor[] = [];

    const drillHero = buildDewaltDrill(mats);
    drillHero.group.scale.setScalar(1.32);
    drillHero.group.position.set(-7.5, 2.5, 1.4);
    drillHero.group.rotation.set(0.25, 0.65, -0.18);
    scene.add(drillHero.group);
    actors.push({
      root: drillHero.group,
      spinner: drillHero.spinner,
      spinSpeed: 3.4,
      direction: 1,
      speedX: 1.05,
      baseY: 2.5,
      baseZ: 1.4,
      bobAmp: 0.35,
      bobFreq: 0.85,
      phase: 0.2,
      rotSpeedX: 0.16,
      rotSpeedY: 0.32,
      rotSpeedZ: 0.09,
      boundX: 12.8,
    });

    const sawHero = buildCircularSaw(mats);
    sawHero.group.scale.setScalar(1.25);
    sawHero.group.position.set(7.8, -2.35, 0.8);
    sawHero.group.rotation.set(0.2, -0.55, 0.12);
    scene.add(sawHero.group);
    actors.push({
      root: sawHero.group,
      spinner: sawHero.spinner,
      spinSpeed: -4.2,
      direction: -1,
      speedX: 0.92,
      baseY: -2.35,
      baseZ: 0.8,
      bobAmp: 0.32,
      bobFreq: 0.72,
      phase: 1.7,
      rotSpeedX: 0.14,
      rotSpeedY: -0.28,
      rotSpeedZ: 0.11,
      boundX: 13.0,
    });

    const grinderMid = buildAngleGrinder(mats);
    grinderMid.group.scale.setScalar(1.08);
    grinderMid.group.position.set(1.5, 3.65, -2.4);
    grinderMid.group.rotation.set(0.45, -0.4, 0.25);
    scene.add(grinderMid.group);
    actors.push({
      root: grinderMid.group,
      spinner: grinderMid.spinner,
      spinSpeed: 5.0,
      direction: -1,
      speedX: 0.78,
      baseY: 3.65,
      baseZ: -2.4,
      bobAmp: 0.28,
      bobFreq: 0.95,
      phase: 3.1,
      rotSpeedX: -0.18,
      rotSpeedY: 0.25,
      rotSpeedZ: 0.12,
      boundX: 14.2,
    });

    const drillDeep = buildDewaltDrill(mats);
    drillDeep.group.scale.setScalar(0.96);
    drillDeep.group.position.set(-2.6, -3.5, -2.8);
    drillDeep.group.rotation.set(-0.2, 2.5, 0.22);
    scene.add(drillDeep.group);
    actors.push({
      root: drillDeep.group,
      spinner: drillDeep.spinner,
      spinSpeed: 3.8,
      direction: 1,
      speedX: 0.74,
      baseY: -3.5,
      baseZ: -2.8,
      bobAmp: 0.3,
      bobFreq: 0.68,
      phase: 4.4,
      rotSpeedX: 0.12,
      rotSpeedY: -0.26,
      rotSpeedZ: -0.1,
      boundX: 14.5,
    });

    const wrench1 = buildCombinationWrench(mats);
    wrench1.scale.setScalar(1.05);
    wrench1.position.set(6.2, 2.8, -1.2);
    wrench1.rotation.set(0.5, 0.4, 0.7);
    scene.add(wrench1);
    actors.push({
      root: wrench1,
      spinSpeed: 0,
      direction: -1,
      speedX: 1.18,
      baseY: 2.8,
      baseZ: -1.2,
      bobAmp: 0.4,
      bobFreq: 1.05,
      phase: 2.3,
      rotSpeedX: 0.32,
      rotSpeedY: 0.44,
      rotSpeedZ: -0.22,
      boundX: 13.5,
    });

    const wrench2 = buildCombinationWrench(mats);
    wrench2.scale.setScalar(0.88);
    wrench2.position.set(-8.8, -1.65, -1.8);
    wrench2.rotation.set(-0.3, 1.1, -0.5);
    scene.add(wrench2);
    actors.push({
      root: wrench2,
      spinSpeed: 0,
      direction: 1,
      speedX: 1.24,
      baseY: -1.65,
      baseZ: -1.8,
      bobAmp: 0.36,
      bobFreq: 0.9,
      phase: 5.2,
      rotSpeedX: -0.28,
      rotSpeedY: 0.38,
      rotSpeedZ: 0.26,
      boundX: 13.8,
    });

    // InstancedMesh: Floating Hex Nuts & Metallic Sparks (zero draw-call bloat)
    const nutCount = 34;
    const nutGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.08, 6);
    const nutInstanced = new THREE.InstancedMesh(
      nutGeo,
      mats.chromeVanadium,
      nutCount
    );
    nutInstanced.frustumCulled = false;

    const nutDummy = new THREE.Object3D();
    const nutData = Array.from({ length: nutCount }, (_, i) => ({
      x: ((i / nutCount) * 26 - 13) + (Math.random() - 0.5) * 2,
      y: (Math.random() - 0.5) * 10,
      z: -5.5 + Math.random() * 6.5,
      speed: 0.38 + Math.random() * 0.55,
      dir: i % 2 === 0 ? 1 : -1,
      rotX: Math.random() * Math.PI,
      rotY: Math.random() * Math.PI,
      scale: 0.65 + Math.random() * 0.75,
    }));

    nutData.forEach((n, i) => {
      nutDummy.position.set(n.x, n.y, n.z);
      nutDummy.rotation.set(n.rotX, n.rotY, 0);
      nutDummy.scale.setScalar(n.scale);
      nutDummy.updateMatrix();
      nutInstanced.setMatrixAt(i, nutDummy.matrix);
    });
    nutInstanced.instanceMatrix.needsUpdate = true;
    scene.add(nutInstanced);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Responsive sizing
    const onResize = () => {
      if (!container) return;
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      camera.aspect = width / height;
      // Pull camera slightly back on narrow mobile viewports so tools frame nicely
      camera.position.z = width < 640 ? 16.5 : 13.5;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    onResize();

    const onPointerMove = (e: PointerEvent) => {
      _mouseTarget.x = (e.clientX / window.innerWidth - 0.5) * 2;
      _mouseTarget.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // Animation loop (with software WebGL fence-sync pacing)
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();

      // Smooth exponential camera parallax following cursor
      _mouseCurrent.x = THREE.MathUtils.damp(
        _mouseCurrent.x,
        _mouseTarget.x,
        3.5,
        delta
      );
      _mouseCurrent.y = THREE.MathUtils.damp(
        _mouseCurrent.y,
        _mouseTarget.y,
        3.5,
        delta
      );

      camera.position.x = _mouseCurrent.x * 0.9;
      camera.position.y = 0.2 + _mouseCurrent.y * 0.55;
      camera.lookAt(0, 0, 0);

      if (!reducedMotion) {
        // Glide & tumble each 3D power tool across the viewport
        for (const a of actors) {
          a.root.position.x += a.direction * a.speedX * delta;
          if (a.direction === 1 && a.root.position.x > a.boundX) {
            a.root.position.x = -a.boundX;
          } else if (a.direction === -1 && a.root.position.x < -a.boundX) {
            a.root.position.x = a.boundX;
          }

          a.root.position.y =
            a.baseY + Math.sin(elapsed * a.bobFreq + a.phase) * a.bobAmp;
          a.root.rotation.x += a.rotSpeedX * delta;
          a.root.rotation.y += a.rotSpeedY * delta;
          a.root.rotation.z += a.rotSpeedZ * delta;

          if (a.spinner) {
            // Drill chucks spin around local X, saw blades around local Z, grinder discs around local Y
            if (a.spinSpeed === 5.0) {
              a.spinner.rotation.y += a.spinSpeed * delta;
            } else if (a.spinSpeed < 0) {
              a.spinner.rotation.z += a.spinSpeed * delta;
            } else {
              a.spinner.rotation.x += a.spinSpeed * delta;
            }
          }
        }

        // Update instanced hex hardware
        for (let i = 0; i < nutCount; i++) {
          const n = nutData[i];
          n.x += n.dir * n.speed * delta;
          if (n.x > 14) n.x = -14;
          if (n.x < -14) n.x = 14;
          n.rotX += 0.6 * delta;
          n.rotY += 0.8 * delta;

          nutDummy.position.set(
            n.x,
            n.y + Math.sin(elapsed * 0.9 + i) * 0.22,
            n.z
          );
          nutDummy.rotation.set(n.rotX, n.rotY, 0);
          nutDummy.scale.setScalar(n.scale);
          nutDummy.updateMatrix();
          nutInstanced.setMatrixAt(i, nutDummy.matrix);
        }
        nutInstanced.instanceMatrix.needsUpdate = true;
      }

      renderer.render(scene, camera);

      if (!reducedMotion) {
        if (isSoftwareGl) afterDraw(tick);
        else frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);

      // Dispose all GPU resources cleanly
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
          obj.geometry.dispose();
        }
      });
      Object.values(mats).forEach((m) => m.dispose());
      dewaltBadgeTex.dispose();
      knurlTex.dispose();
      bladeTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
    />
  );
}
