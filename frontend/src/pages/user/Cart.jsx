import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import CartItem from '../../components/cart/CartItem';
import CartSummary from '../../components/cart/CartSummary';
import EmptyState from '../../components/common/EmptyState';

const Cart = () => {
  const { items, subtotal, shippingCharge, total, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <EmptyState
          icon={ShoppingBag}
          title="Your Shopping Cart is Empty"
          description="Explore our Gota Chandi Payal, Bichhiya, Chudi & Bridal Bangles — Cash on Delivery available all over India."
          actionLabel="Start Shopping"
          onAction={() => navigate('/shop')}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-10">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-maroon">
            Your Shopping Cart
          </h1>
          <p className="text-sm text-ink-muted">{items.length} item(s) ready for parcel</p>
        </div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-1 text-sm font-semibold text-maroon hover:text-gold-dark"
        >
          Add More <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-3">
          {items.map((item) => (
            <CartItem
              key={item._id}
              item={item}
              onUpdateQuantity={updateQuantity}
              onRemove={removeItem}
            />
          ))}
        </div>

        <div className="lg:col-span-4 lg:sticky lg:top-24">
          <CartSummary
            subtotal={subtotal}
            shippingCharge={shippingCharge}
            total={total}
            actionLabel="Proceed to Checkout"
            onAction={() => navigate('/checkout')}
          />
        </div>
      </div>
    </div>
  );
};

export default Cart;
