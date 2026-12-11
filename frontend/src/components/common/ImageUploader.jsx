import { useRef } from 'react';
import { UploadCloud, X, Camera, Sparkles } from 'lucide-react';

const ImageUploader = ({
  existingImages = [],
  newFiles = [],
  onAddFiles,
  onRemoveExisting,
  onRemoveNew,
  onRemoveBackgroundExisting,
  backgroundColor = '#FAF5EF',
  multiple = true,
  label = 'Product Photos',
}) => {
  const inputRef = useRef(null);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      onAddFiles(files);
    }
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files || []).filter((f) =>
      f.type.startsWith('image/')
    );
    if (files.length > 0) {
      onAddFiles(multiple ? files : [files[0]]);
    }
  };

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink">{label}</label>
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gold/50 bg-white px-4 py-6 text-center transition-colors hover:border-maroon hover:bg-maroon-50/40"
      >
        <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-maroon-50 text-maroon">
          <UploadCloud className="h-6 w-6" />
        </div>
        <p className="text-sm font-medium text-ink">
          Tap to choose from Gallery / Camera or drag &amp; drop
        </p>
        <p className="mt-1 text-xs text-ink-muted">JPG, PNG, WEBP up to 5MB each</p>
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-cream-100 px-3 py-1 text-xs font-medium text-maroon">
          <Camera className="h-3.5 w-3.5" />
          Mobile Camera &amp; Gallery Ready
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple={multiple}
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {(existingImages.length > 0 || newFiles.length > 0) && (
        <div className="mt-3 grid grid-cols-3 sm:grid-cols-5 gap-3">
          {existingImages.map((img, idx) => (
            <div
              key={img.url + idx}
              className="group relative aspect-square overflow-hidden rounded-xl border border-cream-200"
              style={{ backgroundColor }}
            >
              <img
                src={img.url}
                alt="Uploaded"
                className={`h-full w-full ${img.isBackgroundRemoved ? 'object-contain p-1.5' : 'object-cover'}`}
              />
              {onRemoveExisting && (
                <button
                  type="button"
                  onClick={() => onRemoveExisting(idx)}
                  className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-ink/75 text-white hover:bg-rose-600"
                  aria-label="Remove image"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              {onRemoveBackgroundExisting && !img.isBackgroundRemoved && (
                <button
                  type="button"
                  onClick={() => onRemoveBackgroundExisting(idx)}
                  className="absolute bottom-1.5 left-1.5 right-1.5 flex items-center justify-center gap-1 rounded-lg bg-maroon/90 px-2 py-1 text-[11px] font-semibold text-cream hover:bg-maroon"
                >
                  <Sparkles className="h-3 w-3 text-gold-light" />
                  Remove BG
                </button>
              )}
            </div>
          ))}

          {newFiles.map((file, idx) => {
            const previewUrl = URL.createObjectURL(file);
            return (
              <div
                key={file.name + idx}
                className="group relative aspect-square overflow-hidden rounded-xl border-2 border-gold"
                style={{ backgroundColor }}
              >
                <img src={previewUrl} alt={file.name} className="h-full w-full object-contain p-1" />
                {onRemoveNew && (
                  <button
                    type="button"
                    onClick={() => onRemoveNew(idx)}
                    className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-ink/75 text-white hover:bg-rose-600"
                    aria-label="Remove new image"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
