# Гомеопат: джерела й ліцензія

- `src/data/rub.txt`, `rem.txt`, `cur.json`, `rems.json` – похідні від **Repertorium Publicum** (Vladimir Polony) з бази проєкту OOREP (https://github.com/nondeterministic/oorep), ліцензія **GNU GPL v3**. Зміни: перепаковано у стислий формат, вибрано головні рубрики, додано український переклад (24.12.2026).
- `src/data/boer.txt` – W. Boericke, *Pocket Manual of Homoeopathic Materia Medica*, 1906, з тієї самої бази.
- Через ці дані застосунок «Гомеопат» (папка `homeo`) поширюється за GNU GPL v3, текст у файлі `LICENSE`.

Збірка: `python3 src/build.py www/index.html`. Оновлення даних: `python3 tools/make_data.py oorep.sql.gz`.
