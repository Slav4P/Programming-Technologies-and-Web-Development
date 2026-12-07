export default function CategoryTabs({ categories = [], counts = {}, activeCategory = 'all', onChange = () => {} }) {
  return (
    <div className="category-tabs" role="tablist" aria-label="Категории фотографий">
      {categories.map(category => (
        <button
          key={category.id}
          type="button"
          role="tab"
          aria-selected={activeCategory === category.id}
          className={`category-tab ${activeCategory === category.id ? 'active' : ''}`}
          onClick={() => onChange(category.id)}
        >{category.label}<span>{counts[category.id] ?? 0}</span></button>
      ))}
    </div>
  );
}
