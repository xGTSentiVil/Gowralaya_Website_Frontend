import { lazy, Suspense, useState, useSyncExternalStore } from 'react';
import { Images, Box, Ruler, HardHat, Rotate3d } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Project } from '../../data/projects';
import { getProjectGallery, getProjectImageSet, getProjectVideos } from '../../data/projects';
import { getModel3D } from '../../data/models3d';
import ImageGallery from '../ImageGallery/ImageGallery';
import './ProjectMedia.css';

// Split out so the 3D viewer's code never lands in any page's main chunk.
const Model3DViewer = lazy(() => import('../Model3DViewer/Model3DViewer'));

const noSubscribe = () => () => {};

interface MediaTab {
  key: string;
  label: string;
  Icon: LucideIcon;
  images: string[];
  /** Videos shown as tiles alongside the photos in this tab. */
  videos?: string[];
  /** Optional line shown under the tabs to frame what the visitor is looking at. */
  note?: string;
  /** Marks the interactive 3D tab, which renders a viewer instead of a grid. */
  is3d?: boolean;
  /** Count shown on the tab pill (the 3D tab has no item count). */
  count?: number;
}

/**
 * Segmented browser for a project's media.
 *
 * Photos / 3D Renders / Floor Plans / Construction Progress each come from a
 * folder (see data/projects.ts header). Tabs only appear when they have media,
 * so projects with a single photo set are unchanged.
 */
export default function ProjectMedia({ project }: { project: Project }) {
  const siteVideos = getProjectVideos(project);
  const model = getModel3D(project.id);

  const tabs: MediaTab[] = [
    ...(model
      ? [{
          key: '3d',
          label: '3D Walkthrough',
          Icon: Rotate3d,
          images: [],
          is3d: true,
          note: 'Move around the finished home and jump straight into any room.',
        } as MediaTab]
      : []),
    {
      key: 'photos',
      label: 'Photos',
      Icon: Images,
      images: getProjectGallery(project),
    },
    {
      key: 'renders',
      label: '3D Renders',
      Icon: Box,
      images: getProjectImageSet(project, 'renders'),
      note: 'Architectural renders showing the finished interiors.',
    },
    {
      key: 'plans',
      label: 'Floor Plans',
      Icon: Ruler,
      images: getProjectImageSet(project, 'plans'),
      note: 'Tap any plan to view it full size.',
    },
    {
      key: 'construction',
      label: 'Construction Progress',
      Icon: HardHat,
      images: getProjectImageSet(project, 'construction'),
      videos: siteVideos,
      note: 'Real progress from site — see exactly how your home is being built.',
    },
  ].filter((t) => t.is3d || t.images.length > 0 || (t.videos?.length ?? 0) > 0);

  const [active, setActive] = useState(0);

  // The 3D viewer is browser-only: it needs WebGL, and prerendering its
  // Suspense boundary would ship a server-rendered *fallback*, which React
  // rejects on hydration with error #419 ("the server did not finish this
  // Suspense boundary"). Mounting it after hydration keeps the static HTML and
  // the first client render identical, and the chunk still loads on demand.
  // False while prerendering and hydrating (matching the static HTML), true
  // straight after — without a set-state-in-effect round trip.
  const canRender3D = useSyncExternalStore(noSubscribe, () => true, () => false);

  if (tabs.length === 0) return null;

  const current = tabs[Math.min(active, tabs.length - 1)];

  return (
    <div className="project-media">
      <div className="project-media__head">
        <h2>Gallery</h2>
        {tabs.length > 1 && (
          <div className="project-media__tabs" role="tablist" aria-label="Project media">
            {tabs.map((tab, i) => (
              <button
                key={tab.key}
                role="tab"
                aria-selected={i === active}
                className={`project-media__tab ${i === active ? 'project-media__tab--active' : ''}`}
                onClick={() => setActive(i)}
                id={`media-tab-${tab.key}`}
              >
                <tab.Icon size={15} />
                {tab.label}
                {!tab.is3d && (
                  <span className="project-media__count">
                    {tab.images.length + (tab.videos?.length ?? 0)}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {current.note && (
        <p className="project-media__note">
          {current.note}
          {(current.videos?.length ?? 0) > 0 && ' Videos are marked with a play button.'}
        </p>
      )}

      {current.is3d && model ? (
        !canRender3D ? (
          <div className="project-media__loading">Loading viewer…</div>
        ) : (
        <Suspense fallback={<div className="project-media__loading">Loading viewer…</div>}>
          <Model3DViewer
            src={model.src}
            poster={model.poster}
            sizeLabel={model.sizeLabel}
            title={model.title}
            hotspots={model.hotspots}
            defaultPose={model.defaultPose}
            environmentImage={model.environmentImage}
            exposure={model.exposure}
            environmentIntensity={model.environmentIntensity}
            lightIntensity={model.lightIntensity}
          />
        </Suspense>
        )
      ) : (
        <ImageGallery
          key={current.key}
          images={current.images}
          videos={current.videos}
          projectName={`${project.name} — ${current.label}`}
          altPrefix={`${project.name}, ${project.location} — ${current.label}`}
        />
      )}
    </div>
  );
}
