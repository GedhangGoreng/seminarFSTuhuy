import { useEffect, useState } from 'react';
import { Download, Edit3, FileText, Lock, Plus, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import StatusBadge from '../../components/shared/StatusBadge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import EmptyState from '../../components/ui/EmptyState';
import FileUpload from '../../components/ui/FileUpload';
import Input, { Textarea } from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Select from '../../components/ui/Select';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';
import {
  deletePaper,
  downloadPaperFile,
  getPapersByUser,
  submitPaper,
  updatePaper,
} from '../../services/paperService';
import { getRegistrationsByUser } from '../../services/registrationService';
import { formatDateTime } from '../../utils/formatDate';
import { validatePdfFile } from '../../utils/validators';

export default function ParticipantPapersPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { toast } = useToast();

  const [papers, setPapers] = useState([]);
  const [conferenceRegs, setConferenceRegs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPaper, setEditingPaper] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const loadData = () => {
    if (!user?.id) return;
    setLoading(true);
    Promise.all([getPapersByUser(user.id), getRegistrationsByUser(user.id)])
      .then(([paperList, regList]) => {
        setPapers(paperList);
        // Conference category_id === 5 and not rejected
        const confs = regList.filter(
          (r) => r.event?.category_id === 5 && r.status !== 'rejected'
        );
        setConferenceRegs(confs);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [user?.id]);

  const availableRegsForNew = conferenceRegs.filter(
    (r) => !papers.some((p) => p.registration_id === r.id)
  );

  const openCreateModal = () => {
    setEditingPaper(null);
    setPdfFile(null);
    setFileError('');
    reset({
      registration_id: availableRegsForNew[0]?.id ? String(availableRegsForNew[0].id) : '',
      title: '',
      abstract: '',
      keywords: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (paper) => {
    setEditingPaper(paper);
    setPdfFile({ fileName: paper.file_name, file: null });
    setFileError('');
    reset({
      registration_id: String(paper.registration_id),
      title: paper.title,
      abstract: paper.abstract,
      keywords: paper.keywords,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    setFileError('');
    if (!editingPaper && !pdfFile?.file) {
      setFileError(t('validation.fileRequired'));
      return;
    }
    if (!pdfFile?.fileName && !pdfFile?.file) {
      setFileError(t('validation.fileRequired'));
      return;
    }

    setSubmitting(true);
    try {
      if (editingPaper) {
        await updatePaper(editingPaper.id, {
          ...values,
          file: pdfFile?.file || undefined,
        });
        toast.success(t('participant.updatePaper'));
      } else {
        await submitPaper({
          ...values,
          file: pdfFile.file,
        });
        toast.success(t('participant.submitPaper'));
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(
        err.message === 'PAPER_LOCKED'
          ? t('participant.paperLocked')
          : getErrorMessage(err, t('errors.generic'))
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await deletePaper(deleteTarget.id);
      toast.success(t('common.delete'));
      setDeleteTarget(null);
      loadData();
    } catch {
      toast.error(t('errors.generic'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {t('participant.paperPageTitle')}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{t('participant.paperPageDesc')}</p>
        </div>
        <Button
          onClick={openCreateModal}
          disabled={availableRegsForNew.length === 0}
        >
          <Plus className="h-4 w-4" />
          {t('participant.submitPaper')}
        </Button>
      </div>

      {loading ? (
        <TableSkeleton rows={3} cols={4} />
      ) : conferenceRegs.length === 0 ? (
        <EmptyState title={t('participant.noConferenceReg')} />
      ) : papers.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={t('common.noData')}
          action={
            availableRegsForNew.length > 0 && (
              <Button onClick={openCreateModal}>
                <Plus className="h-4 w-4" />
                {t('participant.submitPaper')}
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {papers.map((paper) => {
            const isLocked = paper.status === 'accepted';
            return (
              <Card key={paper.id} className="space-y-3">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={paper.status} />
                      <span className="text-xs font-semibold text-academic-700">
                        {paper.event?.title}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">{paper.title}</h2>
                    <p className="text-xs text-slate-500">
                      <strong>{t('participant.paperKeywords')}:</strong> {paper.keywords} ·{' '}
                      {formatDateTime(paper.uploaded_at)}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        downloadPaperFile(paper.id, paper.file_name).catch((err) =>
                          toast.error(getErrorMessage(err, t('errors.generic')))
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {paper.file_name}
                    </button>

                    {isLocked ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700">
                        <Lock className="h-3.5 w-3.5" />
                        {t('status.accepted')}
                      </span>
                    ) : (
                      <>
                        <Button size="sm" variant="secondary" onClick={() => openEditModal(paper)}>
                          <Edit3 className="h-3.5 w-3.5" />
                          {t('common.edit')}
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => setDeleteTarget(paper)}>
                          <Trash2 className="h-3.5 w-3.5" />
                          {t('common.delete')}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
                <p className="rounded-xl bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-600">
                  {paper.abstract}
                </p>
              </Card>
            );
          })}
        </div>
      )}

      {/* Upload / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingPaper ? t('participant.updatePaper') : t('participant.submitPaper')}
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {!editingPaper && (
            <Select
              label={t('participant.selectConference')}
              required
              error={errors.registration_id?.message}
              options={availableRegsForNew.map((r) => ({
                value: String(r.id),
                label: r.event?.title,
              }))}
              {...register('registration_id', { required: t('validation.required') })}
            />
          )}

          <Input
            label={t('participant.paperTitle')}
            required
            error={errors.title?.message}
            {...register('title', {
              required: t('validation.required'),
              minLength: { value: 5, message: t('validation.minLength', { min: 5 }) },
            })}
          />

          <Textarea
            label={t('participant.paperAbstract')}
            rows={4}
            required
            error={errors.abstract?.message}
            {...register('abstract', {
              required: t('validation.required'),
              minLength: { value: 20, message: t('validation.minLength', { min: 20 }) },
            })}
          />

          <Input
            label={t('participant.paperKeywords')}
            placeholder="AI, Machine Learning, Smart Campus"
            required
            error={errors.keywords?.message}
            {...register('keywords', { required: t('validation.required') })}
          />

          <FileUpload
            label={t('participant.paperFile')}
            accept=".pdf,application/pdf"
            maxMb={5}
            validator={validatePdfFile}
            valueName={pdfFile?.fileName || ''}
            onFileSelect={(res) => {
              setPdfFile(res);
              setFileError('');
            }}
            error={fileError}
            required
            helperText="PDF only, max 5 MB"
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" loading={submitting}>
              {editingPaper ? t('participant.updatePaper') : t('participant.submitPaper')}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        message={`${t('common.delete')} "${deleteTarget?.title}"?`}
        loading={submitting}
      />
    </div>
  );
}
