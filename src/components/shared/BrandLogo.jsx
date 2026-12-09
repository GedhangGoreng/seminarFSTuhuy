import { GraduationCap } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

export default function BrandLogo({ to = '/', dark = false }) {
  const { t } = useTranslation();
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 focus-visible:outline-none">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-academic-700 to-academic-900 text-white shadow-sm">
        <GraduationCap className="h-5 w-5" />
      </div>
      <div className="leading-tight">
        <span className={`block text-sm font-extrabold tracking-tight ${dark ? 'text-white' : 'text-slate-900'}`}>
          {t('brand.short')}
        </span>
        <span className={`block text-[11px] font-medium ${dark ? 'text-academic-200' : 'text-slate-500'}`}>
          {t('brand.faculty')}
        </span>
      </div>
    </Link>
  );
}
