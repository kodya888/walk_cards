# wrap_bouquet.py — одноразовый скрипт: обернуть уже сгенерированный букет
# (прозрачный PNG) в бумажную упаковку как на референсе, через 302.AI
# (nanob2 edit). Вход 1 — сам букет, вход 2 — референс упаковки (buket_01).
# Если модель нарисует фон-«шахматку» — потом cut_checker.py.
# Ключ: AI302_API_KEY в 3dtur/.env
# Запуск (python 3.13):
#   C:/Users/ADMIN/AppData/Local/Programs/Python/Python313/python.exe \
#     tools/wrap_bouquet.py bouquet_vert_freeref_1_tr 2
import base64
import io
import json
import sys
import urllib.error
import urllib.request
from pathlib import Path

from PIL import Image, ImageFilter

sys.stdout.reconfigure(encoding='utf-8')

HERE = Path(__file__).resolve().parent             # walk_cards/tools
DATA = HERE.parent / "otladka" / "flower_gen"      # walk_cards/otladka/flower_gen
ENV = Path("C:/Users/ADMIN/Documents/ai_moi/3dtur/.env")
URL = "https://api.302.ai/ws/api/v3/google/nano-banana-2/edit"

PROMPT = (
    "Image 1 is the bouquet to EDIT. Image 2 is a packaging STYLE reference "
    "only. Keep the bouquet in image 1 EXACTLY as it is: same flowers, same "
    "colors, same arrangement, same angle. Add packaging in the style of "
    "image 2: wrap the LOWER part of the bouquet in a clean matte white "
    "paper cone/wrap, neatly folded, slightly translucent at the front, "
    "with the flowers sticking out freely and untouched at the top. "
    "Tie the narrow waist of the wrap below the cone with a PLAIN WHITE "
    "SATIN RIBBON and a small neat bow (completely plain, NO text, NO print "
    "on the ribbon). "
    "Below the bottom edge of the paper wrap several green stems must remain "
    "VISIBLE, sticking out of the wrap (like the reference in image 2). "
    "NO hand, NO person, NO arm, NO sleeve. NO text, NO logos, NO ribbon "
    "with printing on the paper. "
    "The result is isolated on a SOLID FLAT pure magenta background "
    "(#FF00FF), one single flat color filling the whole backdrop - "
    "no gradients, no vignette, no shadows on the backdrop, no floor, "
    "no checkerboard pattern."
)


def key_out_magenta(src: Path) -> Path:
    """Хромакей сплошного фона -> альфа: цвет фона мера по углам,
    удаление только фоновых пикселей, связанных с краями (BFS),
    мягкий край блюром альфы. Внутренние лепестки не трогаются."""
    im = Image.open(src).convert("RGB")
    w, h = im.size
    px = im.load()
    # 1) цвет фона = среднее по угловым рамкам
    frame = 40
    samples = []
    for x in range(frame):
        for y in (list(range(frame)) + list(range(h - frame, h))):
            samples.append(px[x, y])
    for y in range(frame, h - frame):
        for x in (list(range(frame)) + list(range(w - frame, w))):
            samples.append(px[x, y])
    n = len(samples)
    bg = tuple(round(sum(s[i] for s in samples) / n) for i in range(3))
    print(f"[INFO] фон замерен: {bg}")

    def dist(c, t):
        return ((c[0] - t[0]) ** 2 + (c[1] - t[1]) ** 2 + (c[2] - t[2]) ** 2) ** 0.5

    # 2) BFS от краёв по пикселям, близким к фону
    from collections import deque
    mask = bytearray(w * h)                     # 1 = фон
    q = deque()
    for x in range(w):
        q.append((x, 0)); q.append((x, h - 1))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))
    tol = 110.0
    while q:
        x, y = q.popleft()
        i = y * w + x
        if mask[i]:
            continue
        if dist(px[x, y], bg) > tol:
            continue
        mask[i] = 1
        for nx, ny in ((x-1, y), (x+1, y), (x, y-1), (x, y+1)):
            if 0 <= nx < w and 0 <= ny < h:
                q.append((nx, ny))
    n_bg = sum(mask)
    print(f"[INFO] фон: {100 * n_bg / (w * h):.1f}% пикселей")

    # 2б) карманчики: почти-фоновые точки в любом месте (даже в замкнутых
    #     щелях между стеблями) — убираем сразу, они заведомо фон
    for y in range(h):
        for x in range(w):
            i = y * w + x
            if not mask[i] and dist(px[x, y], bg) < 60:
                mask[i] = 1
    # 2в) замкнутые карманы фонового цвета: компоненты до 80k пикселей,
    #     средняя близость к фону небольшая — снимаем целиком
    seen = bytearray(w * h)
    for y0 in range(h):
        for x0 in range(w):
            i0 = y0 * w + x0
            if seen[i0] or mask[i0] or dist(px[x0, y0], bg) > tol:
                continue
            comp = []
            q2 = deque([(x0, y0)])
            seen[i0] = 1
            while q2:
                x, y = q2.popleft()
                comp.append((x, y))
                for nx, ny in ((x-1, y), (x+1, y), (x, y-1), (x, y+1)):
                    if 0 <= nx < w and 0 <= ny < h:
                        j = ny * w + nx
                        if not seen[j] and not mask[j] and dist(px[nx, ny], bg) <= tol:
                            seen[j] = 1
                            q2.append((nx, ny))
            if len(comp) < 80000:
                for x, y in comp:
                    mask[y * w + x] = 1
    print(f"[INFO] фон + карманы: {100 * sum(mask) / (w * h):.1f}% пикселей")

    # 3) альфа: фон=0, остальное=255; размываем край и приглушаем
    #    пурпурный отлив на полупрозрачной кромке
    alpha = Image.new("L", (w, h), 255)
    apx = alpha.load()
    for y in range(h):
        for x in range(w):
            if mask[y * w + x]:
                apx[x, y] = 0
    alpha = alpha.filter(ImageFilter.GaussianBlur(1.2))
    out = im.convert("RGBA")
    out.putalpha(alpha)
    opx = out.load()
    apx = alpha.load()
    # 4) деспилл Пурпурного по кромке: у всех пикселей в 3px от фона
    #    (или полупрозрачных) сдвигаем r и b к g, гасим пурпурную кайму
    for y in range(h):
        for x in range(w):
            a = apx[x, y]
            if a >= 255:
                near_bg = False
                for dy in (-2, -1, 0, 1, 2, 3):
                    for dx in (-2, -1, 0, 1, 2, 3):
                        nx_, ny_ = x + dx, y + dy
                        if 0 <= nx_ < w and 0 <= ny_ < h and apx[nx_, ny_] < 255:
                            near_bg = True
                            break
                    if near_bg:
                        break
                if not near_bg:
                    continue
            r, g, b, _ = opx[x, y]
            if r > g + 20 and b > g + 20:      # пурпурный оттенок
                rg = (r + 2 * g) // 3
                bb = (b + 2 * g) // 3
                opx[x, y] = (rg, g, bb, a)
    dst = src.with_name(src.stem + "_tr.png")
    out.save(dst)
    return dst


def load_key() -> str:
    for line in ENV.read_text(encoding="utf-8").splitlines():
        if line.startswith("AI302_API_KEY="):
            return line.split("=", 1)[1].strip()
    sys.exit("[ERROR] AI302_API_KEY не найден в 3dtur/.env")


def data_uri(path: Path, max_side: int = 1024) -> str:
    # вход ужимаем: для модели важен смысл, выход всё равно 2k
    im = Image.open(path).convert("RGBA")
    im.thumbnail((max_side, max_side))
    buf = io.BytesIO()
    im.save(buf, "PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()


def main() -> None:
    args = sys.argv[1:]
    if not args:
        sys.exit("использование: wrap_bouquet.py <имя_без_.png> [кол-во] [wrap|keep]")
    a0 = args[0]
    # можно передать и путь (с .png), и просто имя из flower_gen
    if "/" in a0 or "\\" in a0 or a0.lower().endswith(".png"):
        src = Path(a0)
    else:
        src = DATA / f"{a0}.png"
    count = int(args[1]) if len(args) > 1 else 1
    start = int(args[3]) if len(args) > 3 else 1   # 4-й арг: с какого номера
    mode = args[2].lower() if len(args) > 2 else "wrap"
    if mode not in ("wrap", "keep", "inspired", "inspired2", "lush",
                    "inspired3", "inspired4", "inspired5", "inspired6",
                    "inspired6b"):
        sys.exit("режимы: wrap | keep | inspired | inspired2 | inspired3 | "
                 "lush | inspired4 | inspired5 | inspired6 | inspired6b")
    if not src.exists():
        sys.exit(f"[ERROR] нет входа {src}")
    key = load_key()

    # inspired / keep: букет уже обёрнут или делаем "по мотивам";
    # референс упаковки не нужен
    if mode == "inspired":
        prompt = (
            "Use the image ONLY as a color palette and mood reference "
            "(soft pastel flowers: peach and pink roses, yellow roses, "
            "lilac and pink lisianthus, white astilbe and gypsophila, "
            "fresh green eucalyptus and buds). Do NOT copy its flowers, "
            "composition or packaging exactly. Create a NEW original "
            "vertical bouquet in that spirit: a rich airy mix of your own "
            "choice (include at least one flower type NOT present in the "
            "reference), wrapped at the bottom in a clean MATTE PINK "
            "paper cone with soft folds, tied with a plain white satin "
            "ribbon. Flowers stick out freely at the top, several green "
            "stems remain visible below the bottom edge of the paper. "
            "Standing perfectly upright. NO hand, NO person, NO text, "
            "NO logos, NO printed ribbon. "
            "Isolated on a SOLID FLAT pure magenta background (#FF00FF), "
            "one single flat color, no gradients, no vignette, no shadows "
            "on the backdrop, no floor."
        )
        images = [data_uri(src)]
    elif mode == "inspired2":
        prompt = (
            "Use the image ONLY as a mood, palette and packaging-style "
            "reference. Do NOT copy its exact flowers or composition. "
            "Create a NEW original vertical bouquet in the same spirit: "
            "two or three white calla lilies rising tall above everything, "
            "several large deep-pink carnations and peony-like blooms, "
            "rich burgundy-fuchsia decorative foliage (dark fern-like "
            "leaves) filling the space between flowers, a few small cream "
            "spray roses low at the front. Wrap the LOWER part in the same "
            "wide paper cone as in the image: matte WHITE paper, pronounced "
            "V shape with two crisp pointed wings rising well above the "
            "flowers line at the back, slightly translucent, tied at the "
            "narrow waist below the cone with a PLAIN WHITE SATIN RIBBON "
            "and a small neat bow (completely plain, NO text or print on "
            "the ribbon). "
            "Several green stems remain visible below the bottom edge of "
            "the wrap. Standing perfectly upright. NO hand, NO person, "
            "NO arm, NO sleeve, NO text, NO logos, NO printed tape. "
            "Isolated on a SOLID FLAT pure magenta background (#FF00FF), "
            "one single flat color, no gradients, no vignette, no shadows "
            "on the backdrop, no floor."
        )
        images = [data_uri(src)]
    elif mode == "inspired3":
        # по мотивам buket_pink_chrys_ref: та же палитра настроения, но
        # НИКАКИХ тёмных цветов и чёрных серединок - партнёру не нравится
        prompt = (
            "Use the image ONLY as a mood and palette reference (romantic "
            "pink bouquet). Do NOT copy its flowers, composition, angles or "
            "the big dark leaf. Create a NEW ORIGINAL joyful pink bouquet, "
            "standing perfectly upright, light and elegant: pink and "
            "creamy-beige roses, soft pink lisianthus, small deep-pink spray "
            "roses, a few white or pale-cream small blooms as accents, fresh "
            "green eucalyptus and light green young foliage between the "
            "flowers. STRICTLY NO dark burgundy or brownish flowers, NO "
            "black centers, NO gray or charcoal shadows inside blooms - "
            "every flower must look fresh, light and clean, warm pink "
            "tones only. NO big dark tropical leaves. "
            "Wrap the LOWER part in the same WIDE paper wrap as in an "
            "elegant florist cone: matte WHITE paper with a pronounced "
            "V shape, two crisp pointed wings rising well above the "
            "flowers line at the back, slightly translucent, flowers "
            "sitting lush and voluminous in the wide opening. The LUSHEST "
            "look: a rich full silhouette like a premium florist "
            "composition, many flowers, generous volume, not a thin "
            "sparse bunch. Tied at the narrow waist below the wrap with "
            "a PLAIN WHITE SATIN RIBBON and a small "
            "neat bow (completely plain, NO text, NO print). Flowers stick "
            "out freely at the top, several green stems remain visible "
            "below the bottom edge of the wrap. NO hand, NO person, NO "
            "arm, NO sleeve, NO text, NO logos, NO printed ribbon. "
            "Isolated on a SOLID FLAT pure magenta background (#FF00FF), "
            "one single flat color, no gradients, no vignette, no shadows "
            "on the backdrop, no floor, no checkerboard pattern."
        )
        images = [data_uri(src)]
    elif mode == "inspired4":
        # по мотивам buket_pink_chrys_ref, но НЕ копия: сохраняем характерные
        # элементы исходника (розовые розы, бордовые цветы, крупный зелёный
        # лист), меняем композицию, убираем чернь в сердцевинах
        prompt = (
            "Use the image ONLY as a palette and mood reference. Do NOT copy "
            "its composition, angles or exact flowers - build a NEW ORIGINAL "
            "designer bouquet in the same palette: soft PINK and CREAM roses, "
            "several DEEP BURGUNDY-WINE dahlias or chrysanthemum-like blooms "
            "as accents, one or two LARGE GLOSSY GREEN BANANA-TYPE tropical "
            "leaves rising above the flowers, fresh green eucalyptus and "
            "light green foliage between the flowers. The burgundy flowers "
            "must be RICH saturated wine red - with CLEAN fresh petals, NO "
            "gray or charcoal shadows, NO blackened burnt centers, NO dusty "
            "purple-black tone; every bloom fresh and vivid. The bouquet is "
            "LUSH and voluminous, a rich full premium florist silhouette, "
            "standing perfectly upright. "
            "Wrap the LOWER part in a matte WHITE paper wrap with a "
            "pronounced V shape, two crisp pointed wings rising well above "
            "the flower line at the back, slightly translucent. Tied at the "
            "narrow waist below the wrap with a PLAIN WHITE SATIN RIBBON "
            "and a small neat bow (completely plain, NO text, NO print). "
            "Several green stems remain visible below the bottom edge of "
            "the wrap. NO hand, NO person, NO arm, NO sleeve, NO text, NO "
            "logos. "
            "Isolated on a SOLID FLAT pure magenta background (#FF00FF), "
            "one single flat color, no gradients, no vignette, no shadows "
            "on the backdrop, no floor, no checkerboard pattern."
        )
        images = [data_uri(src)]
    elif mode == "lush":
        prompt = (
            "Image 1 shows a bouquet of white lilies - use it ONLY as a "
            "flower type, palette and mood reference. Do NOT copy its "
            "composition, stem positions or number of flowers. Create a "
            "NEW ORIGINAL designer bouquet in the same spirit: an "
            "ELEGANT high-end florist composition with a moderate, "
            "well-balanced number of flowers - open white lily blooms, "
            "green unopened lily buds, dark green leaves - arranged in a "
            "loose airy shape, NOT a dense mass. The bouquet has the SAME "
            "orientation as in the reference: WIDE and slightly DIAGONAL "
            "across the frame, flower faces toward the viewer. IMPORTANT: "
            "the ENTIRE bouquet must fit fully inside the image with "
            "clear free space around it on all sides (nothing cut off by "
            "the frame edges). At the very bottom, the stems are gathered "
            "into a small clean matte WHITE paper cone that is BARELY "
            "visible (only the bottom 10-15% of the image), tied at its "
            "narrow waist with a PLAIN WHITE SATIN RIBBON and a small "
            "neat bow (completely plain, NO text, NO print on the "
            "ribbon). Several green stems remain visible below the "
            "bottom edge of the wrap. NO hand, NO person, NO arm, NO "
            "sleeve, NO text, NO logos, NO printed ribbon. "
            "Isolated on a SOLID FLAT pure magenta background (#FF00FF), "
            "one single flat color, no gradients, no vignette, no shadows "
            "on the backdrop, no floor."
        )
        images = [data_uri(src)]
    elif mode == "inspired5":
        # по мотивам ish5 (pastel gerbera ref): те же цветы, но НЕ копия -
        # другая композиция, без руки, без логотипа на бумаге
        prompt = (
            "Use the image ONLY as a palette and flower-type reference. "
            "Do NOT copy its composition, angles or exact flower positions - "
            "build a NEW ORIGINAL designer bouquet from the SAME kinds of "
            "flowers: pink roses, cream and white roses, white gerbera "
            "daisies with pale centers, soft pink carnations, one peach "
            "hydrangea cluster, a few spiky green eryngium thistle flowers, "
            "pale lilac-pink painted fern leaves and variegated striped "
            "green foliage. Every flower must look fresh and clean, soft "
            "pastel tones only. The bouquet is LUSH and airy, wide fan-like "
            "silhouette, standing perfectly upright. "
            "Wrap the LOWER part in a clean matte WHITE paper wrap with a "
            "pronounced V shape, slightly translucent, tied at the narrow "
            "waist with a PLAIN WHITE SATIN RIBBON and a small neat bow "
            "(completely plain, NO text, NO print). Several green stems "
            "remain visible below the bottom edge of the wrap. NO hand, "
            "NO person, NO arm, NO sleeve, NO text, NO logos, NO printed "
            "tape on the paper. "
            "Isolated on a SOLID FLAT pure magenta background (#FF00FF), "
            "one single flat color, no gradients, no vignette, no shadows "
            "on the backdrop, no floor, no checkerboard pattern."
        )
        images = [data_uri(src)]
    elif mode == "inspired6":
        # по мотивам ish_6 (женщина с ярким микс-букетом): те же цветы,
        # но НЕ копия - другая композиция, без человека, без стикера
        prompt = (
            "Use the image ONLY as a palette and flower-type reference. "
            "Do NOT copy its composition, angles or exact flower positions, "
            "and do NOT include the person - build a NEW ORIGINAL designer "
            "bouquet from the SAME kinds of flowers: three bright YELLOW "
            "roses, a lilac-purple HYDRANGEA cluster, a tall lavender "
            "DELPHINIUM spike, one coral-red RANUNCULUS-like garden bloom, "
            "a few small PALE PINK spray roses, small lilac "
            "carnations/statice, thin decorative RED branches, one "
            "variegated striped green CALATHEA leaf and a touch of pale "
            "pink raffia fiber. Every flower must look fresh and clean. "
            "The bouquet is LUSH and airy with a lively color mix, "
            "standing perfectly upright in a NEW arrangement different "
            "from the reference: yellow roses distributed on different "
            "heights, hydrangea low at the front. "
            "Wrap the LOWER part in a clean matte WHITE paper wrap with a "
            "pronounced V shape, slightly translucent, tied at the narrow "
            "waist with a PLAIN WHITE SATIN RIBBON and a small neat bow "
            "(completely plain, NO text, NO print). Several green stems "
            "remain visible below the bottom edge of the wrap. NO hand, "
            "NO person, NO arm, NO sleeve, NO text, NO logos, NO printed "
            "tape on the paper. "
            "Isolated on a SOLID FLAT pure magenta background (#FF00FF), "
            "one single flat color, no gradients, no vignette, no shadows "
            "on the backdrop, no floor, no checkerboard pattern."
        )
        images = [data_uri(src)]
    elif mode == "inspired6b":
        # inspired6 + доработка: никакого сухоцвета, торчащего за силуэт,
        # вся рафия/паутина внутри силуэта букета
        prompt = (
            "Use the image ONLY as a palette and flower-type reference. "
            "Do NOT copy its composition, angles or exact flower positions, "
            "and do NOT include the person - build a NEW ORIGINAL designer "
            "bouquet from the SAME kinds of flowers: three bright YELLOW "
            "roses, a lilac-purple HYDRANGEA cluster, a tall lavender "
            "DELPHINIUM spike, one coral-red RANUNCULUS-like garden bloom, "
            "a few small PALE PINK spray roses, small lilac "
            "carnations/statice, thin decorative RED branches, one "
            "variegated striped green CALATHEA leaf and a touch of pale "
            "pink raffia fiber. Every flower must look fresh and clean. "
            "The bouquet is LUSH and airy with a lively color mix, "
            "standing perfectly upright. STRICT SILHOUETTE RULE: NOTHING "
            "sticks out beyond the overall bouquet silhouette - NO small "
            "dried gray ball flowers, NO stray thin web fibers, NO dust "
            "wisps outside the flowers; the pale pink raffia fiber lies "
            "compact among the flowers, fully within the silhouette; all "
            "outer edges belong to clean recognizable flowers, leaves or "
            "the paper wrap only. "
            "Wrap the LOWER part in a clean matte WHITE paper wrap with a "
            "pronounced V shape, slightly translucent, tied at the narrow "
            "waist with a PLAIN WHITE SATIN RIBBON and a small neat bow "
            "(completely plain, NO text, NO print). Several green stems "
            "remain visible below the bottom edge of the wrap. NO hand, "
            "NO person, NO arm, NO sleeve, NO text, NO logos, NO printed "
            "tape on the paper. "
            "Isolated on a SOLID FLAT pure magenta background (#FF00FF), "
            "one single flat color, no gradients, no vignette, no shadows "
            "on the backdrop, no floor, no checkerboard pattern."
        )
        images = [data_uri(src)]
    else:
        prompt = PROMPT
        ref = DATA / "buket_01.png"
        images = [data_uri(src), data_uri(ref, 768)]

    payload = {
        "images": images,
        "prompt": prompt,
        "aspect_ratio": "3:4",
        "resolution": "2k",
        "enable_base64_output": True,
        "enable_sync_mode": True,
    }
    data = json.dumps(payload, ensure_ascii=False).encode("utf-8")

    for i in range(start, start + count):
        # результат кладём рядом с входом (если вход в flower_gen — как раньше)
        out = src.parent / f"{src.stem}_wrapped_{i}.png"
        print(f"[INFO] nanob2 wrap #{i} -> {out.name} (ждём...)")
        req = urllib.request.Request(
            URL, data=data, method="POST",
            headers={"Authorization": f"Bearer {key}",
                     "Content-Type": "application/json",
                     "User-Agent": "wc-gen/1.0"})
        try:
            with urllib.request.urlopen(req, timeout=900) as resp:
                body = json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            sys.exit(f"[ERROR] HTTP {e.code}: {e.read().decode('utf-8', 'replace')[:800]}")
        d = body.get("data") if isinstance(body, dict) else None
        raw = None
        for container in (d, body):
            if not isinstance(container, dict):
                continue
            outs = container.get("outputs")
            if isinstance(outs, list) and outs:
                raw = outs[0] if isinstance(outs[0], str) else outs[0].get("url")
                break
            if isinstance(container.get("url"), str):
                raw = container["url"]
                break
        if not raw:
            sys.exit(f"[ERROR] не понял ответ: {json.dumps(body)[:600]}")
        if raw.startswith("http"):
            with urllib.request.urlopen(
                    urllib.request.Request(raw, headers={"User-Agent": "wc-gen/1.0"}),
                    timeout=300) as r:
                out.write_bytes(r.read())
        else:
            if raw.startswith("data:"):
                raw = raw.split(",", 1)[1]
            out.write_bytes(base64.b64decode(raw))
        print(f"[INFO] сохранено: {out}")
        print(f"[OK] хромакей: {key_out_magenta(out)}")


if __name__ == "__main__":
    main()
