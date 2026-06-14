import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Download, Building2, HardHat, CheckCircle2 } from 'lucide-react';
import type { Project } from '../../data/projects';
import { getProjectThumbnail, getProjectBrochureUrl } from '../../data/projects';
import './ProjectCard.css';

interface ProjectCardProps {
  project: Project;
}

// Fallback gradient when no thumbnail image exists yet
const FALLBACK_GRADIENTS: Record<string, string> = {
  residential: 'linear-gradient(135deg, #8B7355 0%, #6B4C3B 100%)',
  commercial:  'linear-gradient(135deg, #5C3D2E 0%, #3C2415 100%)',
};

export default function ProjectCard({ project }: ProjectCardProps) {
  const thumbnailSrc = getProjectThumbnail(project);
  const [imgFailed, setImgFailed] = useState(thumbnailSrc === null);
  const brochureUrl = getProjectBrochureUrl(project);

  const yearLabel = project.status === 'ongoing' ? 'Expected ' + project.completedYear : 'Completed ' + project.completedYear;

  return (
    <div className="project-card" id={`project-card-${project.id}`}>
      {/* Card image area */}
      <Link to={`/projects/${project.id}`} className="project-card__image-link">
        <div className="project-card__image">
          {!imgFailed ? (
            <img
              src={thumbnailSrc!}
              alt={project.name}
              className="project-card__img"
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div
              className="project-card__img-fallback"
              style={{ background: FALLBACK_GRADIENTS[project.type] }}
            >
              <Building2 size={42} className="project-card__icon" />
              <span className="project-card__placeholder-text">{project.name}</span>
            </div>
          )}

          {/* Badges */}
          <div className="project-card__badges">
            <span className={`project-card__badge project-card__badge--${project.type}`}>
              {project.type === 'residential' ? 'Residential' : 'Commercial'}
            </span>
            <span className={`project-card__badge project-card__badge--${project.status}`}>
              {project.status === 'ongoing'
                ? <><HardHat size={12} /> Ongoing</>
                : <><CheckCircle2 size={12} /> Completed</>}
            </span>
          </div>
        </div>
      </Link>

      {/* Card content */}
      <div className="project-card__content">
        <Link to={`/projects/${project.id}`} className="project-card__title-link">
          <h3 className="project-card__title">{project.name}</h3>
        </Link>
        <div className="project-card__location">
          <MapPin size={14} />
          <span>{project.location}</span>
        </div>
        <p className="project-card__description">
          {project.description.substring(0, 120)}...
        </p>
        <div className="project-card__footer">
          <span className="project-card__year">{yearLabel}</span>
          <div className="project-card__actions">
            <a
              href={brochureUrl}
              className="project-card__brochure"
              target="_blank"
              rel="noopener noreferrer"
              title="Download Brochure"
              onClick={(e) => e.stopPropagation()}
              id={`brochure-${project.id}`}
            >
              <Download size={14} />
              Brochure
            </a>
            <Link to={`/projects/${project.id}`} className="project-card__cta">
              View Details →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
