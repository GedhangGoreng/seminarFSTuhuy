import { useEffect, useState } from 'react';
import { Edit3, Link2, Plus, Search, Trash2, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import FileUpload from '../../components/ui/FileUpload';
import Input, { Textarea } from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Select from '../../components/ui/Select';
import Table from '../../components/ui/Table';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';
import { getEvents } from '../../services/eventService';
import {
  assignSpeakerToEvent,
  createSpeaker,
  deleteSpeaker,
  getSpeakers,
  removeSpeakerFromEvent,
  updateSpeaker,
} from '../../services/speakerService';

export default function AdminSpeakersPage() {
  const { t } = useTranslation();
  const { toast } = useToast();

  const [speakers, setSpeakers] = useState([]);
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [photoData, setPhotoData] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [assignModalSpeaker, setAssignModalSpeaker] = useState(null);
  const [assignEventId, setAssignEventId] = useState('');
  const [assignRole, setAssignRole] = useState('narasumber');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const loadData = () => {
    setLoading(true);
    Promise.all([getSpeakers(search), getEvents({ includeAllStatuses: true })])
      .then(([spList, evList]) => {
        setSpeakers(spList);
        setEvents(evList);
        if (!assignEventId && evList.length > 0) setAssignEventId(String(evList[0].id));
        if (assignModalSpeaker) {
          const refreshed = spList.find((s) => s.id === assignModalSpeaker.id);
          setAssignModalSpeaker(refreshed || null);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [search]);

  const openCreate = () => {
    setEditing(null);
    setPhotoData(null);
    reset({ name: '', institution: '', position: '', bio: '' });
    setModalOpen(true);
  };

  const openEdit = (sp) => {
    setEditing(sp);
    setPhotoData(null);
    reset({
      name: sp.name,
      institution: sp.institution,
      position: sp.position,
      bio: sp.bio,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const payload = { ...values, photoFile: photoData?.file || undefined };
      if (editing) await updateSpeaker(editing.id, payload);
      else await createSpeaker(payload);
      toast.success(t('common.save'));
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, t('errors.generic')));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await deleteSpeaker(deleteTarget.id);
      toast.success(t('common.delete'));
      setDeleteTarget(null);
      loadData();
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssign = async () => {
    if (!assignModalSpeaker || !assignEventId) return;
    setSubmitting(true);
    try {
      await assignSpeakerToEvent({
        event_id: assignEventId,
        speaker_id: assignModalSpeaker.id,
        role: assignRole,
      });
      toast.success(t('common.save'));
      loadData();
    } catch {
      toast.warning('Sudah ditugaskan pada kegiatan & peran yang sama.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveAssignment = async (assignmentId) => {
    await removeSpeakerFromEvent(assignmentId);
    toast.success(t('common.delete'));
    loadData();
  };

  const columns = [
    {
      key: 'name',
      label: t('admin.speakerName'),
      render: (r) => (
        <div className="flex items-center gap-3">
          <img src={r.photo} alt={r.name} className="h-11 w-11 shrink-0 rounded-xl object-cover" />
          <div>
            <p className="font-bold text-slate-900">{r.name}</p>
            <p className="text-xs text-slate-500">{r.position}</p>
          </div>
        </div>
      ),
    },
    { key: 'institution', label: t('admin.speakerInstitution') },
    {
      key: 'events',
      label: t('nav.events'),
      render: (r) => <Badge variant="primary">{r.events?.length || 0}</Badge>,
    },
    {
      key: 'actions',
      label: t('common.actions'),
      render: (r) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <Button size="sm" variant="outlinePrimary" onClick={() => setAssignModalSpeaker(r)}>
            <Link2 className="h-3.5 w-3.5" />
            {t('admin.assignSpeaker')}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => openEdit(r)}>
            <Edit3 className="h-3.5 w-3.5" />
          </Button>
          <Button size="sm" variant="danger" onClick={() => setDeleteTarget(r)}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-extrabold text-slate-900">{t('nav.manageSpeakers')}</h1>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          {t('common.create')}
        </Button>
      </div>

      <div className="max-w-md">
        <Input
          leftIcon={Search}
          placeholder={t('common.search')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Table columns={columns} data={speakers} loading={loading} />

      {/* Speaker CRUD Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t('common.edit') : t('common.create')}
        size="md"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label={t('admin.speakerName')}
            required
            error={errors.name?.message}
            {...register('name', { required: t('validation.required') })}
          />
          <Input
            label={t('admin.speakerInstitution')}
            required
            error={errors.institution?.message}
            {...register('institution', { required: t('validation.required') })}
          />
          <Input
            label={t('admin.speakerPosition')}
            required
            error={errors.position?.message}
            {...register('position', { required: t('validation.required') })}
          />
          <Textarea
            label={t('admin.speakerBio')}
            rows={3}
            required
            error={errors.bio?.message}
            {...register('bio', { required: t('validation.required') })}
          />
          <FileUpload
            label={t('admin.speakerPhoto')}
            accept="image/*"
            maxMb={3}
            valueName={photoData?.fileName || ''}
            onFileSelect={setPhotoData}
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

      {/* Assign Speaker to Event Modal */}
      <Modal
        isOpen={Boolean(assignModalSpeaker)}
        onClose={() => setAssignModalSpeaker(null)}
        title={t('admin.assignSpeaker')}
        subtitle={assignModalSpeaker?.name}
        size="lg"
      >
        {assignModalSpeaker && (
          <div className="space-y-5">
            <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-12">
              <div className="sm:col-span-6">
                <Select
                  label={t('nav.events')}
                  value={assignEventId}
                  onChange={(e) => setAssignEventId(e.target.value)}
                  options={events.map((e) => ({ value: String(e.id), label: e.title }))}
                />
              </div>
              <div className="sm:col-span-4">
                <Select
                  label={t('admin.assignmentRole')}
                  value={assignRole}
                  onChange={(e) => setAssignRole(e.target.value)}
                  options={[
                    { value: 'narasumber', label: t('roles.narasumber') },
                    { value: 'moderator', label: t('roles.moderator') },
                    { value: 'panitia', label: t('roles.panitia') },
                  ]}
                />
              </div>
              <div className="flex items-end sm:col-span-2">
                <Button className="w-full" onClick={handleAssign} loading={submitting}>
                  {t('common.add')}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              {assignModalSpeaker.events?.length === 0 ? (
                <p className="text-sm text-slate-500">{t('common.noData')}</p>
              ) : (
                assignModalSpeaker.events.map((asg) => (
                  <div
                    key={asg.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">{asg.event.title}</p>
                      <Badge variant="primary" className="mt-1">
                        {t(`roles.${asg.role}`)}
                      </Badge>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveAssignment(asg.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      aria-label={t('common.delete')}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        message={t('admin.confirmDeleteSpeaker')}
        loading={submitting}
      />
    </div>
  );
}
