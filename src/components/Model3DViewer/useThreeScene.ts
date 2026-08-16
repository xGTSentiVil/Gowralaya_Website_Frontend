// ─────────────────────────────────────────────────────────────────────────────
// three.js scene for the walkthrough.
//
// Built directly on three.js rather than <model-viewer> because we need real
// control over the two things that decide whether an interior reads correctly:
//
//   • the view transform — three.js has AgXToneMapping, the same curve the
//     model was lit and graded under in Blender;
//   • how much the HDR environment contributes — image-based light is NOT
//     occluded by walls in a real-time renderer, so at full strength it floods
//     enclosed rooms and flattens them. Blender shadows it; we have to dial it.
//
// Everything here is tunable from data/models3d.ts.
// ─────────────────────────────────────────────────────────────────────────────

import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export interface SceneSettings {
  src: string;
  environmentImage?: string;
  /** Camera exposure. Higher = brighter. */
  exposure: number;
  /** How strongly the HDR lights the model. Low values let its own lamps read. */
  environmentIntensity: number;
  /** Multiplier applied to the model's own point lights. */
  lightIntensity: number;
}

export interface CameraPose {
  /** Look-at point. */
  target: [number, number, number];
  /** Azimuth in degrees (0 matches the model's default facing). */
  theta: number;
  /** Polar angle from vertical, in degrees. */
  phi: number;
  /** Distance from the target, in metres. */
  radius: number;
}

const DRACO_PATH = '/draco/';

function sphericalToPosition(pose: CameraPose): THREE.Vector3 {
  const theta = THREE.MathUtils.degToRad(pose.theta);
  const phi = THREE.MathUtils.degToRad(pose.phi);
  const s = new THREE.Spherical(pose.radius, phi, theta);
  return new THREE.Vector3().setFromSpherical(s).add(new THREE.Vector3(...pose.target));
}

export function useThreeScene(
  container: HTMLDivElement | null,
  settings: SceneSettings | null
) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [progress, setProgress] = useState(0);

  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const lightsRef = useRef<THREE.PointLight[]>([]);
  const baseIntensityRef = useRef<number[]>([]);
  const frameRef = useRef(0);
  /** Animation state for flying between rooms. */
  const flightRef = useRef<{ from: THREE.Vector3; to: THREE.Vector3; fromT: THREE.Vector3; toT: THREE.Vector3; t: number } | null>(null);

  // ── Build the scene once we have both a container and settings ────────────
  useEffect(() => {
    if (!container || !settings) return;

    let disposed = false;
    setStatus('loading');

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    // AgX — the same view transform used in Blender. Without it, lit surfaces
    // clip straight to white and the interiors look washed out.
    renderer.toneMapping = THREE.AgXToneMapping;
    renderer.toneMappingExposure = settings.exposure;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0e6d3);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.05, 500);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 1.5;
    controls.maxDistance = 45;
    // Never let the camera go under the floor.
    controls.maxPolarAngle = THREE.MathUtils.degToRad(88);
    controlsRef.current = controls;

    const pmrem = new THREE.PMREMGenerator(renderer);

    const draco = new DRACOLoader();
    draco.setDecoderPath(DRACO_PATH);
    const loader = new GLTFLoader();
    loader.setDRACOLoader(draco);

    const loadEnvironment = async () => {
      if (!settings.environmentImage) return;
      const hdr = await new RGBELoader().loadAsync(settings.environmentImage);
      if (disposed) return;
      const env = pmrem.fromEquirectangular(hdr).texture;
      scene.environment = env;
      // The single most important dial: IBL is not occluded by walls here, so
      // full strength floods the interior and kills all contrast.
      scene.environmentIntensity = settings.environmentIntensity;
      hdr.dispose();
    };

    const loadModel = async () => {
      const gltf = await loader.loadAsync(settings.src, (e) => {
        if (e.total) setProgress(e.loaded / e.total);
      });
      if (disposed) return;

      const lights: THREE.PointLight[] = [];
      gltf.scene.traverse((o) => {
        const light = o as THREE.PointLight;
        if (light.isPointLight) {
          light.castShadow = false; // 22 shadow-casting point lights is unusable
          lights.push(light);
        }
      });
      lightsRef.current = lights;
      baseIntensityRef.current = lights.map((l) => l.intensity);
      lights.forEach((l, i) => { l.intensity = baseIntensityRef.current[i] * settings.lightIntensity; });

      scene.add(gltf.scene);
    };

    Promise.all([loadEnvironment(), loadModel()])
      .then(() => {
        if (disposed) return;
        // Dev-only handle for dialling in the look from the console:
        //   __sg3d.set({ exposure: 0.6, env: 0.2, lights: 0.5 })
        if (import.meta.env.DEV) {
          (window as unknown as { __sg3d: unknown }).__sg3d = {
            renderer, scene, camera, controls,
            lights: lightsRef.current,
            set({ exposure, env, lights }: { exposure?: number; env?: number; lights?: number }) {
              if (exposure !== undefined) renderer.toneMappingExposure = exposure;
              if (env !== undefined) scene.environmentIntensity = env;
              if (lights !== undefined) {
                lightsRef.current.forEach((l, i) => { l.intensity = baseIntensityRef.current[i] * lights; });
              }
              return { exposure: renderer.toneMappingExposure, env: scene.environmentIntensity };
            },
          };
        }
        setStatus('ready');
      })
      .catch((err) => {
        console.error('[3D] load failed', err);
        if (!disposed) setStatus('error');
      });

    // ── Render loop ──
    const clock = new THREE.Clock();
    const tick = () => {
      frameRef.current = requestAnimationFrame(tick);
      const dt = clock.getDelta();

      const flight = flightRef.current;
      if (flight) {
        flight.t = Math.min(1, flight.t + dt * 1.6);
        // ease-out so the move settles rather than stopping dead
        const e = 1 - Math.pow(1 - flight.t, 3);
        camera.position.lerpVectors(flight.from, flight.to, e);
        controls.target.lerpVectors(flight.fromT, flight.toT, e);
        if (flight.t >= 1) flightRef.current = null;
      }

      controls.update();
      renderer.render(scene, camera);
    };
    tick();

    const onResize = () => {
      if (!container.clientWidth) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameRef.current);
      ro.disconnect();
      controls.dispose();
      pmrem.dispose();
      draco.dispose();
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
        mats.forEach((m) => m.dispose());
      });
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // Settings are applied live below; only rebuild when the model itself changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [container, settings?.src, settings?.environmentImage]);

  // ── Apply look settings without rebuilding the scene ──────────────────────
  useEffect(() => {
    if (!settings) return;
    if (rendererRef.current) rendererRef.current.toneMappingExposure = settings.exposure;
    if (sceneRef.current) sceneRef.current.environmentIntensity = settings.environmentIntensity;
    lightsRef.current.forEach((l, i) => {
      l.intensity = (baseIntensityRef.current[i] ?? l.intensity) * settings.lightIntensity;
    });
  }, [settings]);

  /** Fly the camera to a pose. Pass `instant` for the initial framing. */
  const moveTo = useCallback((pose: CameraPose, instant = false) => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;

    const to = sphericalToPosition(pose);
    const toT = new THREE.Vector3(...pose.target);

    if (instant) {
      camera.position.copy(to);
      controls.target.copy(toT);
      controls.update();
      flightRef.current = null;
      return;
    }
    flightRef.current = {
      from: camera.position.clone(),
      to,
      fromT: controls.target.clone(),
      toT,
      t: 0,
    };
  }, []);

  /** Project a world point to container-relative pixels, for HTML hotspots. */
  const project = useCallback((p: [number, number, number]) => {
    const camera = cameraRef.current;
    const renderer = rendererRef.current;
    if (!camera || !renderer) return null;
    const v = new THREE.Vector3(...p).project(camera);
    if (v.z > 1) return null; // behind the camera
    const w = renderer.domElement.clientWidth;
    const h = renderer.domElement.clientHeight;
    return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h };
  }, []);

  return { status, progress, moveTo, project };
}
