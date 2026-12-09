import { useTranslation } from 'react-i18next';
import Badge from '../ui/Badge';

const STATUS_VARIANTS = {
  approved: 'success',
  verified: 'success',
  present: 'success',
  published: 'success',
  accepted: 'success',
  active: 'success',
  free: 'primary',
  completed: 'indigo',
  pending: 'warning',
  submitted: 'warning',
  revision: 'warning',
  draft: 'neutral',
  unpaid: 'neutral',
  rejected: 'danger',
  absent: 'danger',
  cancelled: 'danger',
  inactive: 'danger',
};

export default function StatusBadge({ status, type = 'general' }) {
  const { t } = useTranslation();

  let key = status;
  if (type === 'attendance' && status === 'pending') {
    key = 'pendingAttendance';
  }

  return (
    <Badge variant={STATUS_VARIANTS[status] || 'neutral'}>
      {t(`status.${key}`, status)}
    </Badge>
  );
}
