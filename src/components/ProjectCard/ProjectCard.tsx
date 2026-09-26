import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Download, BookOpen, Home as HomeIcon } from 'lucide-react';
import type { Project } from '../../data/projects';
import {
  getProjectThumbnail,
  getProjectBrochureUrl,
  getProjectBrochurePages,
  getProjectYearLabel,
  getProjectKindLabel,
} from '../../data/projects';
import ProjectStatusTag from '../ProjectStatusTag/ProjectStatusTag';
import { notifyBrochureDownloaded } from '../LeadPopup/LeadPopup';
import './ProjectCard.css';

interface ProjectCardProps {
  project: Project;
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const thumbnailSrc = getProjectThumbnail(project);
  const [imgFailed, setImgFailed] = useState(thumbnailSrc === null);
  const brochureUrl = getProjectBrochureUrl(project);
  // With rendered pages, the brochure opens in the viewer on the project page.
  const brochureViewable = getProjectBrochurePages(project).length > 0;
  const yearLabel = getProjectYearLabel(project);

  return (
    <div className="project-card" id={`project-card-${project.id}`}>
      {/* Card image area */}
      <Link to={`/projects/${project.id}`} className="project-card__image-link">
        <div className="project-card__image">
          {!imgFailed ? (
            <img
              src={thumbnailSrc!}
              alt={`${project.name} — ${getProjectKindLabel(project).toLowerCase()} project in ${project.location}`}
              className="project-card__img"
              loading="lazy"
              onError={() => setImgFailed(true)}
            />
          ) : (
            /* No photography yet (pre-launch) — a branded panel rather than a broken box */
            <div className="project-card__img-fallback">
              <HomeIcon size={40} className="project-card__icon" />
              <span className="project-card__placeholder-text">
                {project.status === 'upcoming' ? 'Launching soon' : project.name}
              </span>
            </div>
          )}

          {/* Badges */}
          <div className="project-card__badges">
            <span className={`project-card__badge project-card__badge--${project.type}`}>
              {getProjectKindLabel(project)}
            </span>
            <ProjectStatusTag status={project.status} onImage />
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
          <span className="project-card__year">{yearLabel ?? ''}</span>
          <div className="project-card__actions">
            {brochureUrl && brochureViewable && (
              <Link
                to={`/projects/${project.id}#brochure`}
                className="project-card__brochure"
                title="View brochure"
                onClick={(e) => e.stopPropagation()}
                id={`brochure-${project.id}`}
              >
                <BookOpen size={14} />
                Brochure
              </Link>
            )}
            {brochureUrl && !brochureViewable && (
              <a
                href={brochureUrl}
                className="project-card__brochure"
                target="_blank"
                rel="noopener noreferrer"
                title="Download Brochure"
                onClick={(e) => {
                  e.stopPropagation();
                  notifyBrochureDownloaded(project.name);
                }}
                id={`brochure-${project.id}`}
              >
                <Download size={14} />
                Brochure
              </a>
            )}
            <Link to={`/projects/${project.id}`} className="project-card__cta">
              {project.status === 'upcoming' ? 'Register Interest →' : 'View Details →'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
