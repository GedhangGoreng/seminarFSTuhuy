import { FileQuestion } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import Button from '../../components/ui/Button';

export default function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-academic-100 text-academic-700">
        <FileQuestion className="h-8 w-8" />
      </div>
      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
        {t('errors.notFoundTitle')}
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">{t('errors.notFoundDesc')}</p>
      <Link to="/" className="mt-6">
        <Button>{t('errors.goHome')}</Button>
      </Link>
    </div>
  );
}
