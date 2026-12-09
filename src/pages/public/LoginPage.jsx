import { useState } from 'react';
import { Lock, LogIn, Mail, Shield, User } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import BrandLogo from '../../components/shared/BrandLogo';
import LanguageSwitcher from '../../components/shared/LanguageSwitcher';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { EMAIL_REGEX } from '../../utils/validators';

export default function LoginPage() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: { email: '', password: '' },
  });

  const fillDemo = (role) => {
    setServerError('');
    if (role === 'admin') {
      setValue('email', 'admin@fst.ac.id', { shouldValidate: true });
      setValue('password', 'admin123', { shouldValidate: true });
    } else {
      setValue('email', 'peserta@fst.ac.id', { shouldValidate: true });
      setValue('password', 'peserta123', { shouldValidate: true });
    }
  };

  const onSubmit = async (values) => {
    setServerError('');
    setSubmitting(true);
    try {
      const loggedUser = await login(values.email, values.password);
      toast.success(t('auth.loginSuccess'));
      const redirectTo =
        location.state?.from ||
        (loggedUser.role === 'admin' ? '/admin/dashboard' : '/participant/dashboard');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      if (err.message === 'ACCOUNT_INACTIVE') {
        setServerError(t('auth.accountInactive'));
      } else {
        setServerError(t('auth.invalidCredentials'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-slate-50 via-academic-50/40 to-slate-100">
      <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo to="/" />
          <LanguageSwitcher />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md space-y-5">
          <Card padding="p-6 sm:p-8">
            <div className="mb-6 text-center">
              <h1 className="text-2xl font-extrabold text-slate-900">{t('auth.loginTitle')}</h1>
              <p className="mt-1.5 text-sm text-slate-500">{t('auth.loginSubtitle')}</p>
            </div>

            {serverError && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
              >
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <Input
                label={t('auth.email')}
                type="email"
                leftIcon={Mail}
                placeholder="nama@fst.ac.id"
                required
                error={errors.email?.message}
                {...register('email', {
                  required: t('validation.required'),
                  pattern: { value: EMAIL_REGEX, message: t('validation.email') },
                })}
              />

              <Input
                label={t('auth.password')}
                type="password"
                leftIcon={Lock}
                placeholder="••••••••"
                required
                error={errors.password?.message}
                {...register('password', {
                  required: t('validation.required'),
                  minLength: { value: 6, message: t('validation.minLength', { min: 6 }) },
                })}
              />

              <Button type="submit" className="w-full" size="lg" loading={submitting}>
                <LogIn className="h-4 w-4" />
                {t('auth.loginBtn')}
              </Button>
            </form>

            {/* Demo Quick Fill */}
            <div className="mt-6 rounded-xl border border-academic-200 bg-academic-50/60 p-4">
              <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-academic-800">
                {t('auth.demoTitle')}
              </p>
              <div className="mb-3 space-y-1 text-xs text-slate-600">
                <p>
                  <strong>Admin:</strong> admin@fst.ac.id / admin123
                </p>
                <p>
                  <strong>{t('roles.peserta')}:</strong> peserta@fst.ac.id / peserta123
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => fillDemo('peserta')}
                >
                  <User className="h-3.5 w-3.5 text-academic-700" />
                  {t('auth.fillParticipantDemo')}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => fillDemo('admin')}
                >
                  <Shield className="h-3.5 w-3.5 text-amber-600" />
                  {t('auth.fillAdminDemo')}
                </Button>
              </div>
            </div>

            <p className="mt-6 text-center text-sm text-slate-600">
              {t('auth.noAccount')}{' '}
              <Link to="/register" className="font-bold text-academic-700 hover:underline">
                {t('nav.register')}
              </Link>
            </p>
          </Card>
        </div>
      </main>
    </div>
  );
}
