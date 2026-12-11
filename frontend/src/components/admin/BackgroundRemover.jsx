import { useEffect, useState, useCallback, useRef } from 'react';
import { Sparkles, RotateCcw, Check, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { removeImageBackground } from '../../services/backgroundRemovalService';
import Button from '../common/Button';
import Modal from '../common/Modal';

/**
 * Sequential queue-based background remover modal for admin product photos.
 * Processes one image at a time so mobile devices do not run out of memory.
 */
const BackgroundRemover = ({
  isOpen,
  files = [],
  categoryColor = '#FAF5EF',
  onComplete,
  onCancel,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [removeEnabled, setRemoveEnabled] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState({ percent: 0, stage: '', isModelDownload: false });
  const [error, setError] = useState('');
  const [originalUrl, setOriginalUrl] = useState('');
  const [afterUrl, setAfterUrl] = useState('');
  const [afterBlob, setAfterBlob] = useState(null);
  const [results, setResults] = useState([]);

  const runIdRef = useRef(0);

  const currentFile = files[currentIndex] || null;

  const cleanupUrls = useCallback((orig, aft) => {
    if (orig) URL.revokeObjectURL(orig);
    if (aft) URL.revokeObjectURL(aft);
  }, []);

  const processCurrentFile = useCallback(
    async (file, shouldRemove) => {
      if (!file) return;
      const runId = ++runIdRef.current;

      setError('');
      setAfterBlob(null);
      setAfterUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return '';
      });

      if (!shouldRemove) {
        setProcessing(false);
        setProgress({ percent: 100, stage: 'Using original image', isModelDownload: false });
        return;
      }

      setProcessing(true);
      setProgress({
        percent: 5,
        stage: 'Preparing AI model (first time only, may take a minute)…',
        isModelDownload: true,
      });

      try {
        const pngBlob = await removeImageBackground(file, (info) => {
          if (runId !== runIdRef.current) return;
          setProgress(info);
        });

        if (runId !== runIdRef.current) return;
        const url = URL.createObjectURL(pngBlob);
        setAfterBlob(pngBlob);
        setAfterUrl(url);
      } catch (err) {
        if (runId !== runIdRef.current) return;
        setError(
          err?.message ||
            'Could not remove background on this device. You can safely keep the original photo.'
        );
      } finally {
        if (runId === runIdRef.current) {
          setProcessing(false);
        }
      }
    },
    []
  );

  // Reset queue when modal opens with new files
  useEffect(() => {
    if (!isOpen || !files.length) return;
    setCurrentIndex(0);
    setResults([]);
    setRemoveEnabled(true);
  }, [isOpen, files]);

  // Setup preview & trigger processing whenever currentIndex changes
  useEffect(() => {
    if (!isOpen || !currentFile) return;
    const orig = URL.createObjectURL(currentFile);
    setOriginalUrl(orig);
    processCurrentFile(currentFile, removeEnabled);

    return () => {
      runIdRef.current += 1;
      cleanupUrls(orig, '');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, currentIndex, currentFile]);

  const handleToggleRemove = (checked) => {
    setRemoveEnabled(checked);
    processCurrentFile(currentFile, checked);
  };

  const advanceQueue = (chosenFile, isBackgroundRemoved) => {
    const nextResults = [...results, { file: chosenFile, isBackgroundRemoved }];
    if (currentIndex + 1 < files.length) {
      setResults(nextResults);
      setCurrentIndex((i) => i + 1);
    } else {
      onComplete(nextResults);
    }
  };

  const handleUseProcessed = () => {
    if (!afterBlob || !currentFile) return;
    const baseName = currentFile.name.replace(/\.[^.]+$/, '');
    const pngFile = new File([afterBlob], `${baseName}-nobg.png`, { type: 'image/png' });
    advanceQueue(pngFile, true);
  };

  const handleKeepOriginal = () => {
    if (!currentFile) return;
    advanceQueue(currentFile, false);
  };

  if (!isOpen || !currentFile) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title={`Prepare Product Photo (${currentIndex + 1} of ${files.length})`}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4">
        {/* Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gold/30 bg-white px-4 py-3">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-maroon">
            <input
              type="checkbox"
              checked={removeEnabled}
              onChange={(e) => handleToggleRemove(e.target.checked)}
              className="h-5 w-5 accent-maroon"
            />
            <Sparkles className="h-4 w-4 text-gold-dark" />
            Remove background automatically
          </label>
          <span className="text-xs text-ink-muted">
            Previewed on selected category colour
          </span>
        </div>

        {/* Progress Bar */}
        {processing && (
          <div className="rounded-xl border border-gold/25 bg-white p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-maroon">
              <span>
                {progress.isModelDownload
                  ? 'Preparing AI model (first time only, may take a minute)…'
                  : progress.stage || 'Removing background…'}
              </span>
              <span>{progress.percent}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-cream-200">
              <div
                className="h-full rounded-full bg-maroon transition-all duration-300"
                style={{ width: `${Math.max(8, progress.percent)}%` }}
              />
            </div>
          </div>
        )}

        {/* Friendly Error */}
        {error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
            <div>
              <p className="font-semibold">Background removal could not complete</p>
              <p className="mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {/* Before / After Side-by-Side Preview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-cream-200 bg-white p-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Before (Original)
            </p>
            <div className="aspect-square overflow-hidden rounded-xl bg-cream-100">
              {originalUrl && (
                <img
                  src={originalUrl}
                  alt="Original product"
                  className="h-full w-full object-contain"
                />
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-gold/40 bg-white p-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-maroon">
              After (On Category Colour)
            </p>
            <div
              className="aspect-square overflow-hidden rounded-xl border border-cream-200 flex items-center justify-center"
              style={{ backgroundColor: categoryColor || '#FAF5EF' }}
            >
              {processing ? (
                <div className="flex flex-col items-center gap-2 text-xs text-ink-muted px-4 text-center">
                  <div className="h-8 w-8 animate-spin rounded-full border-3 border-gold/40 border-t-maroon" />
                  <span>Processing...</span>
                </div>
              ) : afterUrl && removeEnabled ? (
                <img
                  src={afterUrl}
                  alt="Background removed"
                  className="h-full w-full object-contain p-2"
                />
              ) : (
                <img
                  src={originalUrl}
                  alt="Original fallback"
                  className="h-full w-full object-contain"
                />
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
          {removeEnabled && !processing && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => processCurrentFile(currentFile, true)}
            >
              <RotateCcw className="h-4 w-4" />
              Retry
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            onClick={handleKeepOriginal}
            disabled={processing}
          >
            <ImageIcon className="h-4 w-4" />
            Keep original
          </Button>

          {removeEnabled && afterBlob && !processing && (
            <Button type="button" variant="primary" onClick={handleUseProcessed}>
              <Check className="h-4 w-4" />
              Use this
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default BackgroundRemover;
