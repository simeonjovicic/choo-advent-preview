# Choo Advent 2026 – Tagesposts

Interne Seite zum Posten der täglichen Advent-Posts (Tag 1–24):
- jede Slide in **Originalqualität** (1080 × 1440, bytegleich zur Vorlage, keine Neukomprimierung)
- pro Tag **alle Slides als ZIP** (unkomprimiert gespeichert) inkl. Caption
- am Handy **„In Fotos sichern“** über das Teilen-Menü
- **Caption kopieren** mit einem Tipp

Direktlink auf einen Tag: `…/#tag-08`. Ohne Link springt die Seite zum heutigen Tag.

## Aktualisieren
`_werkzeug/tool/build_site.py` kopiert fertige Tage aus `Advent/tage/tagNN/` nach `tage/` und schreibt `data/tage.js`. Danach committen und pushen.

## Cloudflare Pages
- Framework preset: **None**
- Build command: *(leer lassen)*
- Build output directory: **/**

`_headers` setzt `noindex`, damit die Seite nicht in Suchmaschinen auftaucht.
