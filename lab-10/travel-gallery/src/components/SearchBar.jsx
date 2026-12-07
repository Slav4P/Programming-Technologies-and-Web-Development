export default function SearchBar({ search = '', onSearch = () => {}, country = 'all', onCountryChange = () => {}, countries = [] }) {
  return (
    <div className="search-controls">
      <label className="search-field">
        {/* <span aria-hidden="true">⌕</span> */}
        <img src="/img/icons/search.svg" alt="" />
        <input value={search} onChange={event => onSearch(event.target.value)} type="search" placeholder="Поиск по местам, странам, описаниям..." />
      </label>
      <label className="country-select">
        <span className="visually-hidden">Фильтр по стране</span>
        <select value={country} onChange={event => onCountryChange(event.target.value)}>
          <option value="all">Все страны</option>
          {countries.map(name => <option value={name} key={name}>{name}</option>)}
        </select>
      </label>
    </div>
  );
}
