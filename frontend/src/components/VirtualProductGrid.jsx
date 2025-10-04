import React, { memo, useMemo } from 'react';
import ProductItem from './ProductItem';

const VirtualProductGrid = memo(({ products, itemsPerRow = 5, maxVisible = 20 }) => {
  const visibleProducts = useMemo(() => {
    return products.slice(0, maxVisible);
  }, [products, maxVisible]);

  const gridClass = useMemo(() => {
    const baseClass = "grid gap-4 gap-y-6";
    switch (itemsPerRow) {
      case 2:
        return `${baseClass} grid-cols-2`;
      case 3:
        return `${baseClass} grid-cols-2 sm:grid-cols-3`;
      case 4:
        return `${baseClass} grid-cols-2 sm:grid-cols-3 md:grid-cols-4`;
      case 5:
      default:
        return `${baseClass} grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5`;
      case 6:
        return `${baseClass} grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6`;
    }
  }, [itemsPerRow]);

  return (
    <div className={gridClass}>
      {visibleProducts.map((item) => (
        <ProductItem
          key={item._id}
          id={item._id}
          image={item.image}
          name={item.name}
          price={item.price}
        />
      ))}
    </div>
  );
});

VirtualProductGrid.displayName = 'VirtualProductGrid';

export default VirtualProductGrid;
