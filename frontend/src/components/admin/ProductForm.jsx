import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
// import toast from 'react-hot-toast';
import Input from '../common/Input';
import Button from '../common/Button';
import ImageUploader from '../common/ImageUploader';
// import BackgroundRemover from './BackgroundRemover';

const MATERIAL_SUGGESTIONS = ['Gota Chandi', 'Lac & Gota Chandi', 'Glass', 'Metal / Brass', 'Alloy & Pearl', 'Velvet & Stone'];

const ProductForm = ({ initialData = null, categories = [], onSubmit, loading = false }) => {
  const [name, setName] = useState(initialData?.name || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [category, setCategory] = useState(
    initialData?.category?._id || initialData?.category || ''
  );
  const [material, setMaterial] = useState(initialData?.material || 'Gota Chandi');
  const [price, setPrice] = useState(initialData?.price ?? '');
  const [discountPrice, setDiscountPrice] = useState(initialData?.discountPrice ?? '');
  const [stock, setStock] = useState(initialData?.stock ?? 10);
  const [tags, setTags] = useState((initialData?.tags || []).join(', '));
  const [isFeatured, setIsFeatured] = useState(Boolean(initialData?.isFeatured));
  const [isActive, setIsActive] = useState(
    initialData?.isActive !== undefined ? initialData.isActive : true
  );
  const [variants, setVariants] = useState(initialData?.variants || []);
  const [existingImages, setExistingImages] = useState(initialData?.images || []);
  const [newFiles, setNewFiles] = useState([]);
  const [newImagesMeta, setNewImagesMeta] = useState([]);
  // Background removal disabled for faster uploads:
  // const [pendingQueue, setPendingQueue] = useState([]);
  // const [replacingExistingIdx, setReplacingExistingIdx] = useState(null);

  const selectedCategoryObj = categories.find((c) => c._id === category);
  const categoryBgColor =
    selectedCategoryObj?.backgroundColor ||
    selectedCategoryObj?.parentCategory?.backgroundColor ||
    '#FAF5EF';

  const addVariantRow = () => {
    setVariants([...variants, { label: '', type: 'size', price: '', stock: '' }]);
  };

  const updateVariant = (idx, field, value) => {
    setVariants(variants.map((v, i) => (i === idx ? { ...v, [field]: value } : v)));
  };

  const removeVariant = (idx) => {
    setVariants(variants.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('description', description.trim());
    formData.append('category', category);
    formData.append('material', material.trim() || 'Gota Chandi');
    formData.append('price', price);
    if (discountPrice !== '' && discountPrice !== null) {
      formData.append('discountPrice', discountPrice);
    }
    formData.append('stock', stock || 0);
    formData.append('tags', tags);
    formData.append('isFeatured', String(isFeatured));
    formData.append('isActive', String(isActive));

    const cleanVariants = variants
      .filter((v) => v.label.trim())
      .map((v) => ({
        ...(v._id ? { _id: v._id } : {}),
        label: v.label.trim(),
        type: v.type || 'size',
        ...(v.price !== '' && v.price !== undefined && v.price !== null
          ? { price: Number(v.price) }
          : {}),
        ...(v.stock !== '' && v.stock !== undefined && v.stock !== null
          ? { stock: Number(v.stock) }
          : {}),
      }));

    formData.append('variants', JSON.stringify(cleanVariants));
    formData.append('existingImages', JSON.stringify(existingImages));
    formData.append('newImagesMeta', JSON.stringify(newImagesMeta));
    newFiles.forEach((file) => formData.append('images', file));

    onSubmit(formData);
  };

  /* Background removal logic commented out for faster uploads
  const handleExistingBgRemove = async (idx) => {
    const targetImg = existingImages[idx];
    if (!targetImg?.url) return;
    try {
      const response = await fetch(targetImg.url);
      const blob = await response.blob();
      const file = new File([blob], `existing-${idx}.png`, { type: blob.type || 'image/png' });
      setReplacingExistingIdx(idx);
      setPendingQueue([file]);
    } catch {
      toast.error('Could not load existing image for background removal.');
    }
  };

  const handleBgRemoverComplete = (results) => {
    if (replacingExistingIdx !== null) {
      const targetImg = existingImages[replacingExistingIdx];
      const res = results[0];
      if (res && res.isBackgroundRemoved) {
        setExistingImages((prev) => prev.filter((_, i) => i !== replacingExistingIdx));
        setNewFiles((prev) => [...prev, res.file]);
        setNewImagesMeta((prev) => [
          ...prev,
          { isBackgroundRemoved: true, originalUrl: targetImg?.url || '' },
        ]);
      }
      setReplacingExistingIdx(null);
      setPendingQueue([]);
      return;
    }

    setNewFiles((prev) => [...prev, ...results.map((r) => r.file)]);
    setNewImagesMeta((prev) => [
      ...prev,
      ...results.map((r) => ({ isBackgroundRemoved: r.isBackgroundRemoved, originalUrl: '' })),
    ]);
    setPendingQueue([]);
  };
  */

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-2xl border border-gold/25 bg-white p-5 shadow-card space-y-4">
        <h2 className="font-serif text-xl font-bold text-maroon">Basic Information</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Product Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Royal Ghungroo Gota Chandi Payal"
          />

          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink">
              Category <span className="text-rose-600">*</span>
            </label>
            <select
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-cream-200 bg-white px-4 py-2.5 text-sm focus:border-maroon focus:outline-none"
            >
              <option value="">Select Category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.parentCategory ? `${cat.parentCategory.name} → ${cat.name}` : cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Input
              label="Material"
              list="material-options"
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              placeholder="Gota Chandi"
            />
            <datalist id="material-options">
              {MATERIAL_SUGGESTIONS.map((m) => (
                <option key={m} value={m} />
              ))}
            </datalist>
          </div>

          <Input
            label="Tags (comma separated)"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="payal, bridal, gota chandi"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">
            Description <span className="text-rose-600">*</span>
          </label>
          <textarea
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe design, finish, occasion, and care..."
            className="w-full rounded-xl border border-cream-200 bg-white p-3.5 text-sm focus:border-maroon focus:outline-none"
          />
        </div>
      </div>

      {/* Pricing & Stock */}
      <div className="rounded-2xl border border-gold/25 bg-white p-5 shadow-card space-y-4">
        <h2 className="font-serif text-xl font-bold text-maroon">Price &amp; Stock</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Price (₹)"
            type="number"
            min="0"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="e.g. 450"
          />
          <Input
            label="Discount / Offer Price (₹)"
            type="number"
            min="0"
            value={discountPrice}
            onChange={(e) => setDiscountPrice(e.target.value)}
            placeholder="Optional"
          />
          <Input
            label="Base Stock Quantity"
            type="number"
            min="0"
            required
            value={stock}
            onChange={(e) => setStock(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-6 pt-2">
          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-5 w-5 accent-maroon rounded"
            />
            Show in Featured Carousel
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-5 w-5 accent-maroon rounded"
            />
            Active (Visible in Store)
          </label>
        </div>
      </div>

      {/* Variants */}
      <div className="rounded-2xl border border-gold/25 bg-white p-5 shadow-card space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-bold text-maroon">
              Variants / Sizes (Optional)
            </h2>
            <p className="text-xs text-ink-muted">
              e.g. Bangle sizes 2.2, 2.4, 2.6, 2.8 or Colors / Sets
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={addVariantRow}>
            <Plus className="h-4 w-4" />
            Add Option
          </Button>
        </div>

        {variants.map((v, idx) => (
          <div
            key={idx}
            className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 items-end rounded-xl border border-cream-200 bg-cream/40 p-3"
          >
            <Input
              label="Label"
              value={v.label}
              onChange={(e) => updateVariant(idx, 'label', e.target.value)}
              placeholder="e.g. 2.4"
            />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">Type</label>
              <select
                value={v.type || 'size'}
                onChange={(e) => updateVariant(idx, 'type', e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-cream-200 bg-white px-3 text-sm"
              >
                <option value="size">Size</option>
                <option value="color">Color</option>
                <option value="pack">Set / Pair</option>
              </select>
            </div>
            <Input
              label="Price (₹)"
              type="number"
              min="0"
              value={v.price ?? ''}
              onChange={(e) => updateVariant(idx, 'price', e.target.value)}
              placeholder="Optional"
            />
            <Input
              label="Stock"
              type="number"
              min="0"
              value={v.stock ?? ''}
              onChange={(e) => updateVariant(idx, 'stock', e.target.value)}
              placeholder="Optional"
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeVariant(idx)}
              className="text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-4 w-4" />
              Remove
            </Button>
          </div>
        ))}
      </div>

      {/* Images */}
      <div className="rounded-2xl border border-gold/25 bg-white p-5 shadow-card">
        <ImageUploader
          existingImages={existingImages}
          newFiles={newFiles}
          backgroundColor={categoryBgColor}
          onAddFiles={(files) => {
            setNewFiles((prev) => [...prev, ...files]);
            setNewImagesMeta((prev) => [
              ...prev,
              ...files.map(() => ({ isBackgroundRemoved: false, originalUrl: '' })),
            ]);
          }}
          onRemoveExisting={(idx) =>
            setExistingImages((prev) => prev.filter((_, i) => i !== idx))
          }
          onRemoveNew={(idx) => {
            setNewFiles((prev) => prev.filter((_, i) => i !== idx));
            setNewImagesMeta((prev) => prev.filter((_, i) => i !== idx));
          }}
          // onRemoveBackgroundExisting={handleExistingBgRemove}
        />
      </div>

      {/* BackgroundRemover disabled for faster uploads
      <BackgroundRemover
        isOpen={pendingQueue.length > 0}
        files={pendingQueue}
        categoryColor={categoryBgColor}
        onComplete={handleBgRemoverComplete}
        onCancel={() => {
          setPendingQueue([]);
          setReplacingExistingIdx(null);
        }}
      />
      */}

      <Button type="submit" loading={loading} size="lg" className="w-full sm:w-auto">
        {initialData ? 'Update Product' : 'Save & Publish Product'}
      </Button>
    </form>
  );
};

export default ProductForm;
