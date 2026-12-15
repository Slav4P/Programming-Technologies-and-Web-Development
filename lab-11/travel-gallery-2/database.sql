-- TravelGallery database schema (PostgreSQL)

CREATE TABLE IF NOT EXISTS trips (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    start_date DATE,
    end_date DATE,
    cover_image VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT trips_dates_check CHECK (
        start_date IS NULL OR end_date IS NULL OR end_date >= start_date
    )
);

CREATE TABLE IF NOT EXISTS places (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    country VARCHAR(100),
    city VARCHAR(100),
    latitude DECIMAL(9,6),
    longitude DECIMAL(9,6),
    description TEXT,
    CONSTRAINT places_latitude_check CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
    CONSTRAINT places_longitude_check CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180)
);

CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    icon VARCHAR(50),
    description TEXT
);

CREATE TABLE IF NOT EXISTS photos (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    image_url VARCHAR(500) NOT NULL,
    photo_date DATE,
    trip_id INTEGER REFERENCES trips(id) ON DELETE SET NULL,
    place_id INTEGER REFERENCES places(id) ON DELETE SET NULL,
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    is_favorite BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS photos_trip_id_idx ON photos(trip_id);
CREATE INDEX IF NOT EXISTS photos_place_id_idx ON photos(place_id);
CREATE INDEX IF NOT EXISTS photos_category_id_idx ON photos(category_id);
CREATE INDEX IF NOT EXISTS photos_favorite_idx ON photos(is_favorite);

-- Начальные категории. Повторный запуск скрипта не создаёт дубликаты.
INSERT INTO categories (name, icon, description) VALUES
    ('Природа', '🌿', 'Пейзажи, горы, озёра и природные объекты'),
    ('Города', '🏙️', 'Улицы, площади и городские виды'),
    ('Архитектура', '🏛️', 'Здания, памятники и архитектурные объекты'),
    ('Еда', '🍽️', 'Национальная кухня и гастрономия')
ON CONFLICT (name) DO NOTHING;
