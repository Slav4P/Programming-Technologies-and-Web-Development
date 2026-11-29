export default function SearchBar() {
    return(
        <form className="searchCont">
            <label>
                <button type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-search preview-icon"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></svg></button>
                <input name="userSearch" placeholder="Поиск по местам, странам, описаниям..." />
                <select name="filter" id="country-select">
                    <option value="all">Все страны</option>
                    <option value="greece">Греция</option>
                    <option value="italy">Италия</option>
                    <option value="france">Франция</option>
                    <option value="maldives">Мальдивы</option>
                    <option value="usa">США</option>
                    <option value="japan">Япония</option>
                </select>
            </label>
        </form>
    );
}