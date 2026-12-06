import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Eye, EyeOff } from 'lucide-react';
import { IMG_BRIDAL } from '../../data/seedSalonData';
import { SafeImage } from '../shared/SafeImage';

type AuraMode = 'orbit' | 'flow' | 'constellation';

interface AuraCosmos3DCanvasProps {
  scrollProgress: number;
  themeMode?: 'light' | 'dark';
}

const _targetVec = new THREE.Vector3();
const _dummyObj = new THREE.Object3D();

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

export const AuraCosmos3DCanvas: React.FC<AuraCosmos3DCanvasProps> = ({
  scrollProgress,
  themeMode = 'dark',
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
    liquidGlassMat: THREE.MeshPhysicalMaterial;
  } | null>(null);

  const [mode, setMode] = useState<AuraMode>('orbit');
  const modeRef = useRef<AuraMode>('orbit');
  const [dockVisible, setDockVisible] = useState(true);
  const [webglFallback, setWebglFallback] = useState(false);

  const handleMode = (m: AuraMode) => {
    setMode(m);
    modeRef.current = m;
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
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
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const initialLight = themeRef.current === 'light';
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(initialLight ? '#F5EFF9' : '#120716');
    scene.fog = new THREE.FogExp2(initialLight ? '#F5EFF9' : '#120716', initialLight ? 0.035 : 0.055);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 80);
    camera.position.set(1.2, 0.6, 6.4);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.05;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.minPolarAngle = Math.PI * 0.25;
    controls.maxPolarAngle = Math.PI * 0.72;

    // Studio Environment Reflection
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // 3-Point Editorial Lighting (Rose Gold Key, Lavender Hemi, Burgundy Rim)
    const hemi = new THREE.HemisphereLight(
      initialLight ? '#FFFFFF' : '#DDD6FE',
      initialLight ? '#F3D8EC' : '#3B0F2D',
      initialLight ? 1.15 : 0.9,
    );
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFC6E0', initialLight ? 2.2 : 2.1);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(initialLight ? '#D946EF' : '#A855F7', initialLight ? 0.9 : 1.4);
    rimLight.position.set(-5, -2, -4);
    scene.add(rimLight);

    const warmFill = new THREE.PointLight('#F472B6', 2.4, 14, 2);
    warmFill.position.set(2.5, 1.5, 2.5);
    scene.add(warmFill);

    // Custom Iridescent Liquid Ribbon Shader Extension on PBR MeshPhysicalMaterial
    const timeUniform = { value: 0 };
    const liquidGlassMat = new THREE.MeshPhysicalMaterial({
      color: initialLight ? '#A21CAF' : '#5B1A4A',
      metalness: 0.25,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      iridescence: 1.0,
      iridescenceIOR: 1.42,
      iridescenceThicknessRange: [180, 520],
      sheen: 0.5,
      sheenColor: new THREE.Color('#F9A8D4'),
    });

    liquidGlassMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = timeUniform;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <common>',
        `#include <common>
         uniform float uTime;`,
      );
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         float ripple = sin(transformed.x * 2.2 + uTime * 1.4) * cos(transformed.y * 2.2 + uTime * 1.1) * 0.07;
         transformed += normal * ripple;`,
      );
    };

    const roseChromeMat = new THREE.MeshPhysicalMaterial({
      color: '#E7A6C1',
      metalness: 0.94,
      roughness: 0.16,
      anisotropy: 0.75,
    });

    const pearlMat = new THREE.MeshPhysicalMaterial({
      color: '#FAF5FF',
      metalness: 0.15,
      roughness: 0.22,
      clearcoat: 1.0,
      iridescence: 0.8,
    });

    // Central Composite Beauty Sculpture Group
    const sculptureGroup = new THREE.Group();
    sculptureGroup.position.set(1.15, 0.1, 0);

    const ribbonGeo = new THREE.TorusKnotGeometry(1.15, 0.28, 128, 24, 2, 3);
    const ribbonMesh = new THREE.Mesh(ribbonGeo, liquidGlassMat);
    sculptureGroup.add(ribbonMesh);

    const outerHalo = new THREE.Mesh(
      new THREE.TorusGeometry(1.92, 0.025, 16, 80),
      roseChromeMat,
    );
    outerHalo.rotation.x = Math.PI * 0.36;
    outerHalo.rotation.y = Math.PI * 0.14;
    sculptureGroup.add(outerHalo);

    const innerHalo = new THREE.Mesh(
      new THREE.TorusGeometry(1.62, 0.018, 14, 72),
      pearlMat,
    );
    innerHalo.rotation.x = -Math.PI * 0.28;
    innerHalo.rotation.z = Math.PI * 0.22;
    sculptureGroup.add(innerHalo);

    // Composite Orbiting Luxury Perfume Flacon (4-part group)
    const flacon = new THREE.Group();
    flacon.position.set(-2.3, 0.55, 0.8);
    const flaconBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.34, 0.58, 8),
      liquidGlassMat,
    );
    const flaconCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.13, 0.12, 20),
      roseChromeMat,
    );
    flaconCollar.position.y = 0.35;
    const flaconCap = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.16, 0),
      pearlMat,
    );
    flaconCap.position.y = 0.54;
    flacon.add(flaconBody, flaconCollar, flaconCap);
    sculptureGroup.add(flacon);

    // Composite Floating Mirror Compact (3-part group)
    const compact = new THREE.Group();
    compact.position.set(2.1, -0.75, 0.9);
    const compactBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.07, 28),
      roseChromeMat,
    );
    const compactMirror = new THREE.Mesh(
      new THREE.CylinderGeometry(0.27, 0.27, 0.02, 28),
      pearlMat,
    );
    compactMirror.position.y = 0.04;
    const compactLid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.04, 28),
      liquidGlassMat,
    );
    compactLid.position.set(0, 0.28, -0.26);
    compactLid.rotation.x = -Math.PI * 0.35;
    compact.add(compactBase, compactMirror, compactLid);
    sculptureGroup.add(compact);

    scene.add(sculptureGroup);

    sceneSyncRef.current = {
      scene,
      hemi,
      keyLight,
      rimLight,
      liquidGlassMat,
    };

    // Pearl & Lavender Particle Constellation (InstancedMesh)
    const pearlCount = 120;
    const pearlGeo = new THREE.SphereGeometry(0.032, 10, 10);
    const pearlInstMat = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: 0.25,
      metalness: 0.35,
    });
    const pearlInst = new THREE.InstancedMesh(pearlGeo, pearlInstMat, pearlCount);
    pearlInst.frustumCulled = false;

    const palette = [
      new THREE.Color('#FAF5FF'),
      new THREE.Color('#DDD6FE'),
      new THREE.Color('#F472B6'),
    ];
    const seeds = Array.from({ length: pearlCount }, (_, i) => {
      pearlInst.setColorAt(i, palette[i % palette.length]);
      const angle = (i / pearlCount) * Math.PI * 2 * 3;
      const radius = 2.2 + ((i * 19) % 32) / 10;
      return {
        angle,
        radius,
        y: (((i * 41) % 60) - 30) / 10,
        scale: 0.55 + ((i * 13) % 10) / 12,
      };
    });
    if (pearlInst.instanceColor) pearlInst.instanceColor.needsUpdate = true;
    scene.add(pearlInst);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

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
      const activeMode = modeRef.current;

      if (!prefersReduced) {
        timeUniform.value = activeMode === 'flow' ? elapsed * 1.8 : elapsed;
        ribbonMesh.rotation.y += delta * (activeMode === 'flow' ? 0.45 : 0.2);
        ribbonMesh.rotation.x = Math.sin(elapsed * 0.4) * 0.18;
        outerHalo.rotation.z += delta * 0.25;
        innerHalo.rotation.y -= delta * 0.3;

        flacon.position.y = 0.55 + Math.sin(elapsed * 1.3) * 0.14;
        flacon.rotation.y += delta * 0.45;
        compact.position.y = -0.75 + Math.cos(elapsed * 1.1) * 0.12;
        compact.rotation.y -= delta * 0.35;

        const spread = activeMode === 'constellation' ? 1.35 : 1.0;
        for (let i = 0; i < pearlCount; i++) {
          const s = seeds[i];
          const a = s.angle + elapsed * (activeMode === 'constellation' ? 0.18 : 0.08);
          _dummyObj.position.set(
            Math.cos(a) * s.radius * spread + 0.6,
            s.y + Math.sin(elapsed * 0.8 + i) * 0.18,
            Math.sin(a) * s.radius * spread - 0.5,
          );
          _dummyObj.scale.setScalar(s.scale);
          _dummyObj.updateMatrix();
          pearlInst.setMatrixAt(i, _dummyObj.matrix);
        }
        pearlInst.instanceMatrix.needsUpdate = true;
      }

      // Smooth cursor & scroll camera choreography
      const scrollVal = prefersReduced ? 0 : scrollRef.current;
      _targetVec.set(
        1.1 + pointer.x * 0.55 - scrollVal * 1.2,
        0.35 - pointer.y * 0.35 - scrollVal * 0.4,
        6.2 - scrollVal * 1.8,
      );
      const dampRate = isSoftwareGl ? 7 : 3.2;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetVec.x, dampRate, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetVec.y, dampRate, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetVec.z, dampRate, delta);

      sculptureGroup.rotation.y = THREE.MathUtils.damp(
        sculptureGroup.rotation.y,
        pointer.x * 0.28 + scrollVal * 1.1,
        dampRate,
        delta,
      );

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
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    const refs = sceneSyncRef.current;
    if (!refs) return;
    const isLight = themeMode === 'light';
    const bgHex = isLight ? '#F5EFF9' : '#120716';
    refs.scene.background = new THREE.Color(bgHex);
    refs.scene.fog = new THREE.FogExp2(bgHex, isLight ? 0.035 : 0.055);
    refs.hemi.color.set(isLight ? '#FFFFFF' : '#DDD6FE');
    refs.hemi.groundColor.set(isLight ? '#F3D8EC' : '#3B0F2D');
    refs.hemi.intensity = isLight ? 1.15 : 0.9;
    refs.rimLight.color.set(isLight ? '#D946EF' : '#A855F7');
    refs.rimLight.intensity = isLight ? 0.9 : 1.4;
    refs.liquidGlassMat.color.set(isLight ? '#A21CAF' : '#5B1A4A');
  }, [themeMode]);

  const isLight = themeMode === 'light';

  if (webglFallback) {
    return (
      <div className={`relative w-full h-full overflow-hidden ${isLight ? 'bg-[#F5EFF9]' : 'bg-[#120716]'}`}>
        <SafeImage
          src={IMG_BRIDAL}
          alt="Aura Beauty House Editorial Visual"
          className={`w-full h-full object-cover ${isLight ? 'opacity-35' : 'opacity-50'}`}
          fallbackTone="plum"
          loading="eager"
        />
        <div
          className={`absolute inset-0 bg-gradient-to-t ${
            isLight ? 'from-[#FBF8FD] via-[#F3EAF8]/60' : 'from-[#0F0812] via-[#1C0B22]/60'
          } to-transparent`}
        />
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Collapsible Bottom 3D Universe Dock */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5">
        <button
          type="button"
          onClick={() => setDockVisible((v) => !v)}
          className={`px-3 py-1 rounded-md text-[11px] font-medium border shadow-sm hover:border-[#F472B6] flex items-center gap-1.5 whitespace-nowrap ${
            isLight
              ? 'bg-white/95 text-[#2B1233] border-[#D8B4FE]/60'
              : 'bg-[#1D0B24] text-[#F5E8FA] border-white/15'
          }`}
        >
          {dockVisible ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
          <span>{dockVisible ? 'Hide 3D Controls' : 'Show 3D Controls'}</span>
        </button>

        {dockVisible && (
          <div
            className={`flex items-center gap-1.5 p-1.5 rounded-xl border shadow-xl ${
              isLight ? 'bg-white/95 border-[#D8B4FE]/60' : 'bg-[#18091E] border-white/15'
            }`}
          >
            {(
              [
                { id: 'orbit', label: 'Sculpture Orbit' },
                { id: 'flow', label: 'Iridescent Flow' },
                { id: 'constellation', label: 'Pearl Constellation' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleMode(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  mode === item.id
                    ? 'bg-[#EC4899] text-white'
                    : isLight
                    ? 'text-[#4B2358] hover:bg-[#F3EAF8]'
                    : 'text-[#E9D5FF]/80 hover:bg-white/10'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
