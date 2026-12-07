
const menuItems = [
    { title: 'Галерея', icon: '/img/icons/gallery.svg' },
    { title: 'Направления', icon: '/img/icons/map.svg' },
    { title: 'Избранное', icon: '/img/icons/heart.svg' },
    { title: 'Мои поездки', icon: '/img/icons/travel.svg' },
    { title: 'Статистика', icon: '/img/icons/stats.svg' },
    { title: 'Настройки', icon: '/img/icons/settings.svg' }
];

export default function Sidebar() {
    return (
        <aside className="sidebar">

            <div className="logo sidebar__logo">
                <img
                    className="logo__image"
                    src="/img/logo.png"
                    alt="TravelGallery"
                />

                <h1 className="logo__title">TravelGallery</h1>
                <p className="logo__subtitle">
                    Галерея путешествий
                </p>
            </div>

            <ul className="sidebar__menu">
                {menuItems.map((item, index) => (
                    <li
                        key={item.title}
                        className={`menu__item ${
                            index === 0 ? 'menu__item_active' : ''
                        }`}
                    >
                        <img
                            className="menu__icon"
                            src={item.icon}
                            alt=""
                        />
                        {item.title}
                    </li>
                ))}
            </ul>

        </aside>
    );
}
