import { useRef, useState } from 'react';
import { FileText, Upload, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { readFileAsDataURL } from '../../utils/validators';

export default function FileUpload({
  label,
  accept = '.pdf,image/*',
  maxMb = 5,
  validator,
  valueName = '',
  onFileSelect,
  error: externalError,
  required = false,
  helperText,
}) {
  const { t } = useTranslation();
  const inputRef = useRef(null);
  const [localError, setLocalError] = useState('');
  const [selectedName, setSelectedName] = useState(valueName);

  const handleChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLocalError('');

    if (validator) {
      const check = validator(file, maxMb);
      if (!check.valid) {
        setLocalError(t(check.errorKey, check.params));
        e.target.value = '';
        return;
      }
    } else if (file.size > maxMb * 1024 * 1024) {
      setLocalError(t('validation.fileTooLarge', { max: maxMb }));
      e.target.value = '';
      return;
    }

    try {
      const dataUrl = await readFileAsDataURL(file);
      setSelectedName(file.name);
      onFileSelect?.({ file, fileName: file.name, dataUrl });
    } catch {
      setLocalError(t('errors.generic'));
    }
  };

  const handleClear = () => {
    setSelectedName('');
    setLocalError('');
    if (inputRef.current) inputRef.current.value = '';
    onFileSelect?.(null);
  };

  const displayError = externalError || localError;
  const shownName = selectedName || valueName;

  return (
    <div className="w-full">
      {label && (
        <label className="mb-1.5 block text-sm font-semibold text-slate-700">
          {label}
          {required && <span className="ml-1 text-red-500">*</span>}
        </label>
      )}

      <div
        className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
          displayError
            ? 'border-red-300 bg-red-50/40'
            : 'border-slate-300 bg-slate-50/60 hover:border-academic-400 hover:bg-academic-50/30'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleChange}
          className="hidden"
          id={`upload-${label}`}
        />

        {shownName ? (
          <div className="flex w-full items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-left">
            <div className="flex min-w-0 items-center gap-2.5">
              <FileText className="h-5 w-5 shrink-0 text-academic-600" />
              <span className="truncate text-sm font-medium text-slate-800">{shownName}</span>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="rounded-md px-2 py-1 text-xs font-semibold text-academic-700 hover:bg-academic-50"
              >
                {t('common.edit')}
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                aria-label={t('common.delete')}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex flex-col items-center gap-2 text-slate-600"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-academic-100 text-academic-700">
              <Upload className="h-5 w-5" />
            </div>
            <span className="text-sm font-semibold text-academic-700">
              {t('common.upload')}
            </span>
            {helperText && <span className="text-xs text-slate-500">{helperText}</span>}
          </button>
        )}
      </div>

      {displayError && <p className="mt-1.5 text-xs font-medium text-red-600">{displayError}</p>}
    </div>
  );
}
