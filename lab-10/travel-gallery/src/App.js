import './App.css';
import { useState } from 'react';
import images from './images.json';
import Sidebar from "./components/Sidebar";
import SearchBar from './components/SearchBar';
import AddPhotoButton from './components/AddPhotoButton';
import CategoryTabs from './components/CategoryTabs';
import TravelMap from './components/TravelMap';


export default function App() {
  const [search, setSearch] = useState('');
  const [country, setCountry] = useState('');

  const filteredImages = images.filter(image => 
    image.name.toLowerCase().includes(search?.toLowerCase())
  );

  const imageItems = filteredImages.map(image => 
    <li
      key={image.id}
    >
      <div className='place'>
        <img className='place__img' src={image.img} alt=''></img>
        <h4 className='place__title'>{image.name}</h4>
        <p className='place__country'>{image.country}</p>
        <button className='place__favorite' type='button'>fav</button>
      </div>
    </li>
  );

  return (
    <div className='body'>
      <Sidebar />
      <div className='layout'>
        <header>
          <SearchBar onSearch={setSearch}/>
          <AddPhotoButton />
        </header>
        <main>
          <CategoryTabs />
          <TravelMap />
          <ul className='place-card'>{imageItems}</ul>
        </main>
      </div>
    </div>
  );
}