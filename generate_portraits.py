import json
import re
import urllib.request
from pathlib import Path
import fitz

ROOT = Path(__file__).resolve().parent
PDF_URL = "https://www.documentenseignant.com/docs/BIOGRAPHIE%20DES%20PERSONNAGES.pdf"
DATA = ROOT / "personnages-historiques.js"
OUT = ROOT / "portraits"
OUT.mkdir(exist_ok=True)

raw = DATA.read_text(encoding="utf-8")
match = re.search(r"window\.PERSONNAGES_HISTORIQUES\s*=\s*(\{.*\})\s*;?\s*$", raw, re.S)
if not match:
    raise RuntimeError("Impossible de lire les données des personnages")
data = json.loads(match.group(1))

pdf_path = ROOT / "source-personnages.pdf"
request = urllib.request.Request(PDF_URL, headers={"User-Agent": "Mozilla/5.0"})
with urllib.request.urlopen(request, timeout=90) as response, pdf_path.open("wb") as target:
    target.write(response.read())

doc = fitz.open(pdf_path)
created = 0
for person in data["people"]:
    person_id, name, dates, role, facts, page_number, crop = person
    page_index = int(page_number) - 1
    if page_index < 0 or page_index >= len(doc):
        print(f"Page invalide pour {name}: {page_number}")
        continue
    x, y, width, height = crop
    rect = fitz.Rect(x, y, x + width, y + height)
    page = doc[page_index]
    rect = rect & page.rect
    if rect.is_empty:
        print(f"Zone vide pour {name}")
        continue
    pix = page.get_pixmap(matrix=fitz.Matrix(3, 3), clip=rect, alpha=False)
    pix.save(OUT / f"personnage-{person_id}.jpg", jpg_quality=88)
    created += 1

if created == 0:
    raise RuntimeError("Aucun portrait n'a été généré")
print(f"{created} portraits individuels générés.")
pdf_path.unlink(missing_ok=True)
