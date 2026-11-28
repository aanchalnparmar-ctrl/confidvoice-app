import { GraduationCap, Briefcase, BookOpen, Presentation, Pencil, UserCheck, Send, Handshake, type LucideIcon } from 'lucide-react';
import { ROLES } from '../lib/i18n';

const ICONS: Record<string, LucideIcon> = {
  'graduation-cap': GraduationCap,
  briefcase: Briefcase,
  'book-open': BookOpen,
  presentation: Presentation,
  pencil: Pencil,
  'user-check': UserCheck,
  send: Send,
  handshake: Handshake,
};

interface Props {
  role: string;
  scenario: string;
  onRoleChange: (role: string) => void;
  onScenarioChange: (id: string) => void;
}

export default function ScenarioSelector({ role, scenario, onRoleChange, onScenarioChange }: Props) {
  const active = ROLES.find((r) => r.id === role) ?? ROLES[0];

  return (
    <section aria-label="Choose your practice scenario" className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        {ROLES.map((r) => {
          const Icon = ICONS[r.icon];
          const selected = r.id === role;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                onRoleChange(r.id);
                onScenarioChange(r.scenarios[0].id);
              }}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-all ${
                selected
                  ? 'border-teal-600 bg-teal-600 text-white shadow-sm'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-teal-400 hover:text-teal-700'
              }`}
            >
              <Icon className="h-4 w-4" />
              {r.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {active.scenarios.map((s) => {
          const Icon = ICONS[s.icon];
          const selected = s.id === scenario;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onScenarioChange(s.id)}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                selected
                  ? 'border-teal-600 bg-teal-50 text-teal-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {s.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
