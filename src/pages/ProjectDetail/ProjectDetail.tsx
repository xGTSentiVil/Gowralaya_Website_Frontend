import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Download, Box, MapPin, Calendar, Building, Layers, HardHat, CheckCircle2, Home } from 'lucide-react';
import { YoutubeIcon } from '../../components/icons/SocialIcons';
import { getProjectById, getProjectThumbnail, getProjectGallery, getProjectBrochureUrl } from '../../data/projects';
import ImageGallery from '../../components/ImageGallery/ImageGallery';
import ScrollReveal from '../../components/ScrollReveal/ScrollReveal';
import CtaCall from '../../components/CtaCall/CtaCall';
import LeadForm from '../../components/LeadForm/LeadForm';
import './ProjectDetail.css';

const FALLBACK_GRADIENTS: Record<string, string> = {
  residential: 'linear-gradient(135deg, #8B7355 0%, #6B4C3B 100%)',
  commercial:  'linear-gradient(135deg, #5C3D2E 0%, #3C2415 100%)',
};

function HeroBackground({ project }: { project: ReturnType<typeof getProjectById> }) {
  const src = project ? getProjectThumbnail(project) : null;
  const [imgFailed, setImgFailed] = useState(src === null);
  if (!project) return null;
  return (
    <>
      {src && !imgFailed && (
        <img
          src={src}
          alt={project.name}
          className="project-detail__hero-bg-img"
          onError={() => setImgFailed(true)}
        />
      )}
      <div
        className="project-detail__hero-overlay"
        style={(!src || imgFailed) ? { background: FALLBACK_GRADIENTS[project.type] } : undefined}
      />
    </>
  );
}

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const project = id ? getProjectById(id) : undefined;

  if (!project) {
    return (
      <div className="project-not-found">
        <div className="container" style={{ textAlign: 'center', padding: '200px 0' }}>
          <h2>Project Not Found</h2>
          <p>The project you're looking for doesn't exist.</p>
          <Link to="/projects" className="project-detail__back" style={{ marginTop: '24px', display: 'inline-flex' }}>
            <ArrowLeft size={18} />
            Back to Projects
          </Link>
        </div>
      </div>
    );
  }

  const gallery = getProjectGallery(project);
  const brochureUrl = getProjectBrochureUrl(project);
  const yearLabel = project.status === 'ongoing'
    ? `Expected ${project.completedYear}`
    : `Completed ${project.completedYear}`;

  return (
    <div className="project-detail" id={`project-${project.id}`}>
      {/* Hero — shows real thumbnail with dark overlay */}
      <section className="project-detail__hero">
        <HeroBackground project={project} />
        <div className="project-detail__hero-content container">
          <Link to="/projects" className="project-detail__back" id="back-to-projects">
            <ArrowLeft size={18} />
            Back to Projects
          </Link>
          <div className="project-detail__hero-text">
            <div className="project-detail__hero-badges">
              <span className={`project-detail__type project-detail__type--${project.type}`}>
                {project.type === 'residential' ? 'Residential' : 'Commercial'}
              </span>
              <span className={`project-detail__type project-detail__type--${project.status}`}>
                {project.status === 'ongoing'
                  ? <><HardHat size={14} /> Ongoing</>
                  : <><CheckCircle2 size={14} /> Completed</>}
              </span>
            </div>
            <h1>{project.name}</h1>
            <div className="project-detail__location-hero">
              <MapPin size={18} />
              <span>{project.location}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Project Info */}
      <section className="project-detail__info section">
        <div className="container">
          <div className="project-detail__grid">
            <div className="project-detail__main">
              <ScrollReveal>
                <h2>About This Project</h2>
                <div className="gold-line" style={{ margin: '12px 0 24px' }} />
                <p className="project-detail__description">{project.description}</p>
              </ScrollReveal>

              {/* Quick Facts */}
              <ScrollReveal delay={100}>
                <div className="project-detail__facts">
                  {project.address && (
                    <div className="project-detail__fact project-detail__fact--full">
                      <Home size={20} />
                      <div>
                        <span className="project-detail__fact-label">Address</span>
                        <span className="project-detail__fact-value">{project.address}</span>
                      </div>
                    </div>
                  )}
                  <div className="project-detail__fact">
                    <Calendar size={20} />
                    <div>
                      <span className="project-detail__fact-label">
                        {project.status === 'ongoing' ? 'Expected Completion' : 'Completed'}
                      </span>
                      <span className="project-detail__fact-value">{yearLabel}</span>
                    </div>
                  </div>
                  <div className="project-detail__fact">
                    <MapPin size={20} />
                    <div>
                      <span className="project-detail__fact-label">Location</span>
                      <span className="project-detail__fact-value">{project.location}</span>
                    </div>
                  </div>
                  {project.units && (
                    <div className="project-detail__fact">
                      <Building size={20} />
                      <div>
                        <span className="project-detail__fact-label">Units</span>
                        <span className="project-detail__fact-value">{project.units}</span>
                      </div>
                    </div>
                  )}
                  {project.floors && (
                    <div className="project-detail__fact">
                      <Layers size={20} />
                      <div>
                        <span className="project-detail__fact-label">Floors</span>
                        <span className="project-detail__fact-value">{project.floors}</span>
                      </div>
                    </div>
                  )}
                </div>
              </ScrollReveal>

              {/* Action Buttons */}
              <ScrollReveal delay={200}>
                <div className="project-detail__actions">
                  <CtaCall withLabel id="detail-call-btn" />
                  {/* Brochure is always shown — downloads if PDF exists, else graceful 404 */}
                  <a
                    href={brochureUrl}
                    className="project-detail__action project-detail__action--primary"
                    target="_blank"
                    rel="noopener noreferrer"
                    id="download-brochure"
                    download
                  >
                    <Download size={18} />
                    Download Brochure
                  </a>
                  {project.youtubeUrl && (
                    <a href={project.youtubeUrl} className="project-detail__action project-detail__action--youtube" target="_blank" rel="noopener noreferrer" id="watch-youtube">
                      <YoutubeIcon size={18} />
                      Watch Walkthrough
                    </a>
                  )}
                  {project.model3dUrl && (
                    <a href={project.model3dUrl} className="project-detail__action project-detail__action--3d" target="_blank" rel="noopener noreferrer" id="view-3d">
                      <Box size={18} />
                      View 3D Model
                    </a>
                  )}
                </div>
              </ScrollReveal>
            </div>

            {/* Sidebar — lead capture beside the high-value facts, then map */}
            <div className="project-detail__sidebar">
              <ScrollReveal>
                <div className="project-detail__lead">
                  <LeadForm
                    variant="compact"
                    title="Interested in this project?"
                    subtitle={`Schedule a visit to ${project.name} or request pricing.`}
                    defaultMessage={`I'm interested in ${project.name} (${project.location}). Please share details and schedule a site visit.`}
                    id={`lead-${project.id}`}
                  />
                </div>
              </ScrollReveal>
              <ScrollReveal delay={100}>
                <div className="project-detail__map-container">
                  <h3>Location</h3>
                  <div className="project-detail__map">
                    <iframe
                      src={project.mapEmbedUrl}
                      width="100%"
                      height="300"
                      style={{ border: 0, borderRadius: '8px' }}
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      title={`Map of ${project.name}`}
                    />
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>

          {/* Image Gallery */}
          <ScrollReveal delay={100}>
            <div className="project-detail__gallery">
              <h2>Project Gallery</h2>
              <div className="gold-line" style={{ margin: '12px 0 32px' }} />
              <ImageGallery images={gallery} projectName={project.name} />
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
