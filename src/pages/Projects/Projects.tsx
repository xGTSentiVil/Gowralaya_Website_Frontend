import { useState } from 'react';
import type { ComponentType } from 'react';
import { LayoutGrid, Home as HomeIcon, Building2, HardHat, CheckCircle2 } from 'lucide-react';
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
    if (filter === 'ongoing' || filter === 'completed') return projects.filter((p) => p.status === filter);
    return projects;
  })();

  const filters: { key: FilterType; label: string; Icon: ComponentType<{ size?: number }> }[] = [
    { key: 'all',         label: 'All Projects', Icon: LayoutGrid },
    { key: 'residential', label: 'Residential',  Icon: HomeIcon },
    { key: 'commercial',  label: 'Commercial',   Icon: Building2 },
    { key: 'ongoing',     label: 'Ongoing',      Icon: HardHat },
    { key: 'completed',   label: 'Completed',    Icon: CheckCircle2 },
  ];

  return (
    <div className="projects-page" id="projects-page">
      {/* Page Hero */}
      <section className="page-hero">
        <div className="page-hero__bg" />
        <div className="container page-hero__content">
          <p className="section-subtitle">Our Work</p>
          <h1>Our Projects</h1>
          <p className="page-hero__tagline">Explore our portfolio of completed and ongoing constructions</p>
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
