import { Link, useParams } from 'react-router-dom';
import { LayoutGrid, MapPin, Building2 } from 'lucide-react';
import { projects, getProjectById } from '../../data/projects';
import { ALL, GENERAL, formatMonth, groupByMonth } from '../../lib/updates';
import { useBakedUpdates, useUpdatesFeed } from '../../lib/useUpdatesFeed';
import UpdateCard from '../../components/UpdateCard/UpdateCard';
import CtaCall from '../../components/CtaCall/CtaCall';
import './Updates.css';

/**
 * The construction timeline, all posts or one project's.
 *
 * The filter is part of the path (/updates/Kamakotiagam), not a query string,
 * so each filtered view is its own prerendered, crawlable, shareable page.
 */
export default function Updates() {
  const { projectId } = useParams<{ projectId?: string }>();
  const key = projectId ?? ALL;
  const project = projectId && projectId !== GENERAL ? getProjectById(projectId) : undefined;
  const unknownProject = !!projectId && projectId !== GENERAL && !project;

  const feed = useUpdatesFeed(key);
  const baked = useBakedUpdates();

  // Chips: projects with posts, in the site's usual project order. Anything in
  // the loaded feed counts too, so a first post since the last build shows up.
  const withPosts = new Set(baked?.withPosts ?? []);
  feed.updates?.forEach((u) => withPosts.add(u.projectId ?? GENERAL));
  if (projectId) withPosts.add(projectId);
  const chips = [
    ...projects.filter((p) => withPosts.has(p.id)).map((p) => ({ key: p.id, label: p.name })),
    ...(withPosts.has(GENERAL) ? [{ key: GENERAL, label: 'Company' }] : []),
  ];

  const title = project ? project.name : projectId === GENERAL ? 'Company Updates' : 'Construction Updates';
  const tagline = project
    ? `Progress from site at ${project.location}, as the work happens`
    : 'Photos and videos from our sites, as the work happens';

  return (
    <div className="updates-page">
      <section className="page-hero">
        <div className="page-hero__bg" />
        <div className="container page-hero__content">
          <p className="section-subtitle">{project ? 'Construction Updates' : 'From Our Sites'}</p>
          <h1>{title}</h1>
          <p className="page-hero__tagline">{tagline}</p>
        </div>
      </section>

      <section className="section updates">
        <div className="container updates__container">
          {chips.length > 1 && (
            <nav className="updates__filters" aria-label="Filter updates by project">
              <Link
                to="/updates"
                className={`updates__chip ${key === ALL ? 'updates__chip--active' : ''}`}
                aria-current={key === ALL ? 'page' : undefined}
              >
                <LayoutGrid size={15} />
                All updates
              </Link>
              {chips.map((c) => (
                <Link
                  key={c.key}
                  to={`/updates/${c.key}`}
                  className={`updates__chip ${key === c.key ? 'updates__chip--active' : ''}`}
                  aria-current={key === c.key ? 'page' : undefined}
                >
                  {c.key === GENERAL ? <Building2 size={15} /> : <MapPin size={15} />}
                  {c.label}
                </Link>
              ))}
            </nav>
          )}

          {project && (
            <p className="updates__project-link">
              <Link to={`/projects/${project.id}`}>
                See {project.name}: floor plans, specifications and site visits →
              </Link>
            </p>
          )}

          {unknownProject ? (
            <div className="updates__empty">
              <p>We couldn’t find that project.</p>
              <Link to="/updates">See all updates</Link>
            </div>
          ) : feed.updates === null ? (
            feed.failed ? (
              <div className="updates__empty" role="alert">
                <p>Updates couldn’t be loaded just now.</p>
                <button type="button" className="updates__more" onClick={feed.retry}>
                  Try again
                </button>
              </div>
            ) : (
              <div className="updates__skeleton" aria-busy="true" aria-label="Loading updates">
                <div />
                <div />
              </div>
            )
          ) : feed.updates.length === 0 ? (
            <div className="updates__empty">
              <p>No updates posted here yet — check back soon.</p>
              <Link to="/projects">Browse our projects</Link>
            </div>
          ) : (
            <div className="updates__feed">
              {groupByMonth(feed.updates).map((group) => (
                <section key={group.month} className="updates__month" aria-label={formatMonth(group.month)}>
                  <h2 className="updates__month-title">{formatMonth(group.month)}</h2>
                  <div className="updates__list">
                    {group.updates.map((u) => (
                      <UpdateCard key={u.id} update={u} showProject={!project} />
                    ))}
                  </div>
                </section>
              ))}

              {feed.hasMore && (
                <button
                  type="button"
                  className="updates__more"
                  onClick={feed.loadMore}
                  disabled={feed.loadingMore}
                >
                  {feed.loadingMore ? 'Loading…' : 'Show older updates'}
                </button>
              )}
            </div>
          )}

          <div className="updates__cta">
            <div>
              <h3>See the progress in person</h3>
              <p>Book a site visit and walk the building with our engineers.</p>
            </div>
            <CtaCall withLabel id="updates-call-btn" />
          </div>
        </div>
      </section>
    </div>
  );
}
