import { useState } from "react";

export default function SearchBar() {
    const [search, setSearch] = useState('');
    console.log(search);
    return(
        <>
            <button type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-search preview-icon"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></svg></button>
            <input value={search} onChange={e => setSearch(e.target.value)} type="text" id="user-input" name="user-search" placeholder="Поиск по местам, странам, описаниям..." />
            <select name="filter" id="country-select">
                <option value="all">Все страны</option>
                <option value="greece">Греция</option>
                <option value="italy">Италия</option>
                <option value="france">Франция</option>
                <option value="maldives">Мальдивы</option>
                <option value="usa">США</option>
                <option value="japan">Япония</option>
            </select>
        </>
    );
}