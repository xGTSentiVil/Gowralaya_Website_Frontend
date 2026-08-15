import { useState } from 'react';
import type { ComponentType } from 'react';
import { LayoutGrid, Home as HomeIcon, Building2, CalendarClock, KeyRound, CheckCircle2 } from 'lucide-react';
import { projects } from '../../data/projects';
import type { ProjectType, ProjectStatus } from '../../data/projects';
import ProjectCard from '../../components/ProjectCard/ProjectCard';
import ScrollReveal from '../../components/ScrollReveal/ScrollReveal';
import CtaCall from '../../components/CtaCall/CtaCall';
import './Projects.css';

type FilterType = 'all' | ProjectType | ProjectStatus;

export default function Projects() {
  const [filter, setFilter] = useState<FilterType>('all');

  const filteredProjects = (() => {
    if (filter === 'all') return projects;
    if (filter === 'residential' || filter === 'commercial') return projects.filter((p) => p.type === filter);
    return projects.filter((p) => p.status === filter);
  })();

  // Only offer status filters that actually match something, so no filter dead-ends.
  const allFilters: { key: FilterType; label: string; Icon: ComponentType<{ size?: number }> }[] = [
    { key: 'all',         label: 'All Projects', Icon: LayoutGrid },
    { key: 'available',   label: 'Available',    Icon: KeyRound },
    { key: 'upcoming',    label: 'Upcoming',     Icon: CalendarClock },
    { key: 'sold-out',    label: 'Sold Out',     Icon: CheckCircle2 },
    { key: 'residential', label: 'Residential',  Icon: HomeIcon },
    { key: 'commercial',  label: 'Commercial',   Icon: Building2 },
  ];

  const filters = allFilters.filter((f) => {
    if (f.key === 'all') return true;
    if (f.key === 'residential' || f.key === 'commercial') {
      return projects.some((p) => p.type === f.key);
    }
    return projects.some((p) => p.status === f.key);
  });

  return (
    <div className="projects-page" id="projects-page">
      {/* Page Hero */}
      <section className="page-hero">
        <div className="page-hero__bg" />
        <div className="container page-hero__content">
          <p className="section-subtitle">Our Work</p>
          <h1>Our Projects</h1>
          <p className="page-hero__tagline">Homes we've delivered, homes you can still buy into, and what's coming next</p>
        </div>
      </section>

      {/* Projects Grid */}
      <section className="projects-list section">
        <div className="container">
          <div className="projects-filter" id="projects-filter">
            {filters.map((f) => (
              <button
                key={f.key}
                className={`projects-filter__btn ${filter === f.key ? 'projects-filter__btn--active' : ''}`}
                onClick={() => setFilter(f.key)}
                id={`filter-${f.key}`}
              >
                <f.Icon size={15} />
                {f.label}
              </button>
            ))}
          </div>

          <div className="projects-grid">
            {filteredProjects.map((project, i) => (
              <ScrollReveal key={project.id} delay={i * 100}>
                <ProjectCard project={project} />
              </ScrollReveal>
            ))}
          </div>

          {filteredProjects.length === 0 && (
            <div className="projects-empty">
              <p>No projects found in this category.</p>
            </div>
          )}

          <ScrollReveal>
            <div className="projects-cta">
              <div>
                <h3>Found one you like? Come see it in person.</h3>
                <p>Book a guided site visit or talk to our team about availability and pricing.</p>
              </div>
              <CtaCall withLabel id="projects-call-btn" />
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
