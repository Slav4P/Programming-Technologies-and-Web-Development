export default function SearchBar( {onSearch} ) {
    return(
        <>  
            <div className="user-input">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-search preview-icon"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></svg>
                <input onChange={e => onSearch(e.target.value)} type="text" name="user-search" placeholder="Поиск по местам, странам, описаниям..." />
            </div>
            <form name="countryFilter">
            <select name="country" id="country-select">
                <option value="all">Все страны</option>
                <option value="greece">Греция</option>
                <option value="italy">Италия</option>
                <option value="france">Франция</option>
                <option value="maldives">Мальдивы</option>
                <option value="usa">США</option>
                <option value="japan">Япония</option>
            </select>
            </form>
        </>
    );
}