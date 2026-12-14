import { useEffect, useState } from 'react';
import { History, MessageSquarePlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import StarRating from '../../components/shared/StarRating';
import StatusBadge from '../../components/shared/StatusBadge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import { Textarea } from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';
import { getRegistrationsByUser } from '../../services/registrationService';
import { createOrUpdateReview, getMyReviews } from '../../services/reviewService';
import { formatDate } from '../../utils/formatDate';

export default function ParticipantHistoryPage() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user } = useAuth();
  const { toast } = useToast();

  const [historyRegs, setHistoryRegs] = useState([]);
  const [myReviews, setMyReviews] = useState({});
  const [loading, setLoading] = useState(true);

  const [reviewTarget, setReviewTarget] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [commentError, setCommentError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = () => {
    if (!user?.id) return;
    setLoading(true);
    Promise.all([getRegistrationsByUser(user.id), getMyReviews()])
      .then(([regs, allReviews]) => {
        const today = new Date().toISOString().slice(0, 10);
        const past = regs.filter(
          (r) =>
            r.event?.status === 'completed' ||
            (r.event?.event_date && r.event.event_date < today) ||
            r.attendance === 'present'
        );
        setHistoryRegs(past);

        const reviewMap = {};
        for (const rv of allReviews) {
          if (rv.user_id === user.id) {
            reviewMap[rv.event_id] = rv;
          }
        }
        setMyReviews(reviewMap);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [user?.id]);

  const openReviewModal = (reg) => {
    const existing = myReviews[reg.event_id];
    setReviewTarget(reg);
    setRating(existing ? existing.rating : 5);
    setComment(existing ? existing.comment : '');
    setCommentError('');
  };

  const handleSaveReview = async () => {
    if (!comment.trim() || comment.trim().length < 5) {
      setCommentError(t('validation.minLength', { min: 5 }));
      return;
    }
    setSaving(true);
    try {
      await createOrUpdateReview({
        user_id: user.id,
        event_id: reviewTarget.event_id,
        rating,
        comment,
      });
      toast.success(t('participant.reviewSaved'));
      setReviewTarget(null);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, t('errors.generic')));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">{t('participant.historyPageTitle')}</h1>
        <p className="mt-1 text-sm text-slate-600">{t('participant.historyPageDesc')}</p>
      </div>

      {loading ? (
        <TableSkeleton rows={3} cols={4} />
      ) : historyRegs.length === 0 ? (
        <EmptyState icon={History} title={t('common.noData')} />
      ) : (
        <div className="space-y-4">
          {historyRegs.map((reg) => {
            const existingReview = myReviews[reg.event_id];
            return (
              <Card key={reg.id} className="space-y-3">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <div className="mb-1.5 flex flex-wrap gap-2">
                      <StatusBadge status={reg.attendance} type="attendance" />
                      {reg.certificate && (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                          {reg.certificate.certificate_number}
                        </span>
                      )}
                    </div>
                    <Link
                      to={`/events/${reg.event?.id}`}
                      className="text-base font-bold text-slate-900 hover:text-academic-700"
                    >
                      {reg.event?.title}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {formatDate(reg.event?.event_date, language)} · {reg.event?.location}
                    </p>
                  </div>

                  {reg.attendance === 'present' && (
                    <Button
                      size="sm"
                      variant={existingReview ? 'secondary' : 'primary'}
                      onClick={() => openReviewModal(reg)}
                    >
                      <MessageSquarePlus className="h-4 w-4" />
                      {existingReview ? t('participant.editReview') : t('participant.giveReview')}
                    </Button>
                  )}
                </div>

                {existingReview && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <div className="flex items-center gap-2">
                      <StarRating value={existingReview.rating} readOnly size="sm" />
                      <span className="text-xs font-bold text-slate-700">
                        ({existingReview.rating}/5)
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-700">{existingReview.comment}</p>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title={t('participant.giveReview')}
        subtitle={reviewTarget?.event?.title}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setReviewTarget(null)}>
              {t('common.cancel')}
            </Button>
            <Button loading={saving} onClick={handleSaveReview}>
              {t('common.save')}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              {t('participant.ratingLabel')}
            </label>
            <StarRating value={rating} onChange={setRating} size="lg" />
          </div>
          <Textarea
            label={t('participant.commentLabel')}
            rows={4}
            value={comment}
            onChange={(e) => {
              setComment(e.target.value);
              setCommentError('');
            }}
            error={commentError}
            required
          />
        </div>
      </Modal>
    </div>
  );
}
