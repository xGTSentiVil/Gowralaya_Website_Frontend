import { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Loader2, RotateCcw, Maximize2 } from 'lucide-react';
import { useThreeScene } from './useThreeScene';
import type { CameraPose, SceneSettings } from './useThreeScene';
import './Model3DViewer.css';

/** A clickable room marker anchored to a point in the model. */
export interface Hotspot {
  n: number;
  label: string;
  /** Where the marker sits, in model space. */
  position: [number, number, number];
  /** Camera pose used when this room is selected. */
  pose: CameraPose;
  /** Optional per-room exposure override. */
  exposure?: number;
}

interface Model3DViewerProps {
  src: string;
  poster?: string;
  sizeLabel?: string;
  environmentImage?: string;
  hotspots?: Hotspot[];
  /** Pose for the wide "whole home" view. */
  defaultPose: CameraPose;
  exposure?: number;
  environmentIntensity?: number;
  lightIntensity?: number;
  title?: string;
}

/**
 * Interactive 3D walkthrough.
 *
 * Nothing is downloaded until the visitor presses "Explore in 3D" — three.js,
 * the model and the HDR are all fetched at that point, so page load is
 * unaffected.
 */
export default function Model3DViewer({
  src,
  poster,
  sizeLabel = '10 MB',
  environmentImage,
  hotspots = [],
  defaultPose,
  exposure = 1,
  environmentIntensity = 0.35,
  lightIntensity = 1,
  title = '3D Walkthrough',
}: Model3DViewerProps) {
  const [launched, setLaunched] = useState(false);
  const [activeRoom, setActiveRoom] = useState<number | null>(null);
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [markers, setMarkers] = useState<Record<number, { x: number; y: number } | null>>({});
  const framedRef = useRef(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const room = hotspots.find((h) => h.n === activeRoom) ?? null;

  const settings: SceneSettings | null = useMemo(
    () =>
      launched
        ? {
            src,
            environmentImage,
            exposure: room?.exposure ?? exposure,
            environmentIntensity,
            lightIntensity,
          }
        : null,
    [launched, src, environmentImage, room?.exposure, exposure, environmentIntensity, lightIntensity]
  );

  const { status, progress, moveTo, project } = useThreeScene(container, settings);

  // Frame the whole home as soon as the model is ready.
  useEffect(() => {
    if (status === 'ready' && !framedRef.current) {
      framedRef.current = true;
      moveTo(defaultPose, true);
    }
  }, [status, moveTo, defaultPose]);

  // Fly to the selected room (or back out to the whole home).
  useEffect(() => {
    if (status !== 'ready' || !framedRef.current) return;
    moveTo(room ? room.pose : defaultPose);
  }, [room, status, moveTo, defaultPose]);

  // Keep the HTML room markers pinned to their 3D positions.
  useEffect(() => {
    if (status !== 'ready' || hotspots.length === 0) return;
    let raf = 0;
    const update = () => {
      raf = requestAnimationFrame(update);
      const next: Record<number, { x: number; y: number } | null> = {};
      for (const h of hotspots) next[h.n] = project(h.position);
      setMarkers(next);
    };
    update();
    return () => cancelAnimationFrame(raf);
  }, [status, hotspots, project]);

  const goFullscreen = () => wrapRef.current?.requestFullscreen?.();

  // ── Poster / launch gate ──
  if (!launched) {
    return (
      <div className="model3d model3d--poster" style={poster ? { backgroundImage: `url(${poster})` } : undefined}>
        <div className="model3d__scrim" />
        <div className="model3d__cta">
          <Box size={34} />
          <h3>{title}</h3>
          <p>Step inside and look around the finished home in 3D.</p>
          <button className="model3d__launch" onClick={() => setLaunched(true)}>
            <Box size={18} /> Explore in 3D
          </button>
          <span className="model3d__hint">
            Downloads about {sizeLabel} · best on desktop or Wi-Fi
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="model3d" ref={wrapRef}>
      <div className="model3d__stage">
        <div className="model3d__canvas" ref={setContainer} />

        {status !== 'ready' && (
          <div className="model3d__loading">
            {status === 'error' ? (
              <p>The 3D walkthrough couldn't be loaded. Please refresh and try again.</p>
            ) : (
              <>
                <Loader2 size={26} className="model3d__spin" />
                <span>Loading the home… {Math.round(progress * 100)}%</span>
              </>
            )}
          </div>
        )}

        {/* Room markers, pinned to their 3D positions */}
        {status === 'ready' &&
          hotspots.map((h) => {
            const at = markers[h.n];
            if (!at) return null;
            return (
              <button
                key={h.n}
                className={`model3d__hotspot ${activeRoom === h.n ? 'model3d__hotspot--active' : ''}`}
                style={{ transform: `translate(-50%, -50%) translate(${at.x}px, ${at.y}px)` }}
                onClick={() => setActiveRoom(activeRoom === h.n ? null : h.n)}
                aria-label={`View ${h.label}`}
              >
                <span className="model3d__hotspot-n">{h.n}</span>
                <span className="model3d__hotspot-label">{h.label}</span>
              </button>
            );
          })}
      </div>

      {hotspots.length > 0 && (
        <div className="model3d__rooms">
          <span className="model3d__rooms-label">Jump to a room</span>
          <div className="model3d__rooms-list">
            {hotspots.map((h) => (
              <button
                key={h.n}
                className={`model3d__room ${activeRoom === h.n ? 'model3d__room--active' : ''}`}
                onClick={() => setActiveRoom(activeRoom === h.n ? null : h.n)}
              >
                <span className="model3d__room-n">{h.n}</span>
                {h.label}
              </button>
            ))}
            <button className="model3d__room model3d__room--reset" onClick={() => setActiveRoom(null)}>
              <RotateCcw size={14} /> Whole home
            </button>
            <button className="model3d__room model3d__room--reset" onClick={goFullscreen}>
              <Maximize2 size={14} /> Fullscreen
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
