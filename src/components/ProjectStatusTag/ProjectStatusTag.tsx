import { CalendarClock, KeyRound, CheckCircle2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ProjectStatus } from '../../data/projects';
import { STATUS_LABELS } from '../../data/projects';
import './ProjectStatusTag.css';

const ICONS: Record<ProjectStatus, LucideIcon> = {
  'upcoming':  CalendarClock,
  'available': KeyRound,
  'sold-out':  CheckCircle2,
};

interface ProjectStatusTagProps {
  status: ProjectStatus;
  /** 'sm' for cards, 'md' for the detail hero. */
  size?: 'sm' | 'md';
  /** Use the on-image treatment (adds a subtle ring for legibility over photos). */
  onImage?: boolean;
  className?: string;
}

/**
 * The single source of truth for how a project's sales status is presented,
 * so cards, detail heroes and filters can never drift apart.
 */
export default function ProjectStatusTag({
  status,
  size = 'sm',
  onImage = false,
  className = '',
}: ProjectStatusTagProps) {
  const Icon = ICONS[status];

  return (
    <span
      className={`status-tag status-tag--${status} status-tag--${size} ${onImage ? 'status-tag--on-image' : ''} ${className}`}
    >
      <Icon size={size === 'md' ? 15 : 13} />
      {STATUS_LABELS[status]}
    </span>
  );
}
