SELECT id, title AS "Фотография", trip AS "Поездка", country AS "Страна",
       city AS "Место", category AS "Категория", taken_on AS "Снято", favorite AS "Избранное"
FROM gallery ORDER BY id DESC;
