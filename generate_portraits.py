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
# Regrouper les personnages par page et calculer les bandes horizontales
# séparant leurs fiches. Chaque image conserve toute la largeur de la fiche :
# photo à gauche et biographie complète à droite.
by_page = {}
for person in data["people"]:
    if len(person) < 7 or not person[6]:
        continue
    page_index = int(person[5]) - 1
    if 0 <= page_index < len(doc):
        box = person[6]
        center_y = float(box[1]) + float(box[3]) / 2
        by_page.setdefault(page_index, []).append((center_y, person))

created = 0
for page_index, entries in by_page.items():
    page = doc[page_index]
    entries.sort(key=lambda item: item[0])
    centers = [item[0] for item in entries]
    for index, (center_y, person) in enumerate(entries):
        person_id, name = person[0], person[1]
        top = 0 if index == 0 else (centers[index - 1] + center_y) / 2
        bottom = page.rect.height if index == len(entries) - 1 else (center_y + centers[index + 1]) / 2
        # Marges de sécurité limitées aux séparateurs entre fiches.
        rect = fitz.Rect(0, max(0, top - 2), page.rect.width, min(page.rect.height, bottom + 2))
        if rect.is_empty:
            print(f"Zone vide pour {name}")
            continue
        pix = page.get_pixmap(matrix=fitz.Matrix(3, 3), clip=rect, alpha=False)
        pix.save(OUT / f"fiche-personnage-{person_id}.jpg", jpg_quality=94)
        created += 1

if created == 0:
    raise RuntimeError("Aucun portrait n'a été généré")
print(f"{created} fiches complètes de personnages générées en haute résolution.")
pdf_path.unlink(missing_ok=True)
