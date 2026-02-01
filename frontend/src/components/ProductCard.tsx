import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { useCartStore, useWishlistStore } from '@/store';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  showBadge?: boolean;
}

export function ProductCard({ product, showBadge = true }: ProductCardProps) {
  const addToCart = useCartStore((state) => state.addToCart);
  const { toggleWishlist, isInWishlist } = useWishlistStore();

  const isWishlisted = isInWishlist(product._id);
  const mainImage = product.images.find((img) => img.isMain)?.url || product.images[0]?.url;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  return (
    <Card className="group overflow-hidden hover:shadow-xl transition-all duration-300">
      <Link to={`/products/${product._id}`}>
        {/* Image Container */}
        <div className="relative aspect-square overflow-hidden bg-muted">
          <img
            src={mainImage || '/placeholder-product.jpg'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            loading="lazy"
          />

          {/* Badges */}
          {showBadge && (
            <div className="absolute top-3 right-3 flex flex-col gap-2">
              {product.featured && (
                <Badge className="bg-primary text-primary-foreground">
                  مميز
                </Badge>
              )}
              {product.discountPercentage && product.discountPercentage > 0 && (
                <Badge variant="destructive">
                  خصم {product.discountPercentage}%
                </Badge>
              )}
              {!product.inStock && (
                <Badge variant="secondary">نفذت الكمية</Badge>
              )}
            </div>
          )}

          {/* Wishlist Button */}
          <Button
            variant="secondary"
            size="icon"
            className="absolute top-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={handleToggleWishlist}
          >
            <Heart
              className={`w-4 h-4 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`}
            />
          </Button>

          {/* Quick Add Button */}
          {product.inStock && (
            <Button
              className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={handleAddToCart}
            >
              <ShoppingCart className="w-4 h-4 ml-2" />
              إضافة للسلة
            </Button>
          )}
        </div>

        {/* Content */}
        <CardContent className="p-4">
          {/* Brand */}
          <p className="text-xs text-muted-foreground mb-1">{product.brand}</p>

          {/* Name */}
          <h3 className="font-semibold text-sm mb-2 line-clamp-2 min-h-[2.5rem]">
            {product.name}
          </h3>

          {/* Rating */}
          {product.ratings.count > 0 && (
            <div className="flex items-center gap-1 mb-2">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm font-medium">{product.ratings.average}</span>
              <span className="text-xs text-muted-foreground">
                ({product.ratings.count})
              </span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="font-bold text-lg text-primary">
              {product.price.toLocaleString()} د.ع
            </span>
            {product.comparePrice && product.comparePrice > product.price && (
              <span className="text-sm text-muted-foreground line-through">
                {product.comparePrice.toLocaleString()} د.ع
              </span>
            )}
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}
