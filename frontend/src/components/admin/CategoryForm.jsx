import { useState, useEffect } from 'react';
import Input from '../common/Input';
import Button from '../common/Button';
import ImageUploader from '../common/ImageUploader';

const PRESET_COLORS = [
  '#FAF5EF',
  '#FDF2F4',
  '#FBF6E8',
  '#F3F0FF',
  '#ECFDF5',
  '#FFF7ED',
  '#F0F9FF',
  '#F5F5F4',
];

const CategoryForm = ({ initialData = null, parentCategories = [], onSubmit, loading = false }) => {
  const [name, setName] = useState(initialData?.name || '');
  const [parentCategory, setParentCategory] = useState(
    initialData?.parentCategory?._id || initialData?.parentCategory || ''
  );
  const [backgroundColor, setBackgroundColor] = useState(
    initialData?.backgroundColor || '#FAF5EF'
  );
  const [sortOrder, setSortOrder] = useState(initialData?.sortOrder ?? 0);
  const [isActive, setIsActive] = useState(
    initialData?.isActive !== undefined ? initialData.isActive : true
  );
  const [existingImages, setExistingImages] = useState(
    initialData?.image?.url ? [initialData.image] : []
  );
  const [newFiles, setNewFiles] = useState([]);

  useEffect(() => {
    setName(initialData?.name || '');
    setParentCategory(initialData?.parentCategory?._id || initialData?.parentCategory || '');
    setBackgroundColor(initialData?.backgroundColor || '#FAF5EF');
    setSortOrder(initialData?.sortOrder ?? 0);
    setIsActive(initialData?.isActive !== undefined ? initialData.isActive : true);
    setExistingImages(initialData?.image?.url ? [initialData.image] : []);
    setNewFiles([]);
  }, [initialData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', name.trim());
    if (parentCategory) formData.append('parentCategory', parentCategory);
    formData.append('backgroundColor', backgroundColor || '#FAF5EF');
    formData.append('sortOrder', String(sortOrder || 0));
    formData.append('isActive', String(isActive));
    if (newFiles[0]) {
      formData.append('image', newFiles[0]);
    } else if (existingImages[0]?.url) {
      formData.append('imageUrl', existingImages[0].url);
    }
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Category Name"
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g. Payal, Lac Bangles"
      />

      <div>
        <label className="mb-1.5 block text-sm font-medium text-ink">
          Parent Category (Optional — for sub-categories like Chudi types)
        </label>
        <select
          value={parentCategory}
          onChange={(e) => setParentCategory(e.target.value)}
          className="w-full min-h-[44px] rounded-xl border border-cream-200 bg-white px-4 py-2.5 text-sm focus:border-maroon focus:outline-none"
        >
          <option value="">None (Main Category)</option>
          {parentCategories
            .filter((p) => p._id !== initialData?._id)
            .map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-ink">
          Category Background Colour
        </label>
        <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-cream-200 bg-white p-3">
          <input
            type="color"
            value={backgroundColor}
            onChange={(e) => setBackgroundColor(e.target.value)}
            className="h-10 w-12 cursor-pointer rounded-lg border border-cream-200 bg-transparent p-0.5"
            aria-label="Pick category background colour"
          />
          <div className="flex flex-wrap gap-2">
            {PRESET_COLORS.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => setBackgroundColor(hex)}
                className={`h-8 w-8 rounded-full border-2 transition-transform ${
                  backgroundColor.toLowerCase() === hex.toLowerCase()
                    ? 'border-maroon scale-110'
                    : 'border-cream-200'
                }`}
                style={{ backgroundColor: hex }}
                title={hex}
                aria-label={`Select colour ${hex}`}
              />
            ))}
          </div>
        </div>
      </div>

      <Input
        label="Display Order"
        type="number"
        min="0"
        value={sortOrder}
        onChange={(e) => setSortOrder(e.target.value)}
      />

      <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-ink">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="h-5 w-5 accent-maroon"
        />
        Active (Visible to customers)
      </label>

      <ImageUploader
        label="Category Photo"
        multiple={false}
        existingImages={existingImages}
        newFiles={newFiles}
        onAddFiles={(files) => {
          setExistingImages([]);
          setNewFiles([files[0]]);
        }}
        onRemoveExisting={() => setExistingImages([])}
        onRemoveNew={() => setNewFiles([])}
      />

      <Button type="submit" loading={loading} size="lg" className="w-full">
        {initialData ? 'Update Category' : 'Create Category'}
      </Button>
    </form>
  );
};

export default CategoryForm;
