# Werkzeuge für die Web-Fassung der Scherbenwelt-Karte

Die Web-Seite liegt im Zweig `gh-pages` und wird aus einer exportierten Spielerkarte (`Scherbenwelt_Spielerkarte_*.html`) erzeugt.
Arbeitsstand und Spielerexport bleiben dabei unverändert; alle Regeln unten gelten nur für die Web-Seite.

## Ablauf bei einem Karten-Update

```
git clone https://github.com/BoHMaybe/Scherbenwelt-Karte.git karte
git -C karte worktree add ../seite gh-pages
python3 karte/werkzeug/build.py   <Spielerkarte.html> /tmp/web
python3 karte/werkzeug/pruefen.py <Spielerkarte.html> /tmp/web          # muss mit "ALLES OK" enden
python3 karte/werkzeug/uebernehmen.py /tmp/web seite
git -C seite add -A && git -C seite commit -m "Web-Fassung auf Stand ..." && git -C seite push origin gh-pages
```

Abhängigkeiten: Python 3, Pillow, Playwright mit Chromium.
Nicht veröffentlicht wird je der Arbeitsstand der Spielleitung, nur die exportierte Spielerkarte.

## Was `build.py` macht

| Schritt | Inhalt |
|---|---|
| Aufteilen | eingebettete Bilder und Musik ab 20 KB werden als Dateien nach `a/` ausgelagert (Name = Prüfsumme), JPEG wird zu WebP (Qualität 80), wenn kleiner |
| Bilder | seit V10.94 verweist die Spielerkarte auf `bilder/<name>`; die verwiesenen Dateien werden aus dem Ordner `bilder/` des Zweigs `gh-pages` in den Zielordner kopiert (drittes Argument, Vorgabe `../../scherbenwelt-karte/bilder`) |
| Programmanpassung | drei Stellen, die eingebettete Daten voraussetzten (Compendium-Bilder, Wappen, Musik), akzeptieren auch Dateiverweise; jede Stelle wird mit Zähler geprüft, ein geänderter Programmstand bricht den Umbau ab |
| Suchmaschinen | `noindex,nofollow` |
| Boxen beim Öffnen | nur die Liste `KEEP` ist angewählt, alles andere aus und einschaltbar |
| Teleportverbindungen | sichtbar nur, wenn beide Orte besucht sind oder ein Ort „Widerstand“ hat, nie bei einem Ende „Tendenz Loyal“ oder „Imperiumstreu“; gesperrte Ziele werden aus den Daten entfernt |
| Reisejournal | Bilder an Einträgen „Legendäre Kreatur“ werden entfernt (Fremdillustrationen), Text bleibt |
| Panorama (`pano_inject.py`) | Link „Panorama ansehen“ im Ortsfenster bei Orten ab `PANO_MIN` Einwohnern oder mit Typ aus `PANO_TYPEN` (Großstadt, Stadt, Bezirkszentrum, Kartenort, Landschaft / besonderer Ort), sobald `panorama/<Siedlungs-ID>.webp` (auch .jpg/.jpeg/.png, auch kleingeschrieben) vorliegt; ebenso im Fundortfenster der entdeckten Fundorte mit `panorama/<POI-ID>.webp` (z. B. `POI-DSC-026.webp`); Vollbild über der Karte, Schließen mit X oder Esc |
| Darstellung (`pano_inject.py`) | Link „Darstellung“ im Heer- und Flottenfenster der Karte und im Compendium (Söldnereintrag: zugehöriges Söldnerheer bzw. -flotte; Machtgruppeneintrag: alle Heere und Flotten der Spielerdatei mit dieser Machtgruppe als Träger, bei Heeresverbänden jedes beteiligte Haus), sobald `darstellung/<Kennung>.webp` vorliegt (z. B. `FH-S008`, `FF-0139`, `FH-0503`, `VB-002`, `CU-A01`); Karte und Compendium öffnen dieselbe Datei im Vollbild |

## Panoramabilder

Liegen dauerhaft im Zweig `gh-pages` im Ordner `panorama/` und werden von `uebernehmen.py` nie verändert.

```
python3 karte/werkzeug/panorama_bild.py  <Bild> <Siedlungs-ID> seite       # verkleinert auf 2400 px, WebP 200-400 KB
python3 karte/werkzeug/panorama_liste.py <Spielerkarte.html> liste.csv seite # Orte und Fundorte mit Dateinamen und Bildstand
```

Dateinamen in Großbuchstaben ablegen (z. B. `BER-S112.webp`, Fundorte `POI-BER-012.webp`). Neue Bilder wirken sofort, ohne Karten-Update.
Das Repository ist öffentlich: nur eigene oder KI-erzeugte Bilder, keine Bilder geheimer Orte.

## Darstellungsbilder (Heere und Flotten)

Liegen dauerhaft im Zweig `gh-pages` im Ordner `darstellung/` (nur online, nicht im Arbeitsstand) und werden von `uebernehmen.py` nie verändert.

```
python3 karte/werkzeug/panorama_bild.py <Bild> <Kennung> seite 2400 darstellung   # z. B. FH-S008, FF-0139, VB-002
```

## Ausgelagerte Bilder (seit V10.94)

Große Bilder (Compendium-Bildblöcke ohne Wappen, Scherbenkarten, Weltkarte; ab 20 KB) liegen nicht mehr im Arbeitsstand:

| Ablage | Verweis in den Daten | Inhalt |
|---|---|---|
| Zweig `gh-pages`, Ordner `bilder/` (öffentlich) | `bilder/<name>` | Bilder in Einträgen und Karten, die in der Spielerkarte stehen, auch geschwärzte |
| Repo `BoHMaybe/scherbenwelt-sl`, Ordner `bilder/` (privat) | `slbild:<name>` | Bilder in Einträgen und Karten nur für die Spielleitung; nie in der Spielerkarte |

`<name>` = erste 16 Zeichen der SHA-1-Prüfsumme des Base64-Inhalts + Endung; der Inhalt wird nicht neu kodiert. Der lokal geöffnete Arbeitsstand lädt `bilder/` von der Webseite und `slbild:` über die GitHub-API mit dem SL-Schlüssel (Schaltfläche unten links, Schlüssel nur im Browser). `bilder/` wird von `uebernehmen.py` nur ergänzt, nie bereinigt.

Nach jeder Änderung, die neue Bilder einbettet (z. B. `compendium_bilder.py`), wird ausgelagert:

```
python3 karte/werkzeug/auslagern.py <Arbeitsstand_ein.html> <Arbeitsstand_aus.html> <Spielerkarte.html> seite <scherbenwelt-sl> karte/werkzeug/patch1094.js
```

Die Spielerkarte dient nur zur Einordnung öffentlich/SL (Einträge und Karten, die sie enthält). Der Lauf ist wiederholbar; bereits ausgelagerte Bilder bleiben unverändert. Danach beide Repos committen und pushen, dann Spielerexport und Web-Fassung wie oben. `build.py` kopiert die verwiesenen Dateien aus `bilder/` in den Zielordner und bricht ab, wenn ein `slbild:`-Verweis in der Spielerkarte steht.

## Bilder im Compendium des Arbeitsstands

```
python3 karte/werkzeug/compendium_bilder.py <Arbeitsstand.html> <Bildordner> <Ausgabe.html>
```

Zuordnung über den Dateinamen: `TITEL-<Kürzel>` (Titelbild im Geschichtseintrag der Scherbe), `bau-<…>` (Konzeptzeichnung als erster Block im Gebäudeeintrag, wie bei den Schiffen), `legion-<…>-ausruestung` / `-sondergeraet` (am Anfang des Abschnitts „Ausrüstung“; dort für Spieler geschwärzt bis zur Freigabe im Eintrag), `waffe-<name>` / `modul-<name>` (Konzeptblatt im Geschützkatalog bzw. Modulkatalog, unter der Tabelle des Platzes bzw. der Kategorie, zweispaltig in Katalogreihenfolge; Name wie im Katalog, Umlaute als ae/oe/ue, z. B. `waffe-leichte-balliste`, `modul-aethersegel`). Armadas erhalten keine eigenen Ausrüstungsbilder. Gespeichert wird über den Speicherweg der App; ein erneuter Lauf mit gleichem Dateinamen ersetzt das Bild. Danach `auslagern.py` (siehe oben), dann Spielerexport und Web-Fassung wie oben.


## Anmeldung (Stufe 2a, V10.95)

- `login_bauen.py <webdir/index.html> <Arbeitsstand.html> <gh-pages> <scherbenwelt-sl> [test|live]` – nach jedem Web-Build ausführen.
  - `daten/spieler.bin`: Spieler-Webfassung, gzip + AES-256-GCM. `daten/stand.json`: Stand und Schlüsselkennung.
  - `scherbenwelt-sl/sl/teile/`: SL-Fassung, gzip in Teilen zu 2 MB plus index.json (privat). Teile, weil GitHub API-Abrufe nach etwa 10 s abbricht.
  - `scherbenwelt-sl/zugang/spielerschluessel.txt`: Datenschlüssel; einmal erzeugt, danach wiederverwendet (sonst müssen alle Zugänge neu erzeugt werden).
  - `test`: Hülle nach `test/index.html` (Live-Seite unverändert). `live`: Hülle ersetzt `index.html` – erst nach Freigabe; dann zusätzlich die unverschlüsselte Fassung aus der Git-Geschichte entfernen (Geschichte zusammenfassen).
- `login_huelle.html`: Anmeldeseite. Lädt `zugang/zugaenge.json`, entschlüsselt den Eintrag (PBKDF2-SHA256 600 000, AES-GCM), öffnet Spieler- oder SL-Fassung per document.write mit `<base href>` auf die Seitenwurzel. Abmelden unten rechts.
- `Zugangswerkzeug.html`: lokal im Browser öffnen; erzeugt/ändert `zugaenge.json` je Benutzer (Rolle, Tokens, Repo, Datenschlüssel), prüft Anmeldungen. Datei nach `gh-pages/zugang/` hochladen.

### Ablauf nach jeder Sitzung (ab Umstellung 26.11.2026)

1. `python3 build.py <Spielerkarte.html> <webdir> [Bilderordner]`
2. `python3 pruefen.py <Spielerkarte.html> <webdir>` → „ALLES OK“
3. `python3 uebernehmen.py <webdir> <gh-pages>` (a/, bilder/; index.html bleibt die Login-Hülle)
4. `python3 login_bauen.py <webdir>/index.html <Arbeitsstand.html> <gh-pages> <scherbenwelt-sl> live` (immer nach 3, damit die SL-Fassung nur auf vorhandene a/-Dateien verweist)
5. gh-pages und scherbenwelt-sl committen und pushen.

Backup der Webseite vor der Umstellung: privates Repo scherbenwelt-sl, Zweig `backup-web-vor-login-2026-11-26` (vollständig mit Geschichte).

### Stufe 2b (V10.95)

- `app/abfrage.js` (nach `gh-pages/app/`): fragt im geöffneten Atlas `scherbenwelt-sl/steuerung/stand.json` nach Zeitplan ab und zeigt bei neuer Fassung „Neu laden“. Bedingte Abfragen (ETag), im Hintergrund keine Abfrage.
- `scherbenwelt-sl/steuerung/zeitplan.json`: Zeitplan, vom SL auf GitHub bearbeitbar (wird von login_bauen.py nie überschrieben). Wirkt spätestens nach 1 Stunde.
- `scherbenwelt-sl/steuerung/stand.json`: Kennung der aktuellen Spieler- und SL-Fassung (schreibt login_bauen.py).
- Gerätespeicher: Die Anmeldeseite hält die zuletzt geladene Fassung in IndexedDB („scherbenwelt“); neu geladen wird nur bei geänderter Kennung. Abmelden löscht den Gerätespeicher.
- App: `app/manifest.webmanifest`, Symbole in `app/`, `sw.js` (nur für die Installation, ohne Zwischenspeicher).

## V10.95 · Spielerbögen (Stufe 3)

- `apply95.py <v10_94.html> patch1095.js <v10_95.html>`: neuer Hauptreiter „Spielerbögen“ (Unterreiter Schiffe), Schiffsbogen aus Tabellen dorthin verschoben, `delete r.online` in der Spielerdatei.
- Online: Spieler speichern in `BoHMaybe/scherbenwelt-<name>/boegen/schiffe.json` (Token „eigen“), automatisch 15 s nach Änderung bzw. „Jetzt speichern“, beim Verlassen/Ausblenden sofort. Konflikt (anderes Gerät): letzte Speicherung gewinnt.
- SL: Spielerliste aus `scherbenwelt-sl/steuerung/spieler.json` (bearbeitbar); „Online-Stand übernehmen“ schreibt `atlas.online.schiffe` in den Arbeitsstand (nicht in die Spielerdatei).
- `test_online.py`: Ablauf gegen nachgebautes GitHub (Spieler anlegen/speichern/neu laden/löschen, SL bearbeiten mit Konflikt, Übernahme).

## V10.96 · Automatischer Online-Abgleich (Stufe 4)

- `online/apply96.py <v10_95.html> online <v10_96.html>`: Hook (`ops.js` + `hook1096.js`) vor dem Atlas-Programm, `patch1096.js` am Ende, `[data-sw]` beim Speichern entfernt, `online`/`onlineImport` nie in der Spielerdatei.
- SL-Fassung im Web: Änderungen am Atlas werden per Vergleich je Hauptschlüssel erkannt (Ereignisse, `v7Dirty`, `status()`), nach 10 s in `scherbenwelt-sl/online/aenderungen.json` gespeichert (Basis = SHA-1 des Atlas-Datentexts des Masters), 2 min nach der letzten Änderung `online/veroeffentlichen.json` → GitHub-Ablauf `.github/workflows/veroeffentlichen.yml`.
- Ablauf: `werkzeug/online_veroeffentlichen.py` setzt `master/teile` zusammen, wendet die Änderungen an, exportiert (exp.py) und baut (build.py, Bilderordner „-“), schreibt `online/spieler-ops.json` (Unterschied zu `daten/spieler-basis.json.gz`), `steuerung/stand.json` (spieler_v) und `online/status.json`.
- Anmeldeseite: SL lädt `online/aenderungen.json`, Spieler `online/spieler-ops.json` und wenden sie beim Laden an (`window.SW_OPS`).
- Vor jedem Hochladen durch Claude: `online/online_uebernehmen.py <Arbeitsstand> <scherbenwelt-sl> <aus.html>` (Arbeitsstand gewinnt), dann `SW_OPS_UEBERNOMMEN=1 python3 login_bauen.py … live`.
- Tests: `online/test_flow.py` (Phasen sl, spieler, lokal; vorher `online_veroeffentlichen.py` im SL-Ordner ausführen).

## V10.97 · Spielerbögen Heere und Gebäude, Prüfstempel (Stufe 5)

- `online/apply97.py <v10_96.html> online <v10_97.html>`: `patch1097.js`, Besitz `sl7.owner` (CU-A01 → blutaar).
- Spieler-Repo: `boegen/heere.json` (Anträge), `boegen/gebaeude.json`; SL-Repo: `online/freigaben.json` (Stempel-Fingerabdrücke je Bogen, Status der Anträge).
- Spielerdatei: `besitz` (vollständige Heerdaten je Besitzer, beim Export aus dem SL-Stand erzeugt).
- Gebäude: Menge = Grundmenge × fP × cr; Gewinn = Grundgewinn × ((1+K)·f − K), f = fP·cr·tf·rt, K = 0,15 (Fixkostenanteil, für Spieler nicht angezeigt).
- Test: `online/test97.py` (Spieler bernd mit CU-A01/FH-0503 in einer Testkopie, SL genehmigt und stempelt).

## V10.98 · Verschlankung und Ladezeiten

Reihenfolge: `v1098/auslagern98.py <v10_97.html> <A.html> <gh-pages>` → `v1098/oeko98_einbauen.py <A.html> <B.html>` → `v1098/oeko_cache.py <B.html> <Arbeitsstand_v10_98.html>` → Spielerexport (`online/exp.py`) → `build.py` → `pruefen.py` → `uebernehmen.py` → `medien/` nach gh-pages kopieren → `login_bauen.py … live`.
- Punkte 1–2 (`auslagern98.py`): Musik und Krankheitsstudien (≥ 20 KB) nach `gh-pages/medien/<sha1-16>.<ext>`; lokal geöffnet lädt `swMedia()` sie von der Webseite. Journalmedien, Startbild, Legionsbilder bleiben eingebettet.
- Punkt 3: Excel-Bibliothek nur im lokalen Arbeitsstand (build.py und SL-Webfassung entfernen sie; Excel-Import zeigt dort einen Hinweis).
- Punkt 4 (`oeko98.js`, `oeko_cache.py`): Wirtschafts-Startspeicher. Die Lieferkettenrechnung beim Start wird aufgezeichnet und als `atlas-eco` (`data-sw`, beim Speichern/Export entfernt) eingebettet. Verwendung nur bei gleichem Programm, gleichen Daten, gleichen Online-Änderungen, Bit-gleichem Zustand vor jeder Rechnung (ganzer Atlas, Faktoren, Ausgangswerte, Hilfswerte), Chromium mit gleichem Exponential-Prüfwert und nur vor der ersten Bedienung. Das Werkzeug prüft nach dem Einbetten den Gesamtzustand (Atlas + Programmwerte) gegen die Rechnung ohne Speicher; bei Abweichung wird ohne Speicher geschrieben (Rückgabe 2). `login_bauen.py` zeichnet die SL-Webfassung eigens auf (`SW_OEKO=0` schaltet ab).
- Punkt 6 (`lazy98.js`, build.py): Spieler-Webfassung enthält Compendium-Seiten je Eintrag gepackt (`z0:`/`z1:` + Base64(Deflate(JSON))); sie werden beim ersten Lesen von `pages` entpackt. `online_veroeffentlichen.py` vergleicht entpackt (Spieler-Änderungen bleiben inhaltlich). Lokaler Arbeitsstand und SL-Fassung unverändert vollständig.

## V10.99 · Kleine Korrekturen
- `v1099/apply99.py`: Überschrift „Reisejournal“, Reiterleiste auf dem Handy (≤ 560 px, Touch) zweizeilig. Danach `v1098/oeko_cache.py`.

## V11.00 · Würfel und Flüstern (Stufe 6)
- `v1100/apply1100.py <v10_99.html> <aus.html>` baut `patch1100.js` ein (nur Programm), danach `v1098/oeko_cache.py`. Schriften `v1100/fonts/` (SIL OFL 1.1) nach `gh-pages/medien/fonts/`.
- Ablage: offene Würfe `scherbenwelt-tisch/wuerfe/<benutzer>.json`, Würfelstil `scherbenwelt-tisch/stil/<benutzer>.json`, verdeckte Würfe `<Spieler-Repo>/wuerfe/verdeckt.json` bzw. `scherbenwelt-sl/tisch/sl-verdeckt.json`, Flüstern `<Spieler-Repo>/fluestern/spieler.json` (Spieler) und `fluestern/sl.json` (SL); je Benutzer 300 Würfe, Nachrichten 90 Tage.
- Abfrage im Takt von `steuerung/zeitplan.json`, zusätzlich beim Öffnen der Fenster. Spieler schreiben mit dem Token „eigen“ (Zugriff auf eigenes Repo und scherbenwelt-tisch).
- Test: `v1100/t2.py` (nachgebautes GitHub mit Tisch-Repo; Spieler bernd und SL: Würfe offen/verdeckt, Flüstern, Schiffsbogen-Würfel, Würfelstil, 90-Tage-Löschung).

## V11.01 · Spielerbogen Heere: Faktoren je Lage
- `v1101/apply1101.py <v11_00.html> <aus.html>` baut `patch1101.js` ein (nur Programm), danach `v1098/oeko_cache.py`.
- `v1097HeerDaten` erhält `kk` aus `v97Calc('army',a)` (Kampfkraft je Zeile, F, alle Lagen mit Faktor und Kampfkraft, inkl. SL-Handfaktoren) und, wo ein Kampfwert besteht, „Kämpfen wie“ aus `v1zxEff(a)`. Der Bogen zeigt die Tabellen „Kampfkraft (Köpfe × Faktor)“ und „Faktoren je Lage“ vor „Lage am Heimatort“. Keine Änderung an Werten oder Rechnung.

## V11.02 · Spielerbögen › Charaktere: Import aus D&D Beyond (Stufe 7a)
- `v1102/apply1102.py <v11_01.html> <aus.html>` baut `pdf1102.js` + `patch1102.js` ein (nur Programm), danach `v1098/oeko_cache.py`.
- `pdf1102.js`: eigener PDF-Formularleser im Browser (Felder mit Name, Wert, Seite, Lage; Literal-/Hex-/UTF-16-Texte, PDFDocEncoding, komprimierte Objektverzeichnisse über `SWECO.inflate`). Prüfung gegen pypdf: 1.378/1.378 Felder gleich (`v1102/t_pdf_node.js`).
- Ablage nur privat: `<Spieler-Repo>/boegen/charaktere.json` (Charaktere: `d` = importierte Daten {f Felder, z Zauber, zs Zaubergrade, zk Zauberwirken}, `lokal` = laufende Werte, vorbereitete Zauber, verbrauchte Plätze, `neben` = Nebenjobs (vorgesehen), `quelle`), `<Spieler-Repo>/boegen/charakter-frei.json` (freigegebener Vergleichsstand, schreibt die SL), Stempel `charaktere:<id>` in `scherbenwelt-sl/online/freigaben.json`. Die PDF wird nicht gespeichert; Einstimmung wird nicht übernommen.
- Charakter aktualisieren: Ersatz je Feldgruppe (Merkmale, Aktionen, Ausrüstung, Waffen, Zauber, Rettungswurf/Fertigkeit je Eintrag, sonst je Feld); leere Felder/Bereiche behalten den bisherigen Wert. Laufende Werte nur, wenn die Datei sie enthält. Nebenjobs nie.
- Freigabe wie Schiffe/Gebäude (Fingerabdruck über `d`); Änderungsliste seit Freigabe, SL kann auf den freigegebenen Stand zurücksetzen. Würfe vom Bogen tragen „· Bogen nicht freigegeben“, solange kein gültiger Stempel besteht.
- Test: `v1102/t_online.py <scratchpad>` (nachgebautes GitHub; Spieler bernd iPhone, SL Desktop: Import, Stempel, Freigabe, Update, Änderungsliste, Zurücksetzen).

## V11.03 · Nebenjobs und Alternativpunkte (Stufe 7b)
- `v1103/apply1103.py <v11_02.html> <aus.html> <scherbenwelt-sl/regeln/hausregeln.json>` baut `patch1103.js` ein und setzt die Hausregeln als `V1103_REG` ein; danach `v1098/oeko_cache.py`.
- Hausregeln nur privat: `scherbenwelt-sl/regeln/` (Vorlage, `hausregeln_bauen.py`, `hausregeln.json`). Das Werkzeug enthält keine Regelinhalte.
- Je Charakter `neben` = {jobs:[{k,aus,log:[{t,p,x}]}], ap:{gesamt,kaeufe:[…]}}; Import/Update aus D&D Beyond berührt `neben` nie. Stempel (Fingerabdruck) über importierte Daten + gewählte Jobs + AP; ohne Jobs/AP identisch zu V11.02. Punkteeinträge frei, Stufe aus Tabelle, Großmeister-Grenze und Tageslimit aus den Regeldaten.
- Neu: Seiten „Nebenjobs“ und „Alternativpunkte“, Übersicht auf „Bogen“, Jobauswahl beim Anlegen und später, „Neuer Charakter ohne Bogen (nur Nebenjobs)“, „Als Datei sichern“ / „Bogen aus Datei einlesen“ (Format `scherbenwelt-charakter`).
- Tests: `v1103/t_lokal.py <scratchpad> <Arbeitsstand.html>`, `v1103/t_online.py <scratchpad>`.

## V11.04 · Layouts der Charakterbögen (Stufe 7c)
- `v1104/apply1104.py <v11_03.html> <aus.html>` baut `patch1104.js` ein (nur Programm), danach `v1098/oeko_cache.py`.
- Layouts „D&D 2024“ (2 Seiten), „D&D 5e (2014)“ (3 Seiten), „Alternativ“ (1 Seite) neben „D&D Beyond“; Nachbau der Anordnung ohne Logos/Grafiken der Vorlagen. Gleiche Daten, Würfel, laufende Werte, Nebenjobs/AP-Seiten im Stil des Layouts. Auswahl je Charakter (`layout`, nicht prüfpflichtig).
- Tests: `v1104/t_lay.py <scratchpad> <Arbeitsstand.html>`, `v1104/t_iph.py <scratchpad>`.

## V11.05 · Klassenbögen (Stufe 7d)
- `v1105/apply1105.py <v11_04.html> <aus.html>` baut `patch1105.js` ein (nur Programm), danach `v1098/oeko_cache.py`.
- Layout „Klassenbogen“: 12 Klassen nach den gelieferten Klassenbögen (Seite 1 Character/Klassenteil/Vitals/Gear/Skills, Seite 2 Money/Ausrüstung/Feats/Background, Zauberseite), eigene neutrale Symbole. Klasse automatisch (höchste Stufe, Gleichstand erste), im Bogen umstellbar (`lokal.k._klasse`).
- Merkmalslisten der Vorlage mit Abgleich gegen den Import; Ressourcen aus „Name • n / Rest“, Kurze/Lange Rast. Freie Felder `lokal.k`, Ressourcen `lokal.res` (nicht prüfpflichtig, vom Update unberührt).
- Tests: `v1105/t_kl.py <scratchpad> <Arbeitsstand.html>`, `v1105/t_iph.py <scratchpad>`.

## V11.06 · Hausregeln aus den Tabellenbildern (Stufe 7e)
- `v1106/apply1106.py <v11_05.html> <aus.html> <scherbenwelt-sl/regeln/hausregeln.json>` ersetzt die eingesetzten Hausregeln (v2) und baut `patch1106.js` ein, danach `v1098/oeko_cache.py`. Regelinhalte nur im privaten SL-Repo.
- Tabellen mit `eigen` werden je Charakter frei geführt (`neben.jobs[].eig`, nicht prüfpflichtig); Schnellwahl der Punkte (`schnell`); Würfel auf Bogenfelder (`f:Feld`); Regeln mit Originalnummern; Tabellenfußnoten (`fuss`).
- AP-Käufe mit Klasse und Charakterstufe (`kl`, `st`, prüfpflichtig; Käufe ohne beide behalten ihren Fingerabdruck), Hauptklasse `neben.ap.haupt` (frei), Regelhinweise aus `ap.pruef` (stufe, klasseStufe, eigenFremd).
- Tests: `v1106/t_neben.py <scratchpad> <Arbeitsstand.html> <ausgabe>`, `v1106/t_lokal.py <scratchpad> <Spielerkarte.html>`, `v1106/t_online.py <scratchpad>`.

## V11.07 · Ablehnen mit Begründung, Nachricht an Spieler, Zufallszahl, Entscheidungsrad
- `v1107/apply1107.py <v11_06.html> <aus.html> [<zusatz.js> [<wert.txt>]]` baut `patch1107.js` (und optional einen weiteren Programmteil) ein, danach `v1098/oeko_cache.py`.
- Prüfstempel (Charaktere, Schiffe, Gebäude): „Ablehnen“ mit Pflicht-Begründung, abgelegt als `ab:{fp,zeit,x}` je Bogen in `online/freigaben.json` (gilt für genau diesen Stand); abgelehnte Bögen zählen nicht als offen. Heer-Anträge: Ablehnen nur mit Begründung.
- Freigeben, Nur Hinweis, Ablehnen schicken automatisch eine Flüster-Nachricht der Spielleitung an den Spieler.
- Würfelfenster: Reiter „Zufallszahl“ (Kugel im eigenen Würfelstil) und „Rad“ (bis 12 Felder à 50 Zeichen, 3 s). Ergebnisse wie Würfe (`typ:'zahl'|'rad'`).
- Test: `v1107/t_zahlrad.py <scratchpad> <Arbeitsstand.html> <ausgabe>`.

## V11.08 · Ansehen der Gruppe bei Fraktionen (Tabellen › Ansehen)
- `v1108/apply1108.py <v11_07.html> <aus.html>`, danach `v1098/oeko_cache.py`. Nur Programm; Daten live im SL-Repo (`online/ansehen.json` nur SL, `online/ansehen-spieler.json` für Spieler), erzeugt mit dem privaten Baukript im SL-Repo.
- Skala −100…+100, 11 Stufen (Neutral −9…+9, je Stufe 18 Punkte). SL sieht Wert und Stufe, Spieler nur freigeschaltete Fraktionen mit Stufe, gegliedert nach Scherben.
- Schlüssel Machtgruppen `mg:<Scherbe>|<Kennung>` (Kennungen kommen in mehreren Scherben vor), Religionen und Söldner `ka:<Artikel-ID>`.
- Ereignisse: einzeln, mit Beziehungen (Partner anteilig, Partner der Partner mit Faktor zweite Stufe; einseitig genannte Beziehungen gelten beidseitig), global nach Merkmal; Vorschau, Protokoll, Rückgängig. Beziehungen zwischen Scherben erscheinen im Kompendium.

## V11.09 · Überkategorien der Machtgruppen (nur Spielleitung)
- `v1109/apply1109.py <v11_08.html> <aus.html>`, danach `v1098/oeko_cache.py`. Zuordnung je Machtgruppe in `online/ansehen.json` (`o[k].k`, Namen/Reihenfolge in `kat`), erzeugt mit dem privaten Baukript im SL-Repo.
- Anzeige nur SL: Absatz „Kategorien“ am Anfang des Abschnitts „Spielleitung“ im Kompendium (Inhalte unverändert) und Spalte „Kategorien“ in Tabellen › Ansehen › Fraktionen.

## V11.10 · Ansehen: Filter, Wirkung, Änderung lokal/übergreifend und nach Kategorie, Verknüpfungen
- `v1110/apply1110.py <v11_09.html> <aus.html>`, danach `v1098/oeko_cache.py`. Nur Programm; Regeln für Kategorie-Änderungen in `online/ansehen.json` (`kord` geordnete Kategorien, `kdrei` [mitgehen anteilig, fallen anteilig, fallen gleich], `kant`).
- Tabellen › Ansehen (SL und Spieler): Filter Name und Kategorie/Wert; Symbol „i“ je Eintrag mit Wirkung einer Verbesserung (SL mit Namen, Spieler nur Zahlen) und Kategorien; Spieler sehen nur freigeschaltete Einträge.
- SL: „Ändern“ je Fraktion (lokal / übergreifend nach Beziehungen), „Änderung nach Kategorie“ (lokal / übergreifend nach Spektrum bzw. Dreierregel), Knopf „Ansehen-Event“ (Platzhalter).
- Freischalten ⇄ Kompendium-Labels (Abfragen), Reisejournal fragt am Zielpunkt ansässige Machtgruppen ab (geheime rot markiert, bei Freischaltung auch im Kompendium freigegeben).
- Kompendium: Kategorien im Machtgruppen-Artikel, für Spieler geschwärzt bis zur Freigabe (`copen['v1110k:<Artikel-ID>']`).
