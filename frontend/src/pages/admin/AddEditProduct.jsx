import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { getErrorMessage } from '../../services/api';
import ProductForm from '../../components/admin/ProductForm';
import Loader from '../../components/common/Loader';

const AddEditProduct = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const cats = await categoryService.getAll(true);
        setCategories(cats);
        if (isEdit) {
          const res = await productService.getOne(id);
          setProduct(res.product);
        }
      } catch (error) {
        toast.error(getErrorMessage(error));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isEdit]);

  const handleSubmit = async (formData) => {
    setSaving(true);
    try {
      if (isEdit) {
        await productService.update(id, formData);
        toast.success('Product updated successfully!');
      } else {
        await productService.create(formData);
        toast.success('Product added successfully!');
      }
      navigate('/admin/products');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader fullPage />;

  return (
    <div className="max-w-4xl space-y-5">
      <Link
        to="/admin/products"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-maroon hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Products
      </Link>

      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-maroon">
        {isEdit ? 'Edit Product' : 'Add New Product'}
      </h2>

      <ProductForm
        initialData={product}
        categories={categories}
        onSubmit={handleSubmit}
        loading={saving}
      />
    </div>
  );
};

export default AddEditProduct;
