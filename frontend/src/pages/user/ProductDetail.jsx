import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ShoppingBag,
  Zap,
  MessageCircle,
  Truck,
  Banknote,
  Sparkles,
  Minus,
  Plus,
  CheckCircle2,
} from 'lucide-react';
import { productService } from '../../services/productService';
import { useCart } from '../../hooks/useCart';
import { useAuth } from '../../hooks/useAuth';
import { formatPrice } from '../../utils/formatPrice';
import ProductGallery from '../../components/product/ProductGallery';
import VariantSelector from '../../components/product/VariantSelector';
import ProductGrid from '../../components/product/ProductGrid';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';

const ProductDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { settings, t } = useAuth();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true);
      try {
        const res = await productService.getOne(slug);
        setProduct(res.product);
        setRelated(res.related || []);
        if (res.product?.variants?.length > 0) {
          const firstInStock =
            res.product.variants.find((v) => (v.stock ?? res.product.stock) > 0) ||
            res.product.variants[0];
          setSelectedVariant(firstInStock);
        } else {
          setSelectedVariant(null);
        }
        setQuantity(1);
      } catch (err) {
        console.error(err);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  if (loading) return <Loader fullPage text="Loading jewellery details..." />;

  if (!product) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-serif text-3xl font-bold text-maroon">Product Not Found</h1>
        <p className="mt-2 text-sm text-ink-muted">
          This jewellery item may have been removed or is unavailable.
        </p>
        <Link to="/shop" className="mt-5 inline-block">
          <Button>Browse All Jewellery</Button>
        </Link>
      </div>
    );
  }

  const basePrice = selectedVariant?.price ?? product.price;
  const discountPrice = selectedVariant?.discountPrice ?? product.discountPrice;
  const hasDiscount =
    discountPrice !== null && discountPrice !== undefined && discountPrice < basePrice;
  const finalPrice = hasDiscount ? discountPrice : basePrice;
  const availableStock = selectedVariant?.stock ?? product.stock ?? 0;

  const whatsappUrl = `https://wa.me/${settings.whatsappNumber || '919424565963'}?text=${encodeURIComponent(
    `Namaste! I am interested in "${product.name}" (${formatPrice(finalPrice)})${
      selectedVariant ? ` - Option: ${selectedVariant.label}` : ''
    }. Please share more details.`
  )}`;

  const handleAdd = async () => {
    await addToCart(product, selectedVariant, quantity);
  };

  const handleBuyNow = async () => {
    const ok = await addToCart(product, selectedVariant, quantity);
    if (ok) {
      navigate('/checkout');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-10 space-y-12">
      {/* Breadcrumb */}
      <nav className="text-xs text-ink-muted flex items-center gap-1.5 flex-wrap">
        <Link to="/" className="hover:text-maroon">Home</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-maroon">Shop</Link>
        {product.category && (
          <>
            <span>/</span>
            <Link to={`/category/${product.category.slug}`} className="hover:text-maroon">
              {product.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-maroon font-medium">{product.name}</span>
      </nav>

      {/* Main Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        <div className="lg:col-span-6">
          <ProductGallery
            images={product.images}
            productName={product.name}
            backgroundColor={
              product.category?.backgroundColor ||
              product.category?.parentCategory?.backgroundColor ||
              '#FAF5EF'
            }
          />
        </div>

        <div className="lg:col-span-6 space-y-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-50 border border-gold/30 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-dark">
              <Sparkles className="h-3.5 w-3.5" />
              {product.material || 'Gota Chandi'}
            </span>
            <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-bold text-maroon leading-tight">
              {product.name}
            </h1>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-maroon">{formatPrice(finalPrice)}</span>
            {hasDiscount && (
              <>
                <span className="text-lg text-ink-muted line-through">
                  {formatPrice(basePrice)}
                </span>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                  Save {formatPrice(basePrice - discountPrice)}
                </span>
              </>
            )}
          </div>

          {/* Stock status */}
          <div className="flex items-center gap-2 text-sm">
            {availableStock > 0 ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                In Stock ({availableStock} available)
              </span>
            ) : (
              <span className="font-semibold text-rose-600">Currently Out of Stock</span>
            )}
          </div>

          {/* Variants */}
          <VariantSelector
            variants={product.variants}
            selectedVariant={selectedVariant}
            onSelect={setSelectedVariant}
            baseStock={product.stock}
          />

          {/* Quantity */}
          {availableStock > 0 && (
            <div className="flex items-center gap-4">
              <span className="text-sm font-semibold text-ink">Quantity:</span>
              <div className="flex items-center rounded-xl border border-cream-200 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="touch-target flex items-center justify-center px-3 text-maroon"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center font-semibold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(availableStock, q + 1))}
                  className="touch-target flex items-center justify-center px-3 text-maroon"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <Button
              variant="outline"
              size="lg"
              disabled={availableStock <= 0}
              onClick={handleAdd}
              className="w-full"
            >
              <ShoppingBag className="h-5 w-5" />
              {t.addToCart}
            </Button>
            <Button
              variant="primary"
              size="lg"
              disabled={availableStock <= 0}
              onClick={handleBuyNow}
              className="w-full"
            >
              <Zap className="h-5 w-5" />
              {t.buyNow}
            </Button>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-emerald-600 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-600 hover:text-white transition-colors"
          >
            <MessageCircle className="h-5 w-5" />
            {t.askWhatsapp}
          </a>

          {/* Trust Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="flex items-center gap-2.5 rounded-xl border border-gold/25 bg-white p-3 text-xs font-medium text-ink">
              <Truck className="h-5 w-5 text-maroon shrink-0" />
              <span>Delivery All Over India</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-gold/25 bg-white p-3 text-xs font-medium text-ink">
              <Banknote className="h-5 w-5 text-maroon shrink-0" />
              <span>Cash on Delivery Available</span>
            </div>
          </div>

          {/* Description */}
          <div className="border-t border-cream-200 pt-4">
            <h2 className="font-serif text-xl font-bold text-maroon mb-2">
              Product Details
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="pt-6 border-t border-cream-200">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-maroon mb-5">
            You May Also Like
          </h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
};

export default ProductDetail;
