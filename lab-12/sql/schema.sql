CREATE TABLE IF NOT EXISTS trips (
 id serial PRIMARY KEY, name varchar(120) NOT NULL UNIQUE CHECK (btrim(name) <> ''),
 start_date date NOT NULL, end_date date NOT NULL CHECK(end_date >= start_date),
 description text NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS places (
 id serial PRIMARY KEY, country varchar(100) NOT NULL CHECK (btrim(country) <> ''),
 city varchar(120) NOT NULL CHECK (btrim(city) <> ''), UNIQUE(country,city)
);
CREATE TABLE IF NOT EXISTS categories (
 id serial PRIMARY KEY, name varchar(120) NOT NULL UNIQUE CHECK (btrim(name) <> '')
);
CREATE TABLE IF NOT EXISTS photos (
 id serial PRIMARY KEY, title varchar(140) NOT NULL CHECK (btrim(title) <> ''),
 description text NOT NULL DEFAULT '', image text NOT NULL CHECK (image <> ''),
 taken_on date NOT NULL, favorite boolean NOT NULL DEFAULT false,
 trip_id int NOT NULL REFERENCES trips(id) ON DELETE RESTRICT,
 place_id int NOT NULL REFERENCES places(id) ON DELETE RESTRICT,
 category_id int NOT NULL REFERENCES categories(id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS photos_trip ON photos(trip_id);
CREATE INDEX IF NOT EXISTS photos_place ON photos(place_id);
CREATE INDEX IF NOT EXISTS photos_category ON photos(category_id);
CREATE OR REPLACE VIEW gallery AS
 SELECT p.*, t.name AS trip, l.country, l.city, c.name AS category
 FROM photos p JOIN trips t ON p.trip_id=t.id JOIN places l ON p.place_id=l.id
 JOIN categories c ON p.category_id=c.id;
CREATE TABLE IF NOT EXISTS gallery_setup (version int PRIMARY KEY);
