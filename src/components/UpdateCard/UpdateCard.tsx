import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, MapPin } from 'lucide-react';
import ImageGallery from '../ImageGallery/ImageGallery';
import VideoModal from '../VideoModal/VideoModal';
import { getProjectById } from '../../data/projects';
import { formatUpdateDate, youtubeThumb } from '../../lib/updates';
import type { SiteUpdate, UpdateMedia } from '../../lib/updates';
import './UpdateCard.css';

type Playable = Exclude<UpdateMedia, { kind: 'image' }>;

const formatDuration = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')}`;

/**
 * Videos are poster images until pressed. Nothing of the clip downloads while a
 * visitor scrolls the timeline (VideoModal uses preload="none"), which matters
 * because video transfer is the costly part of the storage allowance.
 */
function VideoTiles({ items, label }: { items: Playable[]; label: string }) {
  const [playing, setPlaying] = useState<Playable | null>(null);

  return (
    <>
      <div className={`update-videos ${items.length === 1 ? 'update-videos--single' : ''}`}>
        {items.map((v) => {
          const key = v.kind === 'youtube' ? v.id : v.url;
          const portrait = v.kind === 'video' && v.h > v.w;
          return (
            <button
              key={key}
              type="button"
              className={`update-video ${portrait ? 'update-video--portrait' : ''}`}
              onClick={() => setPlaying(v)}
              aria-label={v.kind === 'youtube' ? `Play YouTube video from ${label}` : `Play site video from ${label}`}
            >
              <img
                src={v.kind === 'youtube' ? youtubeThumb(v.id) : v.poster}
                alt=""
                loading="lazy"
                decoding="async"
                className="update-video__poster"
              />
              <span className="update-video__play" aria-hidden="true">
                <Play size={22} fill="currentColor" />
              </span>
              <span className="update-video__badge">
                {v.kind === 'youtube' ? 'YouTube' : formatDuration(v.durationSec)}
              </span>
            </button>
          );
        })}
      </div>

      {playing && (
        <VideoModal
          src={playing.kind === 'video' ? playing.url : undefined}
          youtubeId={playing.kind === 'youtube' ? playing.id : undefined}
          poster={playing.kind === 'video' ? playing.poster : undefined}
          title={label}
          onClose={() => setPlaying(null)}
        />
      )}
    </>
  );
}

interface UpdateCardProps {
  update: SiteUpdate;
  /** Hide the project tag when the whole list is already about one project. */
  showProject?: boolean;
}

export default function UpdateCard({ update, showProject = true }: UpdateCardProps) {
  const project = update.projectId ? getProjectById(update.projectId) : undefined;
  const label = project ? project.name : 'Sri Gowralaya Builders';

  const images = update.media.filter((m): m is Extract<UpdateMedia, { kind: 'image' }> => m.kind === 'image');
  const playable = update.media.filter((m): m is Playable => m.kind !== 'image');

  return (
    <article className="update-card" id={`update-${update.id}`}>
      <header className="update-card__meta">
        <time dateTime={update.date} className="update-card__date">
          {formatUpdateDate(update.date)}
        </time>
        {showProject &&
          (project ? (
            <Link to={`/projects/${project.id}`} className="update-card__project">
              <MapPin size={13} />
              {project.name}, {project.location.split(',')[0]}
            </Link>
          ) : (
            <span className="update-card__project update-card__project--general">Company update</span>
          ))}
      </header>

      {update.caption && <p className="update-card__caption">{update.caption}</p>}

      {images.length > 0 && (
        <ImageGallery
          variant="compact"
          images={images.map((i) => i.url)}
          thumbnails={images.map((i) => i.thumb)}
          projectName={label}
          altPrefix={`${label} construction update, ${formatUpdateDate(update.date)}`}
        />
      )}

      {playable.length > 0 && <VideoTiles items={playable} label={label} />}
    </article>
  );
}
