# -*- coding: utf-8 -*-
"""
Подготовка фото пака «Турист.Мир-1» для приложения «Гуляю-собираю».

Источник: prototip_turist_mir1/img/*.jpg (финальный прототип пака).
Результат:
  img/turist/NN_name.webp        — 1000x529 (полное фото, для большой карточки)
  img/turist/thumbs/NN_name.webp  — 320x169 (мини-карточка в сетке коллекции)

Все фото приводятся к пропорции 1.89 (окно открытки) — как в прототипе:
если исходник шире/уже, кадрируем по центру (то же, что делал object-fit:cover
в прототипе), затем ужимаем.

Запуск:
  C:/Users/ADMIN/AppData/Local/Programs/Python/Python313/python.exe tools/prep_turist_app.py
"""

import os
import sys

from PIL import Image

sys.stdout.reconfigure(encoding="utf-8")

ROOT = r"C:\Users\ADMIN\Documents\ai_moi\walk_cards"
SRC = os.path.join(ROOT, "prototip_turist_mir1", "img")
DST = os.path.join(ROOT, "img", "turist")
DST_TH = os.path.join(ROOT, "img", "turist", "thumbs")

ASPECT = 1.89
FULL_W = 1000
THUMB_W = 320

# имя файла -> (номер, короткое имя для файла)
FILES = [
    ("diveevo.jpg",       1,  "diveevo"),
    ("moskva.jpg",        2,  "moskva"),
    ("peterburg.jpg",     3,  "peterburg"),
    ("antalya.jpg",       4,  "antalya"),
    ("blue_mosque.jpg",   5,  "blue_mosque"),
    ("istanbul.jpg",      6,  "istanbul"),
    ("cairo.jpg",         7,  "cairo"),
    ("pyramids.jpg",      8,  "pyramids"),
    ("sharm.jpg",         9,  "sharm"),
    ("bangkok.jpg",      10,  "bangkok"),
    ("pattaya.jpg",      11,  "pattaya"),
    ("wat_arun.jpg",     12,  "wat_arun"),
    ("nyachang.jpg",     13,  "nyachang"),
    ("halong.jpg",       14,  "halong"),
    ("hanoi.jpg",        15,  "hanoi"),
    ("barcelona.jpg",    16,  "barcelona"),
    ("sagrada.jpg",      17,  "sagrada"),
    ("ibiza.jpg",        18,  "ibiza"),
    ("berlin.jpg",       19,  "berlin"),
    ("hamburg.jpg",      20,  "hamburg"),
    ("neuschwanstein.jpg", 21, "neuschwanstein"),
    ("lisboa.jpg",       22,  "lisboa"),
    ("porto.jpg",        23,  "porto"),
    ("pena.jpg",         24,  "pena"),
]


def crop_to_aspect(im, aspect=ASPECT):
    """Кадрирование по центру под нужную пропорцию (как object-fit:cover)."""
    w, h = im.size
    if w / h > aspect:            # слишком широкая — режем по бокам
        new_w = int(round(h * aspect))
        left = (w - new_w) // 2
        return im.crop((left, 0, left + new_w, h))
    new_h = int(round(w / aspect))  # слишком высокая — режем сверху и снизу
    top = (h - new_h) // 2
    return im.crop((0, top, w, top + new_h))


def main():
    os.makedirs(DST, exist_ok=True)
    os.makedirs(DST_TH, exist_ok=True)
    total = 0
    for src_name, no, short in FILES:
        src = os.path.join(SRC, src_name)
        im = Image.open(src).convert("RGB")
        im = crop_to_aspect(im)
        w, h = im.size
        full = im.resize((FULL_W, int(round(FULL_W / ASPECT))), Image.LANCZOS)
        thumb = im.resize((THUMB_W, int(round(THUMB_W / ASPECT))), Image.LANCZOS)
        name = "%02d_%s" % (no, short)
        p_full = os.path.join(DST, name + ".webp")
        p_th = os.path.join(DST_TH, name + ".webp")
        full.save(p_full, "WEBP", quality=76, method=6)
        thumb.save(p_th, "WEBP", quality=74, method=6)
        kb = os.path.getsize(p_full) / 1024.0
        total += kb
        print("%-24s %sx%s -> %s  %.0f КБ" % (src_name, w, h, name + ".webp", kb))
    print("готово: полных %.0f КБ, мини %.0f КБ" %
          (total, sum(os.path.getsize(os.path.join(DST_TH, f)) for f in os.listdir(DST_TH)) / 1024.0))


if __name__ == "__main__":
    main()
