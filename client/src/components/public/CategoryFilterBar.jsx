export function CategoryFilterBar({
  categories = [],
  activeCategory,
  onSelect,
  ariaLabel = 'Filter by category',
  className = '',
}) {
  if (categories.length === 0) return null;

  return (
    <div
      className={`flex flex-wrap items-center gap-2 ${className}`}
      role="tablist"
      aria-label={ariaLabel}
    >
      {categories.map((category) => {
        const value = typeof category === 'string' ? category : category.slug;
        const label = typeof category === 'string' ? category : category.name;
        const isActive = value === activeCategory;

        return (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect?.(value)}
            className={`cursor-pointer rounded-full px-4 py-1.5 font-label text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary ${
              isActive
                ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                : 'border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-on-surface dark:border-dark-outline-variant dark:text-dark-on-surface-variant dark:hover:border-dark-primary dark:hover:text-dark-on-surface'
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
