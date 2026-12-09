import { ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import Button from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';

export default function ForbiddenPage() {
  const { t } = useTranslation();
  const { user } = useAuth();

  const dashboardPath =
    user?.role === 'admin' ? '/admin/dashboard' : '/participant/dashboard';

  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-100 text-red-600">
        <ShieldAlert className="h-8 w-8" />
      </div>
      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
        {t('errors.forbiddenTitle')}
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">{t('errors.forbiddenDesc')}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/">
          <Button variant="secondary">{t('errors.goHome')}</Button>
        </Link>
        {user && (
          <Link to={dashboardPath}>
            <Button variant="primary">{t('errors.goDashboard')}</Button>
          </Link>
        )}
      </div>
    </div>
  );
}
