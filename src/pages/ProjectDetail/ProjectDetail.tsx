import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Download, Box, MapPin, Calendar, Building, Layers, Home, CalendarClock, Check } from 'lucide-react';
import { YoutubeIcon } from '../../components/icons/SocialIcons';
import { company } from '../../data/company';
import {
  getProjectById,
  getProjectThumbnail,
  getProjectBrochureUrl,
  getProjectYearLabel,
  getProjectKindLabel,
} from '../../data/projects';
import ProjectMedia from '../../components/ProjectMedia/ProjectMedia';
import ProjectUpdates from '../../components/ProjectUpdates/ProjectUpdates';
import ProjectStatusTag from '../../components/ProjectStatusTag/ProjectStatusTag';
import Testimonials from '../../components/Testimonials/Testimonials';
import ScrollReveal from '../../components/ScrollReveal/ScrollReveal';
import CtaCall from '../../components/CtaCall/CtaCall';
import LeadForm from '../../components/LeadForm/LeadForm';
import { notifyBrochureDownloaded } from '../../components/LeadPopup/LeadPopup';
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
          alt={`${project.name} — ${project.location}`}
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

  const brochureUrl = getProjectBrochureUrl(project);
  const yearLabel = getProjectYearLabel(project);
  const isUpcoming = project.status === 'upcoming';
  const isSoldOut = project.status === 'sold-out';

  // Testimonials are shown on the project the reviewers actually bought in.
  const projectTestimonials = company.testimonials.filter(
    (t) => t.projectId === project.id && (t.quote?.trim() || t.videoUrl)
  );

  const leadCopy = isUpcoming
    ? {
        title: 'Register your interest',
        subtitle: 'Be first to receive layouts, pricing and launch offers.',
        message: `I'd like to register my interest in ${project.name} (${project.location}).`,
      }
    : isSoldOut
      ? {
          title: 'Like what you see?',
          subtitle: `This one is fully sold, but we're building more. Tell us what you're looking for.`,
          message: `I saw ${project.name} and I'm interested in something similar. Please share what's available.`,
        }
      : {
          title: 'Interested in this project?',
          subtitle: `Schedule a visit to ${project.name} or request pricing.`,
          message: `I'm interested in ${project.name} (${project.location}). Please share details and schedule a site visit.`,
        };

  return (
    <div className="project-detail" id={`project-${project.id}`}>
      {/* Hero — shows real thumbnail with dark overlay */}
      <section className="project-detail__hero">
        <HeroBackground project={project} />
        <div className="project-detail__hero-content container">
          <nav className="project-detail__crumbs" aria-label="Breadcrumb">
            <ol>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/projects">Projects</Link></li>
              <li aria-current="page">{project.name}</li>
            </ol>
          </nav>
          <Link to="/projects" className="project-detail__back" id="back-to-projects">
            <ArrowLeft size={18} />
            Back to Projects
          </Link>
          <div className="project-detail__hero-text">
            <div className="project-detail__hero-badges">
              <span className="project-detail__type">{getProjectKindLabel(project)}</span>
              <ProjectStatusTag status={project.status} size="md" onImage />
            </div>
            <h1>
              {project.name}
              {project.seoHeadline && (
                <span className="project-detail__headline">{project.seoHeadline}</span>
              )}
            </h1>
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
                <h2>{isUpcoming ? 'About This Development' : 'About This Project'}</h2>
                <div className="gold-line" style={{ margin: '12px 0 24px' }} />
                <p className="project-detail__description">{project.description}</p>

                {project.unitPlans?.length ? (
                  <div className="project-detail__units">
                    <h3>Available configurations</h3>
                    <table>
                      <caption className="sr-only">
                        Flat sizes at {project.name}, {project.location}
                      </caption>
                      <thead>
                        <tr>
                          <th scope="col">Configuration</th>
                          <th scope="col">Area</th>
                        </tr>
                      </thead>
                      <tbody>
                        {project.unitPlans.map((u) => (
                          <tr key={u.name}>
                            <th scope="row">
                              {u.name} flat in {project.location.split(',')[0]}
                            </th>
                            <td>{u.areaSqft.toLocaleString('en-IN')} sq ft</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : project.configurations?.length ? (
                  <p className="project-detail__configs">
                    <strong>Configurations:</strong>{" "}
                    {project.configurations.join(" and ")} apartments in {project.location}
                  </p>
                ) : null}

                {project.highlights?.length ? (
                  <ul className="project-detail__highlights">
                    {project.highlights.map((h) => (
                      <li key={h}>
                        <Check size={16} />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </ScrollReveal>

              {/* Quick Facts — only rows that apply to this property */}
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
                  {yearLabel && (
                    <div className="project-detail__fact">
                      <Calendar size={20} />
                      <div>
                        <span className="project-detail__fact-label">
                          {project.status === 'available' ? 'Expected Completion' : 'Completed'}
                        </span>
                        <span className="project-detail__fact-value">{yearLabel}</span>
                      </div>
                    </div>
                  )}
                  {isUpcoming && (
                    <div className="project-detail__fact">
                      <CalendarClock size={20} />
                      <div>
                        <span className="project-detail__fact-label">Status</span>
                        <span className="project-detail__fact-value">Launching soon</span>
                      </div>
                    </div>
                  )}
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
                  {brochureUrl && (
                    <a
                      href={brochureUrl}
                      className="project-detail__action project-detail__action--primary"
                      target="_blank"
                      rel="noopener noreferrer"
                      id="download-brochure"
                      download
                      /* No preventDefault — the PDF downloads as normal; this
                         only lets the popup offer a callback afterwards. */
                      onClick={() => notifyBrochureDownloaded(project.name)}
                    >
                      <Download size={18} />
                      Download Brochure
                    </a>
                  )}
                  {project.videos?.map((video) => (
                    <a
                      key={video.url}
                      href={video.url}
                      className="project-detail__action project-detail__action--youtube"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <YoutubeIcon size={18} />
                      {video.label}
                    </a>
                  ))}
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
                    title={leadCopy.title}
                    subtitle={leadCopy.subtitle}
                    defaultMessage={leadCopy.message}
                    id={`lead-${project.id}`}
                  />
                </div>
              </ScrollReveal>
              {project.mapEmbedUrl && (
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
              )}
            </div>
          </div>

          {/* Media — photos / renders / plans / construction progress */}
          <ScrollReveal delay={100}>
            <ProjectMedia project={project} />
          </ScrollReveal>

          {/* Posted from the site portal: the freshest proof the build is moving. */}
          <ProjectUpdates projectId={project.id} projectName={project.name} />

          {/* Specifications & amenities — the brochure's contents, made crawlable */}
          {(project.specGroups?.length || project.amenities?.length) ? (
            <ScrollReveal delay={100}>
              <section className="project-detail__spec" aria-labelledby="project-spec-heading">
                <h2 id="project-spec-heading">Specifications and amenities</h2>
                <div className="gold-line" style={{ margin: '12px 0 28px' }} />
                <div className="project-detail__spec-grid">
                  {project.specGroups?.length ? (
                    <div className="project-detail__spec-col">
                      <h3>Construction and finishes</h3>
                      {project.specGroups.map((g) => (
                        <div className="project-detail__spec-group" key={g.group}>
                          <h4>{g.group}</h4>
                          <ul>
                            {g.items.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {project.amenities?.length ? (
                    <div className="project-detail__spec-col">
                      <h3>Amenities</h3>
                      <ul className="project-detail__amenities">
                        {project.amenities.map((a) => (
                          <li key={a}>
                            <Check size={16} />
                            <span>{a}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              </section>
            </ScrollReveal>
          ) : null}

          {/* Connectivity — what people actually weigh when choosing a locality */}
          {project.connectivity?.length ? (
            <ScrollReveal delay={100}>
              <section className="project-detail__nearby" aria-labelledby="project-nearby-heading">
                <h2 id="project-nearby-heading">
                  Location and connectivity from {project.location.split(',')[0]}
                </h2>
                <div className="gold-line" style={{ margin: '12px 0 24px' }} />
                <dl className="project-detail__nearby-list">
                  {project.connectivity.map((c) => (
                    <div className="project-detail__nearby-item" key={c.place}>
                      <dt>{c.place}</dt>
                      <dd>{c.detail}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            </ScrollReveal>
          ) : null}

          {project.faqs?.length ? (
            <ScrollReveal delay={100}>
              <section className="project-detail__faq" aria-labelledby="project-faq-heading">
                <h2 id="project-faq-heading">Frequently asked questions</h2>
                <div className="gold-line" style={{ margin: "12px 0 24px" }} />
                <dl>
                  {project.faqs.map((f) => (
                    <div className="project-detail__faq-item" key={f.q}>
                      <dt>{f.q}</dt>
                      <dd>{f.a}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            </ScrollReveal>
          ) : null}
        </div>
      </section>

      {/* Owners of this project, in their own words — point-of-decision proof */}
      {projectTestimonials.length > 0 && (
        <Testimonials
          items={projectTestimonials}
          eyebrow="Owner Reviews"
          heading={`What ${project.name} owners say`}
        />
      )}
    </div>
  );
}
