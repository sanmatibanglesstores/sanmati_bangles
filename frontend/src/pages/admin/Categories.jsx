import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { categoryService } from '../../services/categoryService';
import { getErrorMessage } from '../../services/api';
import { getOptimizedImageUrl } from '../../utils/formatPrice';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import CategoryForm from '../../components/admin/CategoryForm';
import Loader from '../../components/common/Loader';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [viewFilter, setViewFilter] = useState('all');

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await categoryService.getAll(true);
      setCategories(data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const parentCategories = categories.filter((c) => !c.parentCategory);
  const subCategories = categories.filter((c) => Boolean(c.parentCategory));

  const subCountMap = subCategories.reduce((acc, sub) => {
    const pid = sub.parentCategory?._id || sub.parentCategory;
    if (pid) acc[pid] = (acc[pid] || 0) + 1;
    return acc;
  }, {});

  const renderCategoryCard = (cat, isSub = false) => (
    <div
      key={cat._id}
      className={`flex items-center justify-between gap-3 rounded-2xl border bg-white p-4 shadow-card ${
        isSub ? 'border-gold/40 border-l-4 border-l-gold' : 'border-gold/25'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="h-14 w-14 rounded-full p-1 border border-gold/30 shrink-0 overflow-hidden"
          style={{ backgroundColor: cat.backgroundColor || '#FAF5EF' }}
        >
          <img
            src={getOptimizedImageUrl(cat.image?.url, 120)}
            alt={cat.name}
            className="h-full w-full rounded-full object-cover"
          />
        </div>
        <div className="min-w-0">
          <h3 className="font-serif text-lg font-bold text-ink truncate">{cat.name}</h3>
          {isSub ? (
            <span className="mt-0.5 inline-block rounded-full bg-gold-50 border border-gold/30 px-2.5 py-0.5 text-[11px] font-semibold text-gold-dark">
              Sub of {cat.parentCategory?.name}
            </span>
          ) : (
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
              <span className="inline-block rounded-full bg-maroon-50 px-2.5 py-0.5 text-[11px] font-semibold text-maroon">
                Main Category
              </span>
              {subCountMap[cat._id] > 0 && (
                <span className="text-[11px] text-ink-muted">
                  • {subCountMap[cat._id]} sub-types
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            setEditingCat(cat);
            setModalOpen(true);
          }}
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-maroon-50 text-maroon hover:bg-maroon hover:text-cream"
          aria-label="Edit category"
        >
          <Edit2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setDeleteTarget(cat)}
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white"
          aria-label="Delete category"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );

  const handleSave = async (formData) => {
    setSaving(true);
    try {
      if (editingCat) {
        await categoryService.update(editingCat._id, formData);
        toast.success('Category updated');
      } else {
        await categoryService.create(formData);
        toast.success('Category created');
      }
      setModalOpen(false);
      setEditingCat(null);
      await loadCategories();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await categoryService.remove(deleteTarget._id);
      toast.success('Category deleted');
      setDeleteTarget(null);
      await loadCategories();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <Loader fullPage />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-maroon">Categories</h2>
          <p className="text-xs sm:text-sm text-ink-muted">
            Manage jewellery categories and Chudi / Bangles sub-types
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingCat(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add Category
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'all', label: `All (${categories.length})` },
          { key: 'main', label: `Main Categories (${parentCategories.length})` },
          { key: 'sub', label: `Sub-Categories (${subCategories.length})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setViewFilter(tab.key)}
            className={`min-h-[40px] rounded-full px-4 text-xs font-semibold transition-colors ${
              viewFilter === tab.key
                ? 'bg-maroon text-cream'
                : 'bg-white border border-cream-200 text-ink hover:border-gold'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {(viewFilter === 'all' || viewFilter === 'main') && (
        <section className="space-y-3">
          <h3 className="font-serif text-xl font-bold text-maroon">
            Main Categories ({parentCategories.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {parentCategories.map((cat) => renderCategoryCard(cat, false))}
          </div>
        </section>
      )}

      {(viewFilter === 'all' || viewFilter === 'sub') && (
        <section className="space-y-3">
          <h3 className="font-serif text-xl font-bold text-maroon">
            Sub-Categories ({subCategories.length})
          </h3>
          {subCategories.length === 0 ? (
            <p className="text-sm text-ink-muted">No sub-categories added yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {subCategories.map((cat) => renderCategoryCard(cat, true))}
            </div>
          )}
        </section>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCat ? 'Edit Category' : 'Add New Category'}
      >
        <CategoryForm
          initialData={editingCat}
          parentCategories={parentCategories}
          onSubmit={handleSave}
          loading={saving}
        />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Category?"
        message={`Delete "${deleteTarget?.name}"?`}
        confirmText="Delete"
      />
    </div>
  );
};

export default Categories;
