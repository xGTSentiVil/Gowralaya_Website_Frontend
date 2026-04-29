import type { LucideIcon } from 'lucide-react';
import * as Icons from 'lucide-react';
import './ServiceCard.css';

interface ServiceCardProps {
  title: string;
  description: string;
  icon: string;
  features: string[];
  delay?: number;
}

export default function ServiceCard({ title, description, icon, features }: ServiceCardProps) {
  const IconComponent: LucideIcon = (Icons as unknown as Record<string, LucideIcon>)[icon] || Icons.Wrench;

  return (
    <div className="service-card" id={`service-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <div className="service-card__icon-wrapper">
        <IconComponent size={32} />
      </div>
      <h3 className="service-card__title">{title}</h3>
      <p className="service-card__description">{description}</p>
      <ul className="service-card__features">
        {features.map((feature, i) => (
          <li key={i}>
            <Icons.Check size={14} />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
