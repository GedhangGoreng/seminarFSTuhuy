import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Clock, Edit3, Plus, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import EmptyState from '../../components/ui/EmptyState';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Select from '../../components/ui/Select';
import { useToast } from '../../context/ToastContext';
import {
  deleteSchedule,
  getEvents,
  getSchedulesByEvent,
  reorderSchedules,
  saveSchedule,
} from '../../services/eventService';
import { getSpeakers } from '../../services/speakerService';
import { formatTimeRange } from '../../utils/formatDate';

export default function AdminSchedulesPage() {
  const { t } = useTranslation();
  const { toast } = useToast();

  const [events, setEvents] = useState([]);
  const [speakers, setSpeakers] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    Promise.all([getEvents({ includeAllStatuses: true }), getSpeakers()]).then(
      ([evList, spList]) => {
        setEvents(evList);
        setSpeakers(spList);
        if (evList.length > 0) setSelectedEventId(String(evList[0].id));
      }
    );
  }, []);

  const loadSchedules = (evId) => {
    if (!evId) return;
    setLoading(true);
    getSchedulesByEvent(evId)
      .then(setSchedules)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (selectedEventId) loadSchedules(selectedEventId);
  }, [selectedEventId]);

  const openCreate = () => {
    setEditing(null);
    reset({
      start_time: '09:00',
      end_time: '10:30',
      session_title: '',
      speaker_id: speakers[0]?.id ? String(speakers[0].id) : '',
      moderator_id: '',
    });
    setModalOpen(true);
  };

  const openEdit = (sch) => {
    setEditing(sch);
    reset({
      start_time: sch.start_time,
      end_time: sch.end_time,
      session_title: sch.session_title,
      speaker_id: sch.speaker_id ? String(sch.speaker_id) : '',
      moderator_id: sch.moderator_id ? String(sch.moderator_id) : '',
    });
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      await saveSchedule({
        ...values,
        id: editing?.id,
        event_id: selectedEventId,
      });
      toast.success(t('common.save'));
      setModalOpen(false);
      loadSchedules(selectedEventId);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await deleteSchedule(deleteTarget.id);
      toast.success(t('common.delete'));
      setDeleteTarget(null);
      loadSchedules(selectedEventId);
    } finally {
      setSubmitting(false);
    }
  };

  const moveItem = async (index, direction) => {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= schedules.length) return;
    const reordered = [...schedules];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(nextIdx, 0, moved);
    setSchedules(reordered);
    await reorderSchedules(
      selectedEventId,
      reordered.map((s) => s.id)
    );
    loadSchedules(selectedEventId);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-extrabold text-slate-900">{t('nav.manageSchedules')}</h1>
        <Button onClick={openCreate} disabled={!selectedEventId}>
          <Plus className="h-4 w-4" />
          {t('common.create')}
        </Button>
      </div>

      <Card className="max-w-xl">
        <Select
          label={t('admin.scheduleEventSelect')}
          value={selectedEventId}
          onChange={(e) => setSelectedEventId(e.target.value)}
          options={events.map((ev) => ({ value: String(ev.id), label: ev.title }))}
        />
      </Card>

      {loading ? (
        <Card>
          <p className="text-sm text-slate-500">{t('common.loading')}</p>
        </Card>
      ) : schedules.length === 0 ? (
        <EmptyState icon={Clock} title={t('public.noSchedulesYet')} />
      ) : (
        <div className="space-y-3">
          {schedules.map((sch, idx) => (
            <Card
              key={sch.id}
              className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-academic-700 text-xs font-bold text-white">
                  {idx + 1}
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-900">{sch.session_title}</p>
                  <p className="text-xs font-semibold text-academic-700">
                    {formatTimeRange(sch.start_time, sch.end_time)}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-x-4 text-xs text-slate-600">
                    {sch.speaker && (
                      <span>
                        {t('admin.sessionSpeaker')}: <strong>{sch.speaker.name}</strong>
                      </span>
                    )}
                    {sch.moderator && (
                      <span>
                        {t('admin.sessionModerator')}: <strong>{sch.moderator.name}</strong>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={idx === 0}
                  onClick={() => moveItem(idx, -1)}
                  title={t('admin.moveUp')}
                >
                  <ArrowUp className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={idx === schedules.length - 1}
                  onClick={() => moveItem(idx, 1)}
                  title={t('admin.moveDown')}
                >
                  <ArrowDown className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="secondary" onClick={() => openEdit(sch)}>
                  <Edit3 className="h-3.5 w-3.5" />
                </Button>
                <Button size="sm" variant="danger" onClick={() => setDeleteTarget(sch)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t('common.edit') : t('common.create')}
        size="md"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label={t('admin.sessionTitle')}
            required
            error={errors.session_title?.message}
            {...register('session_title', { required: t('validation.required') })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label={t('admin.startTime')}
              type="time"
              required
              {...register('start_time', { required: t('validation.required') })}
            />
            <Input
              label={t('admin.endTime')}
              type="time"
              required
              {...register('end_time', { required: t('validation.required') })}
            />
          </div>
          <Select
            label={t('admin.sessionSpeaker')}
            placeholder={`-- ${t('common.all')} --`}
            options={speakers.map((s) => ({ value: String(s.id), label: s.name }))}
            {...register('speaker_id')}
          />
          <Select
            label={t('admin.sessionModerator')}
            placeholder={`-- ${t('common.all')} --`}
            options={speakers.map((s) => ({ value: String(s.id), label: s.name }))}
            {...register('moderator_id')}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" loading={submitting}>
              {t('common.save')}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        message={`${t('common.delete')} "${deleteTarget?.session_title}"?`}
        loading={submitting}
      />
    </div>
  );
}
