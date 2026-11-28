import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

type LayerKey = 'ingress' | 'service' | 'data';

interface LayerInfo {
  key: LayerKey;
  index: string;
  name: string;
  detail: string;
}

const LAYERS: Record<LayerKey, LayerInfo> = {
  ingress: {
    key: 'ingress',
    index: '01',
    name: 'Ingress & Auth',
    detail: 'Schema validation, JWT check, and idempotency key verification.',
  },
  service: {
    key: 'service',
    index: '02',
    name: 'Service Logic',
    detail: 'Spring Boot domain orchestration, state rules, and lock acquisition.',
  },
  data: {
    key: 'data',
    index: '03',
    name: 'Consistent State',
    detail: 'ACID transaction commit, row-level locking, and audit persistence.',
  },
};

const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _pos = new THREE.Vector3();
const _scale = new THREE.Vector3(1, 1, 1);
const _euler = new THREE.Euler();

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererName = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererName);
  } catch {
    return true;
  }
}

function createDialPlateTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 512);
    const cx = 256;
    const cy = 256;
    const stroke = 'rgba(230, 255, 230, 0.16)';
    const accent = 'rgba(0, 255, 127, 0.85)';

    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    [136, 184, 224].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    for (let i = 0; i < 36; i += 1) {
      const angle = (i / 36) * Math.PI * 2;
      const major = i % 3 === 0;
      const r1 = major ? 204 : 214;
      const r2 = 224;
      ctx.strokeStyle = major ? accent : stroke;
      ctx.lineWidth = major ? 2.5 : 1.25;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
      ctx.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 124);
    grad.addColorStop(0, 'rgba(3, 5, 8, 0.7)');
    grad.addColorStop(0.55, 'rgba(3, 5, 8, 0.25)');
    grad.addColorStop(1, 'rgba(3, 5, 8, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function SystemEngine3D() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [exploded, setExploded] = useState(false);
  const [activeLayer, setActiveLayer] = useState<LayerKey>('service');

  const explodedRef = useRef(exploded);
  const activeLayerRef = useRef<LayerKey>(activeLayer);
  const resetCamFnRef = useRef<(() => void) | null>(null);
  const requestRenderFnRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    explodedRef.current = exploded;
    requestRenderFnRef.current?.();
  }, [exploded]);

  useEffect(() => {
    activeLayerRef.current = activeLayer;
    requestRenderFnRef.current?.();
  }, [activeLayer]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const isSoftwareGl = detectSoftwareWebGL();
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = Math.max(mount.clientWidth, 320);
    const height = Math.max(mount.clientHeight, 360);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.setAttribute(
      'aria-label',
      'Interactive 3D architectural model of request, service, and data layers',
    );
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    const defaultCamPos = new THREE.Vector3(4.35, 2.95, 5.15);
    camera.position.copy(defaultCamPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 4.2;
    controls.maxDistance = 9.2;
    controls.minPolarAngle = Math.PI * 0.18;
    controls.maxPolarAngle = Math.PI * 0.58;
    controls.target.set(0, 0.25, 0);
    controls.update();

    // Crisp obsidian-emerald studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0xdcfce7, 0x051308, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf0fdf4, 2.05);
    keyLight.position.set(5, 7, 4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x00ff7f, 1.55);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    // Obsidian, brushed titanium, and spring emerald materials
    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0xa7bca9,
      metalness: 0.84,
      roughness: 0.24,
    });
    const cobaltAccentMat = new THREE.MeshPhysicalMaterial({
      color: 0x00ff7f,
      metalness: 0.65,
      roughness: 0.18,
      clearcoat: 0.75,
      clearcoatRoughness: 0.12,
    });
    const coolSteelMat = new THREE.MeshStandardMaterial({
      color: 0x4b6b53,
      metalness: 0.86,
      roughness: 0.26,
    });
    const obsidianPlinthMat = new THREE.MeshStandardMaterial({
      color: 0x0b1f10,
      metalness: 0.28,
      roughness: 0.64,
    });
    const coreGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xbbffcf,
      metalness: 0.05,
      roughness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.78,
      transparent: true,
      opacity: isSoftwareGl ? 0.55 : 1,
      ior: 1.52,
      thickness: 1.1,
      clearcoat: 1.0,
    });

    const contactTex = createContactShadowTexture();
    const contactPlane = new THREE.Mesh(
      new THREE.CircleGeometry(2.6, 48),
      new THREE.MeshBasicMaterial({
        map: contactTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.9,
      }),
    );
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = -1.48;
    scene.add(contactPlane);

    const dialTex = createDialPlateTexture();
    dialTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const dialMat = new THREE.MeshBasicMaterial({
      map: dialTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const dialRing = new THREE.Mesh(new THREE.CircleGeometry(2.45, 64), dialMat);
    dialRing.rotation.x = -Math.PI / 2;
    dialRing.position.y = -1.45;
    scene.add(dialRing);

    const engineGroup = new THREE.Group();
    scene.add(engineGroup);

    // Layer 03: Data Vault
    const dataGroup = new THREE.Group();
    dataGroup.position.y = -0.85;
    engineGroup.add(dataGroup);

    const vaultShape = new THREE.Shape();
    const sides = 6;
    const radius = 1.25;
    for (let i = 0; i < sides; i += 1) {
      const a = (i / sides) * Math.PI * 2;
      const x = Math.cos(a) * radius;
      const y = Math.sin(a) * radius;
      if (i === 0) vaultShape.moveTo(x, y);
      else vaultShape.lineTo(x, y);
    }
    vaultShape.closePath();

    const vaultGeo = new THREE.ExtrudeGeometry(vaultShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.04,
      bevelThickness: 0.04,
    });
    vaultGeo.rotateX(-Math.PI / 2);
    const vaultBase = new THREE.Mesh(vaultGeo, obsidianPlinthMat);
    vaultBase.castShadow = !isSoftwareGl;
    vaultBase.receiveShadow = !isSoftwareGl;
    dataGroup.add(vaultBase);

    const vaultCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.96, 0.14, 24),
      titaniumMat,
    );
    vaultCollar.position.y = 0.28;
    vaultCollar.castShadow = !isSoftwareGl;
    dataGroup.add(vaultCollar);

    const pinGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.22, 12);
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const pin = new THREE.Mesh(pinGeo, coolSteelMat);
      pin.position.set(Math.cos(a) * 1.02, 0.2, Math.sin(a) * 1.02);
      dataGroup.add(pin);
    }

    // Layer 02: Service Core
    const serviceGroup = new THREE.Group();
    serviceGroup.position.y = 0.22;
    engineGroup.add(serviceGroup);

    const corePrism = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), coreGlassMat);
    corePrism.castShadow = !isSoftwareGl;
    serviceGroup.add(corePrism);

    const innerWireCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), cobaltAccentMat);
    serviceGroup.add(innerWireCore);

    const gimbalOuter = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.035, 16, 48), titaniumMat);
    gimbalOuter.rotation.x = Math.PI * 0.35;
    serviceGroup.add(gimbalOuter);

    const gimbalInner = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.025, 14, 42), coolSteelMat);
    gimbalInner.rotation.y = Math.PI * 0.4;
    serviceGroup.add(gimbalInner);

    // Layer 01: Ingress & Auth Ring
    const ingressGroup = new THREE.Group();
    ingressGroup.position.y = 1.18;
    engineGroup.add(ingressGroup);

    const ingressRing = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.055, 18, 48), cobaltAccentMat);
    ingressRing.rotation.x = Math.PI / 2;
    ingressGroup.add(ingressRing);

    const portGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.22, 16);
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const port = new THREE.Mesh(portGeo, titaniumMat);
      port.position.set(Math.cos(a) * 0.88, 0.05, Math.sin(a) * 0.88);
      ingressGroup.add(port);
    }

    // Instanced Transaction Packets
    const packetCount = 24;
    const packetGeo = new THREE.BoxGeometry(0.068, 0.068, 0.068);
    const packetMat = new THREE.MeshStandardMaterial({
      color: 0x4fff4b,
      metalness: 0.45,
      roughness: 0.25,
    });
    const packetInstances = new THREE.InstancedMesh(packetGeo, packetMat, packetCount);
    packetInstances.frustumCulled = false;
    engineGroup.add(packetInstances);

    const hitProxies: THREE.Mesh[] = [];
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const proxyConfigs: Array<{ key: LayerKey; group: THREE.Group; radius: number; h: number }> = [
      { key: 'ingress', group: ingressGroup, radius: 1.05, h: 0.35 },
      { key: 'service', group: serviceGroup, radius: 1.05, h: 0.9 },
      { key: 'data', group: dataGroup, radius: 1.32, h: 0.5 },
    ];
    proxyConfigs.forEach(({ key, group, radius: r, h }) => {
      const proxy = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 16), hitMat);
      proxy.layers.set(1);
      proxy.userData.layerKey = key;
      group.add(proxy);
      hitProxies.push(proxy);
    });

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointerNdc = new THREE.Vector2();
    let lastRaycastTime = 0;

    const onPointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitProxies, false);
      if (hits.length > 0) {
        const key = hits[0].object.userData.layerKey as LayerKey | undefined;
        if (key) {
          setActiveLayer(key);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastRaycastTime < 65) return;
      lastRaycastTime = now;
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitProxies, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove, { passive: true });

    let currentExplode = 0;
    let isVisible = true;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsedTotal = 0;

    const updatePacketInstances = (t: number, explodeVal: number) => {
      for (let i = 0; i < packetCount; i += 1) {
        const frac = i / packetCount;
        const angle = frac * Math.PI * 2 + t * 0.45;
        const spiralRadius = 1.15 + Math.sin(t * 1.1 + i) * 0.14 + explodeVal * 0.22;
        const yRange = 2.0 + explodeVal * 1.1;
        const yPos = ((frac + t * 0.08) % 1) * yRange - yRange * 0.45;
        _pos.set(Math.cos(angle) * spiralRadius, yPos, Math.sin(angle) * spiralRadius);
        _euler.set(t + i, t * 0.7, i * 0.3);
        _quat.setFromEuler(_euler);
        const s = 0.75 + 0.35 * Math.sin(t * 2 + i);
        _scale.set(s, s, s);
        _mat4.compose(_pos, _quat, _scale);
        packetInstances.setMatrixAt(i, _mat4);
      }
      packetInstances.instanceMatrix.needsUpdate = true;
      packetInstances.computeBoundingSphere();
    };

    const renderStep = (delta: number) => {
      elapsedTotal += delta;

      const targetExplode = explodedRef.current ? 1 : 0;
      currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 6.5, delta);

      const layerBoost =
        activeLayerRef.current === 'ingress'
          ? 0.18
          : activeLayerRef.current === 'data'
            ? -0.14
            : 0;

      ingressGroup.position.y =
        1.12 + currentExplode * 0.68 + (activeLayerRef.current === 'ingress' ? 0.12 : 0);
      serviceGroup.position.y = 0.18 + layerBoost * 0.15;
      dataGroup.position.y =
        -0.82 - currentExplode * 0.52 - (activeLayerRef.current === 'data' ? 0.1 : 0);

      if (!prefersReducedMotion) {
        engineGroup.rotation.y += delta * 0.22;
        gimbalOuter.rotation.z += delta * 0.36;
        gimbalInner.rotation.x += delta * 0.45;
        innerWireCore.rotation.y -= delta * 0.55;
      }

      updatePacketInstances(elapsedTotal, currentExplode);
      controls.update();
      renderer.render(scene, camera);
    };

    let renderBusy = false;
    let renderDirty = false;
    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (!sync) {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        renderDirty = false;
        const now = performance.now();
        const delta = Math.min((now - lastTime) / 1000, 0.08);
        lastTime = now;
        renderStep(delta);
        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    requestRenderFnRef.current = requestRender;
    resetCamFnRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.set(0, 0.25, 0);
      controls.update();
      setExploded(false);
      setActiveLayer('service');
      requestRender();
    };

    function tick() {
      if (!isVisible) return;
      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
      renderStep(delta);

      if (prefersReducedMotion) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    controls.addEventListener('change', () => {
      if (prefersReducedMotion) requestRender();
    });

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const nextVisible = Boolean(entry?.isIntersecting);
        if (nextVisible && !isVisible) {
          isVisible = true;
          lastTime = performance.now();
          tick();
        } else {
          isVisible = nextVisible;
        }
      },
      { threshold: 0.05 },
    );
    io.observe(mount);

    const handleResize = () => {
      if (!mount) return;
      const w = Math.max(mount.clientWidth, 220);
      const h = Math.max(mount.clientHeight, 280);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', handleResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();

    return () => {
      isVisible = false;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      io.disconnect();
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      controls.dispose();
      envTexture.dispose();
      contactTex.dispose();
      dialTex.dispose();
      vaultGeo.dispose();
      pinGeo.dispose();
      portGeo.dispose();
      packetGeo.dispose();
      hitMat.dispose();
      titaniumMat.dispose();
      cobaltAccentMat.dispose();
      coolSteelMat.dispose();
      obsidianPlinthMat.dispose();
      coreGlassMat.dispose();
      packetMat.dispose();
      dialMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  const selectedLayerInfo = LAYERS[activeLayer];

  return (
    <div
      data-hero-stage
      data-testid="system-engine-stage"
      data-exploded={exploded ? 'true' : 'false'}
      data-active-layer={activeLayer}
      className="relative flex flex-col lg:grid lg:grid-cols-12 w-full bg-[var(--bg-void)] overflow-hidden"
    >
      {/* Interactive 3D Viewport */}
      <div className="lg:col-span-7 flex flex-col border-b lg:border-b-0 lg:border-r border-[var(--border-hairline)]">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/65">
          <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
            System Architecture · <span className="text-[var(--accent-primary)]">{selectedLayerInfo.index}</span>{' '}
            {selectedLayerInfo.name}
          </span>
          <span className="font-mono-tech text-[11px] text-[var(--text-muted)] whitespace-nowrap">
            Drag to orbit · Click layer
          </span>
        </div>

        <div className="relative flex-1 w-full min-h-[340px] sm:min-h-[380px]">
          <div
            ref={mountRef}
            className="w-full h-full min-h-[340px] sm:min-h-[380px]"
            aria-label="3D layered request architecture viewport"
          />
        </div>
      </div>

      {/* Right Control Panel */}
      <div className="lg:col-span-5 bg-[var(--bg-surface)]/50 p-5 sm:p-6 flex flex-col justify-between gap-5">
        <div>
          <span className="font-mono-tech text-[11px] uppercase tracking-widest text-[var(--accent-primary)]">
            Interactive Request Pipeline
          </span>
          <h2 className="mt-2 font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
            How requests move through my services
          </h2>
          <p className="mt-2 text-sm text-[var(--text-muted)] leading-relaxed">
            Inspect each layer of a typical Spring Boot service — from auth validation down to transactional persistence.
          </p>
        </div>

        <div className="flex flex-col gap-2" role="group" aria-label="Select architecture layer">
          {(Object.keys(LAYERS) as LayerKey[]).map((key) => {
            const layer = LAYERS[key];
            const isActive = activeLayer === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveLayer(key)}
                className={`w-full text-left px-4 py-3 rounded-xl border transition-all ${
                  isActive
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--text-primary)] shadow-[0_0_18px_-8px_rgba(0,255,127,0.45)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-void)]/75 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-semibold">
                    <span className="font-mono-tech text-xs text-[var(--accent-primary)] mr-2">
                      {layer.index}
                    </span>
                    {layer.name}
                  </span>
                </div>
                {isActive && (
                  <p className="mt-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                    {layer.detail}
                  </p>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[var(--border-hairline)]">
          <button
            type="button"
            onClick={() => setExploded((prev) => !prev)}
            aria-pressed={exploded}
            className={`px-4 py-2 rounded-lg font-mono-tech text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              exploded
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-ink)] font-semibold'
                : 'border-[var(--border-strong)] bg-[var(--bg-void)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
            }`}
          >
            {exploded ? 'Assemble layers' : 'Explode layers'}
          </button>
          <button
            type="button"
            onClick={() => resetCamFnRef.current?.()}
            className="px-4 py-2 rounded-lg font-mono-tech text-xs border border-[var(--border-hairline)] bg-[var(--bg-void)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors whitespace-nowrap shrink-0"
          >
            Reset view
          </button>
        </div>
      </div>
    </div>
  );
}
