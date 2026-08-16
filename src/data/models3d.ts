// ─────────────────────────────────────────────────────────────────────────────
// 3D WALKTHROUGH MODELS
//
// A project gets an interactive 3D tour by adding an entry here, keyed by
// project id. The GLB and its HDR live in public/models/.
//
// Coordinates are in MODEL SPACE (metres), read from the GLB's room geometry.
// A camera pose is { target, theta, phi, radius }:
//   • target — the point the camera looks at
//   • theta  — rotation around the model, degrees
//   • phi    — angle from vertical: 0° is straight down, 90° is eye level
//   • radius — distance from the target
//
// ── Tuning the look ──────────────────────────────────────────────────────────
// The renderer uses AgX tone mapping, matching Blender's view transform.
// Three dials, all live-adjustable here:
//
//   exposure             overall brightness
//   environmentIntensity how much the HDR lights the model
//   lightIntensity       multiplier on the model's own 22 ceiling/fill lamps
//
// To tune, run the dev server, open the 3D tab and use the console:
//     __sg3d.set({ exposure: 0.25, env: 1, lights: 0.2 })
// Changes apply live. Copy whatever looks right back into the values below.
// (The handle only exists in dev; it is never shipped.)
// ─────────────────────────────────────────────────────────────────────────────

import type { Hotspot } from '../components/Model3DViewer/Model3DViewer';
import type { CameraPose } from '../components/Model3DViewer/useThreeScene';

export interface Model3D {
  src: string;
  poster?: string;
  sizeLabel: string;
  title: string;
  environmentImage?: string;
  defaultPose: CameraPose;
  exposure?: number;
  environmentIntensity?: number;
  lightIntensity?: number;
  hotspots: Hotspot[];
}

/** Every room is viewed from the same direction as the wide shot, just closer. */
const roomPose = (target: [number, number, number], radius: number): CameraPose => ({
  target,
  theta: 0,
  phi: 40,
  radius,
});

export const models3d: Record<string, Model3D> = {
  Kamakotiagam: {
    src: '/models/Kamakotiagam.glb',
    poster: '/images/projects/Kamakotiagam/renders/Hall1.webp',
    sizeLabel: '10 MB',
    title: '3D Walkthrough',
    // The HDR the scene was lit with in Blender.
    environmentImage: '/models/environment.hdr',
    // Dialled in by measuring the rendered frame, not by eye: at exposure 1.0
    // roughly 73% of pixels were clipped to pure white with no detail left.
    // These values put that at ~2% while keeping shadows off the floor.
    //
    // The environment does the fill and the model's own lamps are kept low: a
    // real-time renderer can't shadow 22 point lights affordably, so at full
    // strength they bloom through the whole flat instead of pooling under the
    // fittings the way they do in Blender.
    exposure: 0.2,
    environmentIntensity: 1,
    lightIntensity: 0.12,
    defaultPose: { target: [-1.8, 1, 4.5], theta: 0, phi: 38, radius: 15 },
    hotspots: [
      { n: 1, label: 'Living & Dining',  position: [-0.4, 1.1, 4.86],  pose: roomPose([-0.4, 0.6, 4.86], 10) },
      { n: 2, label: 'Kitchen',          position: [-3.64, 1.1, 6.33], pose: roomPose([-3.64, 0.6, 6.33], 8) },
      { n: 3, label: 'Master Bedroom',   position: [3.67, 1.1, 5.43],  pose: roomPose([3.67, 0.6, 5.43], 10) },
      { n: 4, label: 'Second Bedroom',   position: [-7.76, 1.1, 6.22], pose: roomPose([-7.76, 0.6, 6.22], 9) },
      { n: 5, label: 'Bathroom',         position: [-8.26, 1.1, 2.97], pose: roomPose([-8.26, 0.6, 2.97], 7) },
      { n: 6, label: 'Balcony',          position: [-0.27, 1.1, 7.24], pose: roomPose([-0.27, 0.6, 7.24], 8) },
    ],
  },
};

export function getModel3D(projectId: string): Model3D | undefined {
  return models3d[projectId];
}
