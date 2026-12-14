import { useState } from 'react';
import { Building2, IdCard, Lock, Mail, Phone, User, UserPlus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import BrandLogo from '../../components/shared/BrandLogo';
import LanguageSwitcher from '../../components/shared/LanguageSwitcher';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';
import { EMAIL_REGEX, PHONE_REGEX } from '../../utils/validators';

export default function RegisterPage() {
  const { t } = useTranslation();
  const { register: registerAccount } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      nim_nip: '',
      email: '',
      phone: '',
      institution: '',
      password: '',
      confirmPassword: '',
    },
  });

  const passwordValue = watch('password');

  const onSubmit = async (values) => {
    setServerError('');
    setSubmitting(true);
    try {
      await registerAccount(values);
      toast.success(t('auth.registerSuccess'));
      navigate('/participant/dashboard', { replace: true });
    } catch (err) {
      if (err.message === 'EMAIL_EXISTS') {
        setServerError(t('auth.emailExists'));
      } else {
        setServerError(getErrorMessage(err, t('errors.generic')));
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
        <div className="w-full max-w-xl">
          <Card padding="p-6 sm:p-8">
            <div className="mb-6 text-center">
              <h1 className="text-2xl font-extrabold text-slate-900">{t('auth.registerTitle')}</h1>
              <p className="mt-1.5 text-sm text-slate-500">{t('auth.registerSubtitle')}</p>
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
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label={t('auth.name')}
                  leftIcon={User}
                  required
                  error={errors.name?.message}
                  {...register('name', {
                    required: t('validation.required'),
                    minLength: { value: 3, message: t('validation.minLength', { min: 3 }) },
                  })}
                />
                <Input
                  label={t('auth.nimNip')}
                  leftIcon={IdCard}
                  required
                  error={errors.nim_nip?.message}
                  {...register('nim_nip', {
                    required: t('validation.required'),
                    minLength: { value: 5, message: t('validation.minLength', { min: 5 }) },
                  })}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label={t('auth.email')}
                  type="email"
                  leftIcon={Mail}
                  required
                  error={errors.email?.message}
                  {...register('email', {
                    required: t('validation.required'),
                    pattern: { value: EMAIL_REGEX, message: t('validation.email') },
                  })}
                />
                <Input
                  label={t('auth.phone')}
                  leftIcon={Phone}
                  placeholder="081234567890"
                  required
                  error={errors.phone?.message}
                  {...register('phone', {
                    required: t('validation.required'),
                    pattern: { value: PHONE_REGEX, message: t('validation.phone') },
                  })}
                />
              </div>

              <Input
                label={t('auth.institution')}
                leftIcon={Building2}
                placeholder="Fakultas Sains dan Teknologi"
                required
                error={errors.institution?.message}
                {...register('institution', {
                  required: t('validation.required'),
                })}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label={t('auth.password')}
                  type="password"
                  leftIcon={Lock}
                  required
                  error={errors.password?.message}
                  {...register('password', {
                    required: t('validation.required'),
                    minLength: { value: 6, message: t('validation.minLength', { min: 6 }) },
                  })}
                />
                <Input
                  label={t('auth.confirmPassword')}
                  type="password"
                  leftIcon={Lock}
                  required
                  error={errors.confirmPassword?.message}
                  {...register('confirmPassword', {
                    required: t('validation.required'),
                    validate: (val) => val === passwordValue || t('validation.passwordMismatch'),
                  })}
                />
              </div>

              <Button type="submit" className="w-full" size="lg" loading={submitting}>
                <UserPlus className="h-4 w-4" />
                {t('auth.registerBtn')}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              {t('auth.haveAccount')}{' '}
              <Link to="/login" className="font-bold text-academic-700 hover:underline">
                {t('nav.login')}
              </Link>
            </p>
          </Card>
        </div>
      </main>
    </div>
  );
}
