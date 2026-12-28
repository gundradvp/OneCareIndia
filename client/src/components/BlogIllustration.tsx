import {
  Plane,
  ShieldCheck,
  FileSpreadsheet,
  HeartPulse,
  Bone,
  Microscope,
  Activity,
  Leaf,
} from 'lucide-react';
import type { BlogPost } from '../data/blogsCatalog';

const THEME_STYLES: Record<
  BlogPost['theme'],
  { bg: string; badge: string; iconColor: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  sky: { bg: 'from-sky-500 to-cyan-600', badge: 'bg-sky-100 text-sky-800', iconColor: 'text-sky-600', Icon: Plane },
  emerald: { bg: 'from-emerald-500 to-teal-600', badge: 'bg-emerald-100 text-emerald-800', iconColor: 'text-emerald-600', Icon: ShieldCheck },
  amber: { bg: 'from-amber-500 to-orange-500', badge: 'bg-amber-100 text-amber-800', iconColor: 'text-amber-600', Icon: FileSpreadsheet },
  rose: { bg: 'from-rose-500 to-pink-600', badge: 'bg-rose-100 text-rose-800', iconColor: 'text-rose-600', Icon: HeartPulse },
  indigo: { bg: 'from-indigo-500 to-blue-600', badge: 'bg-indigo-100 text-indigo-800', iconColor: 'text-indigo-600', Icon: Bone },
  purple: { bg: 'from-purple-500 to-fuchsia-600', badge: 'bg-purple-100 text-purple-800', iconColor: 'text-purple-600', Icon: Microscope },
  teal: { bg: 'from-teal-500 to-emerald-600', badge: 'bg-teal-100 text-teal-800', iconColor: 'text-teal-600', Icon: Activity },
  lime: { bg: 'from-lime-500 to-emerald-600', badge: 'bg-lime-100 text-lime-800', iconColor: 'text-lime-700', Icon: Leaf },
};

export function BlogIllustration({ theme, category }: { theme: BlogPost['theme']; category: string }) {
  const style = THEME_STYLES[theme];
  const Icon = style.Icon;

  return (
    <div className={`relative h-40 w-full bg-gradient-to-br ${style.bg} overflow-hidden flex items-center justify-center`}>
      {/* Decorative geometric rings (100% copyright-free SVG/CSS art) */}
      <svg
        className="absolute inset-0 w-full h-full opacity-20"
        viewBox="0 0 400 200"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="340" cy="40" r="90" stroke="white" strokeWidth="2" />
        <circle cx="60" cy="170" r="70" stroke="white" strokeWidth="2" />
        <path d="M0 140 Q 120 90 240 130 T 400 100" stroke="white" strokeWidth="2" />
      </svg>

      <div className="relative z-10 w-16 h-16 rounded-2xl bg-white/95 shadow-md flex items-center justify-center">
        <Icon className={`w-8 h-8 ${style.iconColor}`} />
      </div>

      <span className={`absolute top-3 left-3 text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-xs ${style.badge}`}>
        {category}
      </span>
    </div>
  );
}
