import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useUpdatesFeed } from '../../lib/useUpdatesFeed';
import UpdateCard from '../UpdateCard/UpdateCard';
import './ProjectUpdates.css';

const SHOWN = 3;

/**
 * The newest site updates for one project, on that project's page. Renders
 * nothing until the project has at least one post.
 */
export default function ProjectUpdates({ projectId, projectName }: { projectId: string; projectName: string }) {
  const { updates } = useUpdatesFeed(projectId, SHOWN);
  if (!updates?.length) return null;

  return (
    <section className="project-updates" aria-labelledby="project-updates-heading">
      <div className="project-updates__head">
        <div>
          <h2 id="project-updates-heading">Latest from site</h2>
          <p>Recent progress at {projectName}, posted by our team.</p>
        </div>
        <Link to={`/updates/${projectId}`} className="project-updates__all">
          All updates <ArrowRight size={16} />
        </Link>
      </div>
      <div className="gold-line" style={{ margin: '0 0 24px' }} />
      <div className="project-updates__list">
        {updates.slice(0, SHOWN).map((u) => (
          <UpdateCard key={u.id} update={u} showProject={false} />
        ))}
      </div>
    </section>
  );
}
