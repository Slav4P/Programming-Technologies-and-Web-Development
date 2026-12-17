from unittest import TestCase
from uuid import uuid4
from routes import app


class GalleryTest(TestCase):
    def setUp(self):
        self.api = app.test_client()
        self.name = uuid4().hex

    def add(self, table, **data):
        response = self.api.post('/api/' + table, json=data)
        self.assertEqual(response.status_code, 201)
        record = response.json['id']
        self.addCleanup(self.delete, f'/api/{table}/{record}')
        return record

    def delete(self, path):
        self.assertEqual(self.api.delete(path).status_code, 204)
        self.assertEqual(self.api.get(path).status_code, 404)

    def test_collection(self):
        trip = self.add('trips', name=self.name, start_date='2026-04-01', end_date='2026-04-15')
        place = self.add('places', country='Япония', city=self.name)
        category = self.add('categories', name=self.name)
        photo = self.add('photos', title='Весна', taken_on='2026-04-10', image='images/1.jpg',
                         place_id=place, trip_id=trip, category_id=category)
        path = f'/api/photos/{photo}'
        self.assertEqual(self.api.get(path).json['city'], self.name)
        self.assertEqual(self.api.delete(f'/api/trips/{trip}').status_code, 409)
        self.assertEqual(self.api.put(path, json={'favorite': True, 'title': 'Сакура'}).status_code, 200)
        self.assertEqual(self.api.get('/api/photos?q=' + self.name).json[0]['title'], 'Сакура')
        self.assertEqual(self.api.get(f'/api/trips/{trip}/photos').json[0]['id'], photo)
        self.assertIn(photo, [p['id'] for p in self.api.get('/api/favorites').json])
        self.assertEqual(self.api.put(path, json={'taken_on': '2026-02-30'}).status_code, 400)
        self.assertEqual(self.api.put(path, json={'place_id': 2147483647}).status_code, 409)

    def test_validation(self):
        self.assertEqual(self.api.get('/api/photos/bad').status_code, 400)
        self.assertEqual(self.api.post('/api/photos', json={}).status_code, 400)
        self.assertEqual(self.api.post('/api/photos', data='{', content_type='application/json').status_code, 400)
        self.assertEqual(self.api.get('/api/photos/2147483647').status_code, 404)
        self.assertEqual(self.api.get('/api/stats').status_code, 200)
