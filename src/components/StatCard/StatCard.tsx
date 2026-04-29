import { useEffect, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import * as Icons from 'lucide-react';
import './StatCard.css';

interface StatCardProps {
  value: string;
  label: string;
  icon: string;
  delay?: number;
}

export default function StatCard({ value, label, icon, delay = 0 }: StatCardProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [displayValue, setDisplayValue] = useState('0');
  const ref = useRef<HTMLDivElement>(null);

  // Get icon component dynamically
  const IconComponent: LucideIcon = (Icons as unknown as Record<string, LucideIcon>)[icon] || Icons.Award;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setTimeout(() => setIsVisible(true), delay);
          observer.unobserve(el);
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [delay]);

  useEffect(() => {
    if (!isVisible) return;

    const numericPart = parseInt(value.replace(/[^0-9]/g, ''));
    const suffix = value.replace(/[0-9]/g, '');
    
    if (isNaN(numericPart)) {
      setDisplayValue(value);
      return;
    }

    let current = 0;
    const duration = 2000;
    const steps = 60;
    const increment = numericPart / steps;
    const stepTime = duration / steps;

    const timer = setInterval(() => {
      current += increment;
      if (current >= numericPart) {
        current = numericPart;
        clearInterval(timer);
      }
      setDisplayValue(Math.floor(current) + suffix);
    }, stepTime);

    return () => clearInterval(timer);
  }, [isVisible, value]);

  return (
    <div ref={ref} className={`stat-card ${isVisible ? 'stat-card--visible' : ''}`}>
      <div className="stat-card__icon">
        <IconComponent size={28} />
      </div>
      <div className="stat-card__value">{isVisible ? displayValue : '0'}</div>
      <div className="stat-card__label">{label}</div>
    </div>
  );
}
