import { useState } from 'react';
import { Building2, IdCard, KeyRound, Mail, Phone, Save, User } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import * as authService from '../../services/authService';
import { PHONE_REGEX } from '../../utils/validators';

export default function ParticipantProfilePage() {
  const { t } = useTranslation();
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const profileForm = useForm({
    defaultValues: {
      name: user?.name || '',
      nim_nip: user?.nim_nip || '',
      phone: user?.phone || '',
      institution: user?.institution || '',
    },
  });

  const passwordForm = useForm({
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: '',
    },
  });

  const newPassValue = passwordForm.watch('newPassword');

  const onSaveProfile = async (values) => {
    setSavingProfile(true);
    try {
      await authService.updateProfile(user.id, values);
      await refreshUser();
      toast.success(t('participant.profileUpdated'));
    } catch {
      toast.error(t('errors.generic'));
    } finally {
      setSavingProfile(false);
    }
  };

  const onChangePassword = async (values) => {
    setSavingPassword(true);
    try {
      await authService.changePassword(user.id, values.currentPassword, values.newPassword);
      toast.success(t('participant.passwordChanged'));
      passwordForm.reset();
    } catch (err) {
      if (err.message === 'WRONG_CURRENT_PASSWORD') {
        passwordForm.setError('currentPassword', { message: t('auth.invalidCredentials') });
      } else {
        toast.error(t('errors.generic'));
      }
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">{t('participant.profilePageTitle')}</h1>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Personal Information */}
        <Card>
          <h2 className="mb-4 text-base font-bold text-slate-900">{t('participant.profileInfo')}</h2>
          <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="space-y-4">
            <Input
              label={t('auth.email')}
              leftIcon={Mail}
              value={user?.email || ''}
              disabled
            />
            <Input
              label={t('auth.name')}
              leftIcon={User}
              required
              error={profileForm.formState.errors.name?.message}
              {...profileForm.register('name', {
                required: t('validation.required'),
              })}
            />
            <Input
              label={t('auth.nimNip')}
              leftIcon={IdCard}
              required
              error={profileForm.formState.errors.nim_nip?.message}
              {...profileForm.register('nim_nip', {
                required: t('validation.required'),
              })}
            />
            <Input
              label={t('auth.phone')}
              leftIcon={Phone}
              required
              error={profileForm.formState.errors.phone?.message}
              {...profileForm.register('phone', {
                required: t('validation.required'),
                pattern: { value: PHONE_REGEX, message: t('validation.phone') },
              })}
            />
            <Input
              label={t('auth.institution')}
              leftIcon={Building2}
              required
              error={profileForm.formState.errors.institution?.message}
              {...profileForm.register('institution', {
                required: t('validation.required'),
              })}
            />
            <Button type="submit" loading={savingProfile}>
              <Save className="h-4 w-4" />
              {t('common.save')}
            </Button>
          </form>
        </Card>

        {/* Change Password */}
        <Card>
          <h2 className="mb-4 text-base font-bold text-slate-900">
            {t('participant.changePassword')}
          </h2>
          <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="space-y-4">
            <Input
              label={t('participant.currentPassword')}
              type="password"
              leftIcon={KeyRound}
              required
              error={passwordForm.formState.errors.currentPassword?.message}
              {...passwordForm.register('currentPassword', {
                required: t('validation.required'),
              })}
            />
            <Input
              label={t('participant.newPassword')}
              type="password"
              leftIcon={KeyRound}
              required
              error={passwordForm.formState.errors.newPassword?.message}
              {...passwordForm.register('newPassword', {
                required: t('validation.required'),
                minLength: { value: 6, message: t('validation.minLength', { min: 6 }) },
              })}
            />
            <Input
              label={t('participant.confirmNewPassword')}
              type="password"
              leftIcon={KeyRound}
              required
              error={passwordForm.formState.errors.confirmNewPassword?.message}
              {...passwordForm.register('confirmNewPassword', {
                required: t('validation.required'),
                validate: (val) => val === newPassValue || t('validation.passwordMismatch'),
              })}
            />
            <Button type="submit" variant="secondary" loading={savingPassword}>
              <KeyRound className="h-4 w-4" />
              {t('participant.changePassword')}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
