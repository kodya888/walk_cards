# -*- coding: utf-8 -*-
# mudrost_cards_gen.py — генератор карточек паков «Мотиваторы» (мудрость)
# для cards.js. Источник правды — otladka/mudrost/mudrost_groups_view.py
# (импорт: оттуда берём утверждённые фразы, ручные переносы, потолки кегля
# и 9 кадров CROPS). Генератор ПЕРЕПИСЫВАЕТ два блока в cards.js между
# маркерами MUDROST-CARDS и MUDROST-PACKS; остальное файл не трогает.
#
# Поле drop: 'own' у паков мудрости = отдельная ветка дропа, из обычных
# прогулок эти карточки не падают (app.js/cards.js читают это поле).
#
# Запуск: C:/Users/ADMIN/AppData/Local/Programs/Python/Python313/python.exe tools/mudrost_cards_gen.py
import json
import re
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'otladka' / 'mudrost'))

import mudrost_groups_view as mgv  # noqa: E402  (единственный источник правды)

CARDS_JS = ROOT / 'cards.js'

IMG = 'img/mudrost/elbrus.webp'
BRAND = 'МОТИВАТОРЫ'


def short_name(text: str) -> str:
    """Имя карточки (для диалогов подарка; на карточке не показывается)."""
    s = re.sub(r'\s+', ' ', text).strip()
    if len(s) <= 30:
        return s
    return s[:29].rstrip(' ,;:.-') + '…'


def build_cards() -> list[dict]:
    cards = []
    num = 0
    groups = [mgv.G1, *mgv.GROUPS]
    for gi, (_title, _hint, phrases) in enumerate(groups, 1):
        pack = f'mudrost{gi}'
        for text, author in phrases:
            num += 1
            entry = {
                'id': f'mud{num}',
                'name': short_name(text if isinstance(text, str) else ' '.join(text)),
                'img': IMG,
                'pack': pack,
                'rarity': 'common',
            }
            if isinstance(text, list):
                # ручные переносы (пак 1, №61, №87) + стартовый кегль из эталона
                entry['quote'] = text
                entry['qs'] = mgv._quote_px(text)
            else:
                # автоперенос делает фиттер приложения (реальная ширина шрифта)
                entry['quoteText'] = text
            if author:
                entry['author'] = author
            posx, zoom, origin = mgv.CROPS[(num - 1) % len(mgv.CROPS)]
            entry['crop'] = [posx, zoom, origin]
            cards.append(entry)
    if num != 97:
        raise SystemExit(f'Ожидалось 97 фраз, получено {num}')
    return cards


def js_card(c: dict) -> str:
    parts = [f'id: {json.dumps(c["id"], ensure_ascii=False)}',
             f'name: {json.dumps(c["name"], ensure_ascii=False)}',
             f'img: {json.dumps(c["img"])}',
             f'pack: {json.dumps(c["pack"])}',
             f'rarity: {json.dumps(c["rarity"])}']
    if 'quote' in c:
        parts.append(f'quote: {json.dumps(c["quote"], ensure_ascii=False)}')
        parts.append(f'qs: {c["qs"]}')
    if 'quoteText' in c:
        parts.append(f'quoteText: {json.dumps(c["quoteText"], ensure_ascii=False)}')
    if 'author' in c:
        parts.append(f'author: {json.dumps(c["author"], ensure_ascii=False)}')
    parts.append(f'crop: {json.dumps(c["crop"])}')
    body = ',\n    '.join(parts)
    return '  {\n    ' + body + '\n  }'


TITLES = [
    'Дорогу осилит идущий', 'Победи себя', 'Мечтай смело', 'Цель и упорство',
    'Простые радости', 'Ты — молодец', 'Здесь и сейчас', 'Тишина в себе',
    'Ценности', 'Доброта рядом'
]


def gen_block() -> str:
    cards = build_cards()
    out = []
    out.append('/* Мудрость «Мотиваторы»: 10 паков, 97 фраз. Сгенерировано')
    out.append('   tools/mudrost_cards_gen.py — руками в этом блоке не править.')
    out.append('   Ручные переносы: поле quote (пак 1, №61, №87); у остальных')
    out.append('   quoteText — строки строит фиттер приложения по ширине шрифта.')
    out.append('   drop: \'own\' — отдельная ветка дропа, из прогулок не падают. */')
    out.append('CARDS.push(')
    out.append(',\n'.join(js_card(c) for c in cards))
    out.append(');')
    cards_txt = '\n'.join(out)

    packs = [
        "  { key: 'gorod',   title: 'Чудики' },",
        "  { key: 'lisa',    title: 'Лисичка.Осень' },",
        "  { key: 'zima',    title: 'Лис.Зима' },",
        "  { key: 'kot',     title: 'Озорной кот' },",
        "  { key: 'flowers', title: 'Цветы' },",
    ]
    for i, t in enumerate(TITLES, 1):
        packs.append("  { key: 'mudrost" + str(i) + "', title: " +
                     json.dumps(t, ensure_ascii=False) +
                     ", brand: '" + BRAND + "', drop: 'own' },")
    packs_txt = 'const PACKS = [\n' + '\n'.join(packs) + '\n];'
    return cards_txt, packs_txt


def replace_between(src: str, start_marker: str, end_marker: str, payload: str) -> str:
    pat = re.compile(re.escape(start_marker) + r'.*?' + re.escape(end_marker), re.S)
    if not pat.search(src):
        raise SystemExit(f'Маркеры не найдены в cards.js: {start_marker}')
    return pat.sub(lambda m: start_marker + '\n' + payload + '\n' + end_marker, src, count=1)


M_START_CARDS = '/* === MUDROST-CARDS START (генератор: tools/mudrost_cards_gen.py) === */'
M_END_CARDS = '/* === MUDROST-CARDS END === */'
M_START_PACKS = '/* === MUDROST-PACKS START === */'
M_END_PACKS = '/* === MUDROST-PACKS END === */'


def main() -> None:
    cards_txt, packs_txt = gen_block()
    src = CARDS_JS.read_text(encoding='utf-8')
    src = replace_between(src, M_START_CARDS, M_END_CARDS, cards_txt)
    src = replace_between(src, M_START_PACKS, M_END_PACKS, packs_txt)
    CARDS_JS.write_text(src, encoding='utf-8', newline='\n')
    n_cards = len(build_cards())
    print(f'[DONE] cards.js: блок мудрости обновлён — карточек {n_cards}, паков мудрости {len(TITLES)}')


if __name__ == '__main__':
    main()
