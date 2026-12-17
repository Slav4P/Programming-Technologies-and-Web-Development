from datetime import date
import re
import psycopg
from flask import Flask, request, jsonify, abort
from flask.json.provider import DefaultJSONProvider
from werkzeug.exceptions import HTTPException
from database import connect


class GalleryJSON(DefaultJSONProvider):
    @staticmethod
    def default(value):
        if isinstance(value, date):
            return value.isoformat()
        return DefaultJSONProvider.default(value)


app = Flask(__name__, static_folder='public', static_url_path='')
app.json = GalleryJSON(app)
app.config['MAX_CONTENT_LENGTH'] = 5 * 1024 * 1024
FIELDS = {
    'photos': {'title', 'description', 'image', 'taken_on', 'trip_id', 'place_id', 'category_id', 'favorite'},
    'trips': {'name', 'start_date', 'end_date', 'description'},
    'places': {'country', 'city'},
    'categories': {'name'}
}


def valid_id(value):
    if type(value) is not int or not 1 <= value <= 2147483647:
        abort(400, 'Некорректный ID')
    return value


def parse_id(value):
    if not re.fullmatch(r'[1-9][0-9]{0,9}', value):
        abort(400, 'Некорректный ID')
    return valid_id(int(value))


def validated(table):
    data = request.get_json()
    if not isinstance(data, dict) or not data or data.keys() - FIELDS[table]:
        abort(400, 'Проверьте поля записи')
    if request.method == 'POST' and FIELDS[table] - {'description', 'favorite'} - data.keys():
        abort(400, 'Заполните обязательные поля')
    for field, value in data.items():
        if field.endswith('_id'):
            valid_id(value)
        elif field == 'favorite':
            if type(value) is not bool:
                abort(400, 'Ожидается логическое значение')
        elif not isinstance(value, str) or chr(0) in value:
            abort(400, 'Ожидается текст')
        elif field == 'image':
            if not re.fullmatch(r'(images/\d+\.jpg|data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*)', value):
                abort(400, 'Проверьте изображение')
        elif field in ('start_date', 'end_date', 'taken_on'):
            try:
                if date.fromisoformat(value).isoformat() != value:
                    raise ValueError
            except ValueError:
                abort(400, 'Проверьте дату')
        else:
            data[field] = value.strip()
            limit = {'title': 140, 'description': 3000, 'country': 100}.get(field, 120)
            if len(data[field]) > limit or (field != 'description' and not data[field]):
                abort(400, 'Проверьте длину текста')
    return data


@app.get('/')
def home():
    return app.send_static_file('index.html')


@app.get('/api/health')
def health():
    with connect() as db:
        db.execute('SELECT 1')
    return {'status': 'ok'}


@app.get('/api/stats')
def stats():
    with connect() as db:
        return db.execute("""SELECT count(*) photos, count(DISTINCT place_id) places,
            count(*) FILTER(WHERE favorite) favorites,
            (SELECT count(*) FROM trips) trips FROM photos""").fetchone()


@app.get('/api/trips/<trip>/photos')
@app.get('/api/favorites')
@app.get('/api/photos')
def photos(trip=None):
    query = request.args.get('q', '').strip()
    if len(query) > 180 or chr(0) in query:
        abort(400, 'Проверьте запрос')
    conditions = ["strpos(lower(concat_ws(' ',title,description,country,city)),lower(%s)) > 0"]
    values = [query]
    for field in ('place_id', 'trip_id', 'category_id'):
        value = trip if field == 'trip_id' and trip is not None else request.args.get(field)
        if value is not None:
            conditions.append(field + '=%s')
            values.append(parse_id(value))
    favorite = 'true' if request.path == '/api/favorites' else request.args.get('favorite')
    if favorite is not None:
        if favorite not in ('true', 'false'):
            abort(400, 'Неверный фильтр')
        conditions.append('favorite=%s')
        values.append(favorite == 'true')
    with connect() as db:
        return jsonify(db.execute('SELECT * FROM gallery WHERE ' + ' AND '.join(conditions) +
                                  ' ORDER BY id DESC', values).fetchall())


@app.route('/api/<table>', methods=['GET', 'POST'])
@app.route('/api/<table>/<record>', methods=['GET', 'PUT', 'DELETE'])
def records(table, record=None):
    if table not in FIELDS:
        abort(404, 'Раздел не найден')
    key = parse_id(record) if record is not None else None
    with connect() as db:
        if request.method in ('GET', 'HEAD'):
            source = 'gallery' if table == 'photos' else table
            if key is None:
                return jsonify(db.execute(f'SELECT * FROM {source} ORDER BY id').fetchall())
            row = db.execute(f'SELECT * FROM {source} WHERE id=%s', (key,)).fetchone()
        elif request.method == 'DELETE':
            if db.execute(f'DELETE FROM {table} WHERE id=%s', (key,)).rowcount:
                return '', 204
            row = None
        else:
            data = validated(table)
            values = list(data.values())
            if key is None:
                slots = ','.join(['%s'] * len(values))
                sql = f"INSERT INTO {table} ({','.join(data)}) VALUES ({slots}) RETURNING *"
                return jsonify(db.execute(sql, values).fetchone()), 201
            sets = ','.join(field + '=%s' for field in data)
            row = db.execute(f'UPDATE {table} SET {sets} WHERE id=%s RETURNING *', values + [key]).fetchone()
        if not row:
            abort(404, 'Запись не найдена')
        return jsonify(row)


@app.errorhandler(Exception)
def errors(error):
    if isinstance(error, HTTPException):
        return {'error': error.description}, error.code
    if isinstance(error, (psycopg.errors.CheckViolation, psycopg.DataError)):
        return {'error': 'Проверьте поля и порядок дат'}, 400
    if isinstance(error, psycopg.IntegrityError):
        return {'error': 'Проверьте уникальность и связи с фотографиями'}, 409
    if isinstance(error, psycopg.OperationalError):
        return {'error': 'База данных недоступна'}, 503
    app.logger.error(type(error).__name__)
    return {'error': 'Ошибка сервера'}, 500
