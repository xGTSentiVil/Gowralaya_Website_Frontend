import { useState } from 'react';
import { Images, Box, Ruler, HardHat, Play } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Project } from '../../data/projects';
import { getProjectGallery, getProjectImageSet, getProjectVideos } from '../../data/projects';
import ImageGallery from '../ImageGallery/ImageGallery';
import VideoModal from '../VideoModal/VideoModal';
import './ProjectMedia.css';

interface MediaTab {
  key: string;
  label: string;
  Icon: LucideIcon;
  images: string[];
  /** Optional line shown under the tabs to frame what the visitor is looking at. */
  note?: string;
}

/**
 * Segmented browser for a project's media.
 *
 * Photos / 3D Renders / Floor Plans / Construction Progress each come from a
 * folder (see data/projects.ts header). Tabs only appear when they have images,
 * so projects with a single photo set are unchanged.
 */
export default function ProjectMedia({ project }: { project: Project }) {
  const siteVideos = getProjectVideos(project);
  const [playing, setPlaying] = useState<number | null>(null);

  const tabs: MediaTab[] = [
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
      note: 'Real progress from site — see exactly how your home is being built.',
    },
  ].filter((t) => t.images.length > 0);

  const [active, setActive] = useState(0);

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
                <span className="project-media__count">{tab.images.length}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {current.note && <p className="project-media__note">{current.note}</p>}

      {/* Site videos sit at the top of the construction tab — the strongest proof of work */}
      {current.key === 'construction' && siteVideos.length > 0 && (
        <div className="project-media__videos">
          {siteVideos.map((src, i) => (
            <button
              key={src}
              className="project-media__video"
              onClick={() => setPlaying(i)}
              aria-label={`Play site video ${i + 1}`}
            >
              <span className="project-media__video-play">
                <Play size={18} fill="currentColor" />
              </span>
              <span className="project-media__video-label">Site video {i + 1}</span>
            </button>
          ))}
        </div>
      )}

      <ImageGallery
        key={current.key}
        images={current.images}
        projectName={`${project.name} — ${current.label}`}
      />

      {playing !== null && (
        <VideoModal
          src={siteVideos[playing]}
          title={`${project.name} — site video ${playing + 1}`}
          subtitle="Construction progress from site"
          onClose={() => setPlaying(null)}
        />
      )}
    </div>
  );
}
