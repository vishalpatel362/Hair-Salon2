import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { Eye, EyeOff } from 'lucide-react';
import { IMG_INTERIOR } from '../../data/seedSalonData';
import { SafeImage } from '../shared/SafeImage';

type CameraPresetKey = 'atelier' | 'mirror' | 'vanity';

interface LuxeSalon3DCanvasProps {
  scrollProgress: number; // 0..1
  themeMode?: 'light' | 'dark';
}

const CAMERA_PRESETS: Record<
  CameraPresetKey,
  { pos: [number, number, number]; target: [number, number, number]; label: string }
> = {
  atelier: { pos: [0, 2.35, 7.2], target: [0, 1.45, -1.2], label: 'Atelier Wide' },
  mirror: { pos: [2.65, 1.9, 3.6], target: [0, 1.65, -2.1], label: 'Styling Suite' },
  vanity: { pos: [-1.85, 1.45, 2.1], target: [0, 1.05, -1.7], label: 'Vanity Detail' },
};

const _vPos = new THREE.Vector3();
const _vTarget = new THREE.Vector3();
const _dummy = new THREE.Object3D();

function detectSoftwareGl(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createTravertineTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#EAE2D6';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 65; i++) {
    const y = (i * 8) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(210, 196, 178, 0.25)' : 'rgba(255, 252, 247, 0.22)';
    ctx.fillRect(0, y, 512, 2 + (i % 4));
  }
  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = 'rgba(176, 158, 134, 0.12)';
    const x = (i * 73) % 512;
    const y = (i * 137) % 512;
    ctx.fillRect(x, y, 18 + (i % 24), 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export const LuxeSalon3DCanvas: React.FC<LuxeSalon3DCanvasProps> = ({
  scrollProgress,
  themeMode = 'light',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef(scrollProgress);
  scrollRef.current = scrollProgress;
  const themeRef = useRef(themeMode);
  themeRef.current = themeMode;

  const sceneSyncRef = useRef<{
    scene: THREE.Scene;
    hemi: THREE.HemisphereLight;
    keyLight: THREE.DirectionalLight;
    rimLight: THREE.DirectionalLight;
    wallPlasterMat: THREE.MeshStandardMaterial;
    haloGlowMat: THREE.MeshBasicMaterial;
    globeMat: THREE.MeshPhysicalMaterial;
  } | null>(null);

  const [preset, setPreset] = useState<CameraPresetKey>('atelier');
  const presetRef = useRef<CameraPresetKey>('atelier');
  const userInteractingRef = useRef(false);
  const [dockVisible, setDockVisible] = useState(true);
  const [webglFallback, setWebglFallback] = useState(false);

  const selectPreset = (key: CameraPresetKey) => {
    setPreset(key);
    presetRef.current = key;
    userInteractingRef.current = false;
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    const isSoftwareGl = detectSoftwareGl();

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFallback(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const initialDark = themeRef.current === 'dark';
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(initialDark ? '#14110F' : '#F3EFEA');
    scene.fog = new THREE.Fog(initialDark ? '#14110F' : '#F3EFEA', 10, 26);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(...CAMERA_PRESETS.atelier.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.05;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.minPolarAngle = Math.PI * 0.28;
    controls.maxPolarAngle = Math.PI * 0.54;
    controls.minAzimuthAngle = -Math.PI * 0.32;
    controls.maxAzimuthAngle = Math.PI * 0.32;
    controls.target.set(...CAMERA_PRESETS.atelier.target);

    controls.addEventListener('start', () => {
      userInteractingRef.current = true;
    });

    // Studio Environment Reflection
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // Lighting Rig (<= 3 shadow casters, warm key + cool hemi)
    const hemi = new THREE.HemisphereLight(
      initialDark ? '#F5DFC0' : '#FFFDF9',
      initialDark ? '#2B221D' : '#D6CEC2',
      initialDark ? 0.45 : 0.85,
    );
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(
      initialDark ? '#FFD89E' : '#FFF3DC',
      initialDark ? 1.25 : 1.9,
    );
    keyLight.position.set(5, 8, 6);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -8;
      keyLight.shadow.camera.right = 8;
      keyLight.shadow.camera.top = 8;
      keyLight.shadow.camera.bottom = -8;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#EADBC4', initialDark ? 0.95 : 0.75);
    rimLight.position.set(-5, 4, -5);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight('#FFF7E8', 3.2, 6, 1.5);
      softbox.position.set(0, 4.1, 1.5);
      softbox.lookAt(0, 1.1, -2.1);
      scene.add(softbox);
    }

    // Materials Library (PBR)
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const travertineTex = createTravertineTexture(maxAniso);

    const travertineMat = new THREE.MeshStandardMaterial({
      map: travertineTex,
      roughness: 0.62,
      metalness: 0.04,
    });
    const wallPlasterMat = new THREE.MeshStandardMaterial({
      color: initialDark ? '#241F1B' : '#F5F0E9',
      roughness: 0.85,
      metalness: 0.02,
    });
    const champagneBrassMat = new THREE.MeshPhysicalMaterial({
      color: '#C9A86A',
      metalness: 0.94,
      roughness: 0.16,
      anisotropy: 0.8,
      anisotropyRotation: Math.PI / 4,
    });
    const boucleMat = new THREE.MeshPhysicalMaterial({
      color: '#ECE5DC',
      roughness: 0.9,
      metalness: 0.0,
      sheen: 0.7,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color('#FFFDF8'),
    });
    const mirrorSurfaceMat = new THREE.MeshPhysicalMaterial({
      color: '#E9E6E1',
      metalness: 0.98,
      roughness: 0.04,
      clearcoat: 1.0,
    });
    const amberGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#A76A32',
      roughness: 0.08,
      metalness: 0.05,
      transmission: isSoftwareGl ? 0 : 0.72,
      transparent: true,
      opacity: isSoftwareGl ? 0.75 : 1,
      ior: 1.54,
      thickness: 0.4,
      clearcoat: 1.0,
    });
    const haloGlowMat = new THREE.MeshBasicMaterial({
      color: initialDark ? '#F5CB7C' : '#FFE8B8',
    });

    // Architectural Floor & Back Wall
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 18), travertineMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(18, 6, 0.3), wallPlasterMat);
    backWall.position.set(0, 3, -3.2);
    backWall.receiveShadow = true;
    scene.add(backWall);

    // Build 3 Composite Styling Stations (Arch Mirror + Floating Console + Boucle Chair + Vanity Bottles)
    const stationOffsets = [-3.1, 0, 3.1];
    const stationGroups: THREE.Group[] = [];

    stationOffsets.forEach((xPos, idx) => {
      const station = new THREE.Group();
      station.position.set(xPos, 0, -2.2);

      // 1. Arch Mirror Frame (extruded/capsule silhouette)
      const archShape = new THREE.Shape();
      const w = 0.72;
      const h = 1.65;
      archShape.moveTo(-w, 0);
      archShape.lineTo(w, 0);
      archShape.lineTo(w, h);
      archShape.absarc(0, h, w, 0, Math.PI, false);
      archShape.lineTo(-w, 0);

      const frameGeo = new THREE.ExtrudeGeometry(archShape, {
        depth: 0.06,
        bevelEnabled: true,
        bevelThickness: 0.018,
        bevelSize: 0.018,
        bevelSegments: 2,
      });
      const frameMesh = new THREE.Mesh(frameGeo, champagneBrassMat);
      frameMesh.position.set(0, 0.92, -0.78);
      frameMesh.castShadow = !isSoftwareGl;
      station.add(frameMesh);

      // Mirror inner glass plane
      const mirrorInnerGeo = new THREE.ShapeGeometry(archShape);
      const mirrorInner = new THREE.Mesh(mirrorInnerGeo, mirrorSurfaceMat);
      mirrorInner.scale.set(0.92, 0.94, 1);
      mirrorInner.position.set(0, 0.96, -0.71);
      station.add(mirrorInner);

      // Halo backlight strip
      const haloGeo = new THREE.ShapeGeometry(archShape);
      const haloMesh = new THREE.Mesh(haloGeo, haloGlowMat);
      haloMesh.scale.set(1.04, 1.03, 1);
      haloMesh.position.set(0, 0.9, -0.81);
      station.add(haloMesh);

      // 2. Floating Travertine Console Shelf
      const consoleTop = new THREE.Mesh(
        new THREE.BoxGeometry(1.55, 0.11, 0.56),
        travertineMat,
      );
      consoleTop.position.set(0, 0.84, -0.45);
      consoleTop.castShadow = !isSoftwareGl;
      consoleTop.receiveShadow = true;
      station.add(consoleTop);

      const consoleTrim = new THREE.Mesh(
        new THREE.BoxGeometry(1.58, 0.025, 0.58),
        champagneBrassMat,
      );
      consoleTrim.position.set(0, 0.78, -0.45);
      station.add(consoleTrim);

      // 3. Apothecary Amber Bottles (LatheGeometry composite)
      const bottlePoints = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.055, 0),
        new THREE.Vector2(0.055, 0.14),
        new THREE.Vector2(0.024, 0.18),
        new THREE.Vector2(0.024, 0.21),
      ];
      const bottleGeo = new THREE.LatheGeometry(bottlePoints, 20);
      const bottle1 = new THREE.Mesh(bottleGeo, amberGlassMat);
      bottle1.position.set(-0.42, 0.9, -0.42);
      station.add(bottle1);

      const cap1 = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.035, 16), champagneBrassMat);
      cap1.position.set(-0.42, 1.12, -0.42);
      station.add(cap1);

      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.07, 20), boucleMat);
      jar.position.set(0.38, 0.93, -0.44);
      station.add(jar);

      const jarLid = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.018, 20), champagneBrassMat);
      jarLid.position.set(0.38, 0.975, -0.44);
      station.add(jarLid);

      // 4. Composite Sculptural Boucle Styling Chair (grounded at y=0)
      const chair = new THREE.Group();
      chair.position.set(0, 0, 0.65);
      chair.rotation.y = idx === 0 ? 0.2 : idx === 2 ? -0.2 : 0;

      const basePlate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.34, 0.03, 28),
        champagneBrassMat,
      );
      basePlate.position.y = 0.015;
      basePlate.receiveShadow = true;
      chair.add(basePlate);

      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.055, 0.42, 20),
        champagneBrassMat,
      );
      stem.position.y = 0.23;
      chair.add(stem);

      const seat = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.31, 0.14, 28),
        boucleMat,
      );
      seat.position.y = 0.5;
      seat.castShadow = !isSoftwareGl;
      chair.add(seat);

      const backrest = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.35, 0.42, 28, 1, true, Math.PI * 0.62, Math.PI * 0.76),
        boucleMat,
      );
      backrest.position.y = 0.74;
      backrest.material = boucleMat.clone();
      backrest.material.side = THREE.DoubleSide;
      chair.add(backrest);

      const backRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.35, 0.035, 12, 28, Math.PI * 0.78),
        boucleMat,
      );
      backRim.rotation.x = Math.PI / 2;
      backRim.rotation.z = Math.PI * 0.11;
      backRim.position.y = 0.95;
      chair.add(backRim);

      station.add(chair);
      scene.add(station);
      stationGroups.push(station);
    });

    // Overhead Architectural Chandelier Bar
    const chandelier = new THREE.Group();
    chandelier.position.set(0, 3.65, -0.4);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 4.8, 16), champagneBrassMat);
    bar.rotation.z = Math.PI / 2;
    chandelier.add(bar);

    const globeMat = new THREE.MeshPhysicalMaterial({
      color: '#FFFDF7',
      roughness: 0.18,
      emissive: '#FFE8BA',
      emissiveIntensity: initialDark ? 0.75 : 0.35,
    });
    for (let i = -2; i <= 2; i++) {
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 18), globeMat);
      globe.position.set(i * 1.05, -0.09, 0);
      chandelier.add(globe);
    }
    scene.add(chandelier);

    sceneSyncRef.current = {
      scene,
      hemi,
      keyLight,
      rimLight,
      wallPlasterMat,
      haloGlowMat,
      globeMat,
    };

    // Subtle Gold Dust Motes via InstancedMesh
    const moteCount = 48;
    const moteGeo = new THREE.SphereGeometry(0.018, 8, 8);
    const moteMat = new THREE.MeshBasicMaterial({ color: '#D4B47C', transparent: true, opacity: 0.65 });
    const motes = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
    motes.frustumCulled = false;
    const moteSeeds = Array.from({ length: moteCount }, (_, i) => ({
      x: ((i * 37) % 100) / 10 - 5,
      y: 0.6 + ((i * 53) % 100) / 35,
      z: -2.2 + ((i * 29) % 100) / 18,
      speed: 0.3 + (i % 5) * 0.12,
    }));
    scene.add(motes);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer parallax state
    const pointer = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop with software-WebGL afterDraw pacing
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (sync && state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      // Animate motes gently unless reduced motion
      if (!prefersReduced) {
        for (let i = 0; i < moteCount; i++) {
          const s = moteSeeds[i];
          _dummy.position.set(
            s.x + Math.sin(elapsed * s.speed + i) * 0.15,
            s.y + Math.cos(elapsed * s.speed * 0.8 + i) * 0.12,
            s.z,
          );
          _dummy.scale.setScalar(0.75 + Math.sin(elapsed + i) * 0.25);
          _dummy.updateMatrix();
          motes.setMatrixAt(i, _dummy.matrix);
        }
        motes.instanceMatrix.needsUpdate = true;
      }

      // Smooth scroll + preset camera choreography when user is not actively orbiting
      if (!userInteractingRef.current) {
        const activePreset = CAMERA_PRESETS[presetRef.current];
        const scrollOffset = prefersReduced ? 0 : scrollRef.current;

        _vPos.set(
          activePreset.pos[0] + pointer.x * 0.35 - scrollOffset * 1.4,
          activePreset.pos[1] - pointer.y * 0.18 - scrollOffset * 0.35,
          activePreset.pos[2] - scrollOffset * 2.1,
        );
        _vTarget.set(
          activePreset.target[0] + pointer.x * 0.12,
          activePreset.target[1] - pointer.y * 0.08,
          activePreset.target[2],
        );

        const dampFactor = isSoftwareGl ? 8 : 3.5;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _vPos.x, dampFactor, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _vPos.y, dampFactor, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _vPos.z, dampFactor, delta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _vTarget.x, dampFactor, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _vTarget.y, dampFactor, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _vTarget.z, dampFactor, delta);
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      sceneSyncRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      travertineTex.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    const refs = sceneSyncRef.current;
    if (!refs) return;
    const isDark = themeMode === 'dark';
    const bgHex = isDark ? '#14110F' : '#F3EFEA';
    refs.scene.background = new THREE.Color(bgHex);
    refs.scene.fog = new THREE.Fog(bgHex, 10, 26);
    refs.hemi.color.set(isDark ? '#F5DFC0' : '#FFFDF9');
    refs.hemi.groundColor.set(isDark ? '#2B221D' : '#D6CEC2');
    refs.hemi.intensity = isDark ? 0.45 : 0.85;
    refs.keyLight.color.set(isDark ? '#FFD89E' : '#FFF3DC');
    refs.keyLight.intensity = isDark ? 1.25 : 1.9;
    refs.rimLight.intensity = isDark ? 0.95 : 0.75;
    refs.wallPlasterMat.color.set(isDark ? '#241F1B' : '#F5F0E9');
    refs.haloGlowMat.color.set(isDark ? '#F5CB7C' : '#FFE8B8');
    refs.globeMat.emissiveIntensity = isDark ? 0.75 : 0.35;
  }, [themeMode]);

  const isDark = themeMode === 'dark';

  if (webglFallback) {
    return (
      <div className={`relative w-full h-full overflow-hidden ${isDark ? 'bg-[#14110F]' : 'bg-[#F3EFEA]'}`}>
        <SafeImage
          src={IMG_INTERIOR}
          alt="Luxe Studio Architectural Salon Interior"
          className="w-full h-full object-cover"
          fallbackTone="ivory"
          loading="eager"
        />
        <div
          className={`absolute inset-0 bg-gradient-to-t ${
            isDark ? 'from-[#12100E] via-[#12100E]/55' : 'from-[#FAF8F5] via-[#FAF8F5]/30'
          } to-transparent`}
        />
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Collapsible Bottom 3D Camera Dock */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5">
        <button
          type="button"
          onClick={() => setDockVisible((v) => !v)}
          className={`px-3 py-1 rounded-md text-[11px] font-medium border shadow-sm flex items-center gap-1.5 whitespace-nowrap ${
            isDark
              ? 'bg-[#1C1815]/95 text-[#F5EFE6] border-white/15 hover:border-[#D4B47C]'
              : 'bg-white/90 text-stone-700 border-stone-200 hover:bg-white'
          }`}
        >
          {dockVisible ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
          <span>{dockVisible ? 'Hide 3D Controls' : 'Show 3D Controls'}</span>
        </button>

        {dockVisible && (
          <div
            className={`flex items-center gap-1.5 p-1.5 rounded-xl border shadow-lg ${
              isDark ? 'bg-[#1C1815]/95 border-white/15' : 'bg-white/95 border-stone-200'
            }`}
          >
            {(Object.keys(CAMERA_PRESETS) as CameraPresetKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => selectPreset(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  preset === key
                    ? isDark
                      ? 'bg-[#C9A86A] text-[#14110F]'
                      : 'bg-stone-900 text-white'
                    : isDark
                    ? 'text-stone-300 hover:bg-white/10'
                    : 'text-stone-700 hover:bg-stone-100'
                }`}
              >
                {CAMERA_PRESETS[key].label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
