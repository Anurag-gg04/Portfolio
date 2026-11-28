import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  RotateCcw,
} from 'lucide-react';
import {
  getStationById,
  stepStationId,
  WORLD_STATIONS,
  type WorldStationId,
} from '../utils/world3dLogic';

interface PortfolioWorld3DProps {
  onExit3D: () => void;
}

const _targetCamPos = new THREE.Vector3(12.5, 7.2, 13.5);
const _targetLookAt = new THREE.Vector3(0, 1.3, -1.2);
const _scratchMatrix = new THREE.Matrix4();
const _scratchPos = new THREE.Vector3();
const _scratchQuat = new THREE.Quaternion();
const _scratchScale = new THREE.Vector3(1, 1, 1);

function createFloorGridTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#020804';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(0, 255, 127, 0.14)';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(79, 255, 75, 0.06)';
    ctx.lineWidth = 1;
    const step = 64;
    for (let i = step; i < 512; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.anisotropy = anisotropy;
  return tex;
}

function createPlaqueTexture(title: string, subtitle: string, anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#041208';
    ctx.fillRect(0, 0, 512, 192);

    ctx.strokeStyle = '#00FF7F';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, 496, 176);

    ctx.fillStyle = '#00FF7F';
    ctx.font = 'bold 34px "JetBrains Mono", monospace';
    ctx.fillText(title, 28, 76);

    ctx.fillStyle = '#C8ECC8';
    ctx.font = '24px "DM Sans", sans-serif';
    ctx.fillText(subtitle, 28, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
    grad.addColorStop(0.55, 'rgba(0, 12, 5, 0.36)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

export function PortfolioWorld3D({ onExit3D }: PortfolioWorld3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [activeStation, setActiveStation] = useState<WorldStationId>('overview');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const stationRef = useRef<WorldStationId>('overview');
  const flyingRef = useRef<boolean>(false);

  const selectStation = (id: WorldStationId) => {
    stationRef.current = id;
    setActiveStation(id);
    const spec = getStationById(id);
    _targetCamPos.set(...spec.cameraPosition);
    _targetLookAt.set(...spec.lookAt);
    flyingRef.current = true;
  };

  const selectStationRef = useRef(selectStation);
  selectStationRef.current = selectStation;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'ArrowRight') {
        selectStationRef.current(stepStationId(stationRef.current, 1));
      } else if (e.key === 'ArrowLeft') {
        selectStationRef.current(stepStationId(stationRef.current, -1));
      } else if (e.key === 'r' || e.key === 'R') {
        selectStationRef.current('overview');
      } else if (e.key === 'Escape') {
        if (stationRef.current !== 'overview') {
          selectStationRef.current('overview');
        }
      } else if (e.key >= '1' && e.key <= '6') {
        const idx = Number(e.key) - 1;
        if (WORLD_STATIONS[idx]) {
          selectStationRef.current(WORLD_STATIONS[idx].id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return undefined;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x010a03);
    scene.fog = new THREE.FogExp2(0x010a03, 0.024);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 160);
    camera.position.copy(_targetCamPos);

    const controls = new OrbitControls(camera, canvas);
    controls.target.copy(_targetLookAt);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minDistance = 3.2;
    controls.maxDistance = 34;
    controls.addEventListener('start', () => {
      flyingRef.current = false;
    });

    // 3-Point Warm/Cool Studio Lighting + Subtle Emerald Point Accents
    const hemiLight = new THREE.HemisphereLight(0x9be5c8, 0x020804, 0.7);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.8);
    keyLight.position.set(11, 16, 10);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -16;
    keyLight.shadow.camera.right = 16;
    keyLight.shadow.camera.top = 16;
    keyLight.shadow.camera.bottom = -16;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x00ff7f, 1.15);
    rimLight.position.set(-12, 9, -12);
    scene.add(rimLight);

    const corePoint = new THREE.PointLight(0x00ff7f, 4.5, 16);
    corePoint.position.set(0, 3.2, 0);
    scene.add(corePoint);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Shared Textures & Materials
    const floorTex = createFloorGridTexture(maxAniso);
    const contactTex = createContactShadowTexture();

    const obsidianMat = new THREE.MeshStandardMaterial({
      color: 0x07140b,
      roughness: 0.72,
      metalness: 0.25,
    });
    const brushedMetalMat = new THREE.MeshStandardMaterial({
      color: 0x1e3826,
      roughness: 0.28,
      metalness: 0.88,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x355c40,
      roughness: 0.22,
      metalness: 0.9,
    });
    const emeraldGlowMat = new THREE.MeshStandardMaterial({
      color: 0x00ff7f,
      emissive: 0x00ff7f,
      emissiveIntensity: 1.35,
      roughness: 0.2,
      metalness: 0.3,
    });
    const acidGlowMat = new THREE.MeshStandardMaterial({
      color: 0x4fff4b,
      emissive: 0x4fff4b,
      emissiveIntensity: 1.1,
      roughness: 0.25,
      metalness: 0.25,
    });
    const amberGlowMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.95,
      roughness: 0.3,
      metalness: 0.3,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x9ef7c8,
      roughness: 0.08,
      metalness: 0.05,
      transparent: true,
      opacity: isSoftwareGl ? 0.32 : 0.45,
      depthWrite: false,
      clearcoat: 1.0,
    });

    // Grounded Architectural Plaza Floor
    const floorGeo = new THREE.CircleGeometry(46, 48);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.84,
      metalness: 0.12,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const ringGeo = new THREE.RingGeometry(4.8, 4.92, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x00ff7f,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const plazaRing = new THREE.Mesh(ringGeo, ringMat);
    plazaRing.rotation.x = -Math.PI / 2;
    plazaRing.position.y = 0.025;
    scene.add(plazaRing);

    const outerRingGeo = new THREE.RingGeometry(9.2, 9.3, 64);
    const outerRing = new THREE.Mesh(outerRingGeo, ringMat);
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = 0.025;
    scene.add(outerRing);

    const contactGeo = new THREE.CircleGeometry(2.8, 32);
    const contactMat = new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    });

    const addContactShadow = (x: number, z: number, scale = 1) => {
      const shadow = new THREE.Mesh(contactGeo, contactMat);
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.set(x, 0.015, z);
      shadow.scale.setScalar(scale);
      scene.add(shadow);
    };

    const interactables: THREE.Object3D[] = [];
    const registerInteractive = (obj: THREE.Object3D, id: WorldStationId) => {
      obj.userData.stationId = id;
      obj.traverse((child) => {
        child.userData.stationId = id;
      });
      interactables.push(obj);
    };

    const addPlaque = (
      parent: THREE.Group,
      title: string,
      subtitle: string,
      y: number,
      z: number,
    ) => {
      const tex = createPlaqueTexture(title, subtitle, maxAniso);
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: 0xffffff,
        emissiveIntensity: 0.45,
        roughness: 0.35,
        metalness: 0.1,
      });
      const plate = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.72, 0.08), mat);
      plate.position.set(0, y, z);
      parent.add(plate);
    };

    // ---------------------------------------------------------
    // STATION 1: CENTRAL IDENTITY CORE (0, 0, 0) - 6 parts
    // ---------------------------------------------------------
    const coreGroup = new THREE.Group();
    const coreBase1 = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.35, 0.28, 6), obsidianMat);
    coreBase1.position.y = 0.14;
    coreBase1.castShadow = true;
    coreBase1.receiveShadow = true;
    const coreBase2 = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.75, 0.34, 6), brushedMetalMat);
    coreBase2.position.y = 0.45;
    const corePrism = new THREE.Mesh(new THREE.OctahedronGeometry(0.72, 0), emeraldGlowMat);
    corePrism.position.y = 1.95;
    const coreGlass = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 2.2, 6, 1, true), glassMat);
    coreGlass.position.y = 1.75;
    coreGlass.renderOrder = 3;
    const gyroOuter = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.055, 12, 48), trimMat);
    gyroOuter.position.y = 1.95;
    const gyroInner = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.04, 12, 48), acidGlowMat);
    gyroInner.position.y = 1.95;
    coreGroup.add(coreBase1, coreBase2, corePrism, coreGlass, gyroOuter, gyroInner);
    addPlaque(coreGroup, 'ANURAG TOMAR', 'Java Backend & Security', 0.55, 1.82);
    scene.add(coreGroup);
    addContactShadow(0, 0, 1.1);
    registerInteractive(coreGroup, 'core');

    // ---------------------------------------------------------
    // STATION 2: CINEBOOK AI PAVILION (-6.4, 0, -2.4) - 6+ parts
    // ---------------------------------------------------------
    const cineGroup = new THREE.Group();
    cineGroup.position.set(-6.4, 0, -2.4);
    const cinePlinth = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.28, 3.4), obsidianMat);
    cinePlinth.position.y = 0.14;
    cinePlinth.receiveShadow = true;
    cineGroup.add(cinePlinth);

    const cineScreen = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.35, 0.14), brushedMetalMat);
    cineScreen.position.set(0, 1.65, -1.2);
    const cineScreenFace = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.1, 0.04), emeraldGlowMat);
    cineScreenFace.position.set(0, 1.65, -1.11);
    cineGroup.add(cineScreen, cineScreenFace);

    // 3 tiered seat rows (4 seats per tier)
    const seatGeo = new THREE.BoxGeometry(0.42, 0.34, 0.4);
    for (let r = 0; r < 3; r++) {
      const stepTier = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.22, 0.72), brushedMetalMat);
      stepTier.position.set(0, 0.36 + r * 0.24, -0.35 + r * 0.78);
      cineGroup.add(stepTier);
      for (let c = 0; c < 4; c++) {
        const isHeld = r === 0 && c === 0;
        const isBooked = (r === 0 && c === 1) || (r === 1 && c === 2);
        const seatMat = isHeld ? acidGlowMat : isBooked ? amberGlowMat : emeraldGlowMat;
        const seat = new THREE.Mesh(seatGeo, seatMat);
        seat.position.set(-0.96 + c * 0.64, 0.64 + r * 0.24, -0.35 + r * 0.78);
        cineGroup.add(seat);
      }
    }
    const cineLockRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 10, 32), emeraldGlowMat);
    cineLockRing.position.set(1.35, 1.45, 0);
    cineGroup.add(cineLockRing);
    addPlaque(cineGroup, 'CINEBOOK AI', 'MySQL Row Locks · Spring Boot', 0.45, 1.74);
    scene.add(cineGroup);
    addContactShadow(-6.4, -2.4, 1.2);
    registerInteractive(cineGroup, 'cinebook');

    // ---------------------------------------------------------
    // STATION 3: NETSENTRY SENTINEL (6.4, 0, -2.4) - 6 parts
    // ---------------------------------------------------------
    const netGroup = new THREE.Group();
    netGroup.position.set(6.4, 0, -2.4);
    const netBase = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.05, 0.32, 8), obsidianMat);
    netBase.position.y = 0.16;
    const netChassis = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.55, 1.3), brushedMetalMat);
    netChassis.position.y = 1.08;
    netGroup.add(netBase, netChassis);

    // 5 detection rule analyzer fins
    const finGeo = new THREE.BoxGeometry(0.14, 0.95, 0.42);
    for (let f = 0; f < 5; f++) {
      const fin = new THREE.Mesh(finGeo, f === 0 || f === 1 ? amberGlowMat : emeraldGlowMat);
      fin.position.set(-0.56 + f * 0.28, 2.28, -0.15);
      netGroup.add(fin);
    }

    const radarMount = new THREE.Group();
    radarMount.position.set(0, 2.95, 0.25);
    const dishRing = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.06, 12, 32), trimMat);
    const dishCore = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.32, 24, 1, true), brushedMetalMat);
    dishCore.rotation.x = Math.PI / 2;
    const dishBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), emeraldGlowMat);
    dishBeacon.position.z = 0.28;
    radarMount.add(dishRing, dishCore, dishBeacon);
    radarMount.rotation.x = -0.35;
    netGroup.add(radarMount);
    addPlaque(netGroup, 'NETSENTRY', 'Java 17 Flow Analyzer · 5 Rules', 0.45, 1.65);
    scene.add(netGroup);
    addContactShadow(6.4, -2.4, 1.1);
    registerInteractive(netGroup, 'netsentry');

    // ---------------------------------------------------------
    // STATION 4: SECURE BANK VAULT (0, 0, -7.2) - 5 parts
    // ---------------------------------------------------------
    const bankGroup = new THREE.Group();
    bankGroup.position.set(0, 0, -7.2);
    const bankPlinth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.32, 2.6), obsidianMat);
    bankPlinth.position.y = 0.16;
    const bankVault = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.35, 1.55), brushedMetalMat);
    bankVault.position.y = 1.48;
    const vaultWheel = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 12, 28), trimMat);
    vaultWheel.position.set(0, 1.55, 0.82);
    const vaultPin1 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 18), emeraldGlowMat);
    vaultPin1.rotation.x = Math.PI / 2;
    vaultPin1.position.set(-0.68, 2.25, 0.82);
    const vaultPin2 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 18), emeraldGlowMat);
    vaultPin2.rotation.x = Math.PI / 2;
    vaultPin2.position.set(0.68, 2.25, 0.82);
    bankGroup.add(bankPlinth, bankVault, vaultWheel, vaultPin1, vaultPin2);
    addPlaque(bankGroup, 'SECURE BANK', 'Core Java · OOP · PIN Lockout', 0.45, 1.34);
    scene.add(bankGroup);
    addContactShadow(0, -7.2, 1.15);
    registerInteractive(bankGroup, 'securebank');

    // ---------------------------------------------------------
    // STATION 5: TOOLKIT & CREDENTIALS ARRAY (0, 0, 4.4) - 5 parts
    // ---------------------------------------------------------
    const stackGroup = new THREE.Group();
    stackGroup.position.set(0, 0, 4.4);
    const stackPlinth = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.26, 2.0), obsidianMat);
    stackPlinth.position.y = 0.13;
    const towerL = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.05, 0.9), brushedMetalMat);
    towerL.position.set(-1.15, 1.28, 0);
    const towerR = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.05, 0.9), brushedMetalMat);
    towerR.position.set(1.15, 1.28, 0);
    const bridgeBar = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.18, 0.36), emeraldGlowMat);
    bridgeBar.position.set(0, 2.4, 0);
    stackGroup.add(stackPlinth, towerL, towerR, bridgeBar);
    addPlaque(stackGroup, 'STACK & DIT', 'Spring · MySQL · OWASP · Burp', 0.55, 1.05);
    scene.add(stackGroup);
    addContactShadow(0, 4.4, 1.15);
    registerInteractive(stackGroup, 'toolkit');

    // ---------------------------------------------------------
    // INSTANCED DATA CONDUIT NODES (28 nodes)
    // ---------------------------------------------------------
    const nodeCount = 28;
    const nodeGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
    const nodeInstanced = new THREE.InstancedMesh(nodeGeo, acidGlowMat, nodeCount);
    nodeInstanced.frustumCulled = false;
    const nodeMeta = Array.from({ length: nodeCount }, (_, i) => ({
      angle: (i / nodeCount) * Math.PI * 2,
      radius: 4.8 + (i % 3) * 2.2,
      speed: 0.25 + (i % 4) * 0.08,
      yBase: 0.35 + (i % 5) * 0.42,
    }));
    scene.add(nodeInstanced);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycast click-to-focus station
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(interactables, true);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.stationId as WorldStationId | undefined;
        if (hitId) {
          selectStationRef.current(hitId);
        }
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop (paced with afterDraw on software WebGL)
    let disposed = false;
    let frameId = 0;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      corePrism.rotation.y = elapsed * 0.65;
      gyroOuter.rotation.x = elapsed * 0.42;
      gyroOuter.rotation.y = elapsed * 0.25;
      gyroInner.rotation.z = -elapsed * 0.55;
      cineLockRing.rotation.y = elapsed * 0.7;
      radarMount.rotation.y = Math.sin(elapsed * 0.85) * 0.65;
      vaultWheel.rotation.z = elapsed * 0.45;

      for (let i = 0; i < nodeCount; i++) {
        const meta = nodeMeta[i];
        const a = meta.angle + elapsed * meta.speed;
        _scratchPos.set(
          Math.cos(a) * meta.radius,
          meta.yBase + Math.sin(elapsed * 1.4 + i) * 0.18,
          Math.sin(a) * meta.radius,
        );
        _scratchMatrix.compose(_scratchPos, _scratchQuat, _scratchScale);
        nodeInstanced.setMatrixAt(i, _scratchMatrix);
      }
      nodeInstanced.instanceMatrix.needsUpdate = true;

      if (flyingRef.current) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 4.5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 4.5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 4.5, delta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLookAt.x, 5.2, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLookAt.y, 5.2, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLookAt.z, 5.2, delta);

        if (
          camera.position.distanceTo(_targetCamPos) < 0.04 &&
          controls.target.distanceTo(_targetLookAt) < 0.04
        ) {
          flyingRef.current = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      floorTex.dispose();
      contactTex.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  const currentStation = getStationById(activeStation);

  return (
    <div
      data-world-station={activeStation}
      className="relative w-screen h-[100dvh] bg-[#010A03] text-[#E6FFE6] overflow-hidden select-none"
    >
      {/* Isolated WebGL mount container */}
      <div
        ref={mountRef}
        data-testid="world-3d-canvas"
        aria-label="Interactive 3D portfolio architecture world"
        className="absolute inset-0 w-full h-full"
      />

      {webglError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#010A03]">
          <p className="text-lg font-semibold text-[#E6FFE6] mb-3">
            WebGL 3D context is unavailable in this browser session.
          </p>
          <button
            type="button"
            onClick={onExit3D}
            className="px-6 py-3 rounded-full bg-[#00FF7F] text-[#010A03] font-semibold text-sm"
          >
            Return to 2D Portfolio
          </button>
        </div>
      )}

      {/* Top Bar Overlay (Unobstructed center viewport) */}
      <div className="pointer-events-none fixed top-0 inset-x-0 z-20 p-4 sm:p-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onExit3D}
          className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#051308]/95 border border-[#00FF7F]/50 text-[#E6FFE6] hover:bg-[#00FF7F] hover:text-[#010A03] text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to 2D Site</span>
        </button>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => selectStation('overview')}
            aria-label="Reset 3D camera"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#051308]/95 border border-[#4FFF4B]/25 text-xs font-mono-tech text-[#A0BFA0] hover:text-[#00FF7F] hover:border-[#00FF7F]/50 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset view</span>
          </button>
        </div>
      </div>

      {/* Focused Station Details Banner (Bottom-left / above dock, compact, never blocks center) */}
      {!dockCollapsed && (
        <aside
          aria-label="Active 3D station specification"
          className="pointer-events-auto fixed bottom-24 left-4 sm:left-6 z-20 max-w-sm rounded-2xl border border-[#4FFF4B]/25 bg-[#020804]/92 p-4 sm:p-5 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono-tech text-[11px] text-[#00FF7F] mb-1">
                {currentStation.code} · {currentStation.subtitle}
              </p>
              <h1 className="text-lg sm:text-xl font-bold text-[#E6FFE6] leading-tight">
                {currentStation.title}
              </h1>
            </div>
            {currentStation.linkUrl && (
              <a
                href={currentStation.linkUrl}
                target={currentStation.linkUrl.startsWith('mailto:') ? undefined : '_blank'}
                rel={currentStation.linkUrl.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                aria-label={currentStation.linkLabel}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#00FF7F] text-[#010A03] text-xs font-semibold hover:bg-[#4FFF4B] transition-colors whitespace-nowrap shrink-0"
              >
                <span>{currentStation.linkLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
          </div>

          <p className="mt-2.5 text-xs leading-relaxed text-[#C8ECC8]">
            {currentStation.summary}
          </p>

          <p className="mt-3 pt-2.5 border-t border-[#4FFF4B]/15 font-mono-tech text-[11px] text-[#A0BFA0]">
            {currentStation.stack.join(' · ')}
          </p>
        </aside>
      )}

      {/* Collapsible Bottom Control Dock */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center max-w-[95vw]">
        <button
          type="button"
          onClick={() => setDockCollapsed((prev) => !prev)}
          aria-expanded={!dockCollapsed}
          className="mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#4FFF4B]/25 bg-[#020804]/95 font-mono-tech text-[11px] text-[#A0BFA0] hover:text-[#00FF7F] transition-colors whitespace-nowrap"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Show Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Hide Controls</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div
            role="toolbar"
            aria-label="3D station navigation"
            className="flex items-center gap-1.5 px-2.5 py-2 rounded-2xl border border-[#4FFF4B]/25 bg-[#020804]/95 overflow-x-auto max-w-full"
          >
            <button
              type="button"
              onClick={() => selectStation(stepStationId(activeStation, -1))}
              aria-label="Previous 3D station"
              className="p-2 rounded-xl border border-[#4FFF4B]/15 text-[#A0BFA0] hover:text-[#00FF7F] hover:border-[#00FF7F]/40 transition-colors shrink-0"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            {WORLD_STATIONS.map((station) => {
              const isSelected = activeStation === station.id;
              return (
                <button
                  key={station.id}
                  type="button"
                  onClick={() => selectStation(station.id)}
                  aria-pressed={isSelected}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-[#00FF7F] text-[#010A03] font-semibold'
                      : 'bg-[#051308] text-[#C8ECC8] hover:text-[#00FF7F] border border-[#4FFF4B]/10'
                  }`}
                >
                  {station.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => selectStation(stepStationId(activeStation, 1))}
              aria-label="Next 3D station"
              className="p-2 rounded-xl border border-[#4FFF4B]/15 text-[#A0BFA0] hover:text-[#00FF7F] hover:border-[#00FF7F]/40 transition-colors shrink-0"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
