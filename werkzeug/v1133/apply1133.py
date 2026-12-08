# -*- coding: utf-8 -*-
"""V11.33 · Schiffskampf Etappe 6 (Zeichnungen, Symbole, Ping, Angriffsanimationen). Programm; die Daten (Schiffssymbole, Animationsdaten) setzt
das private Werkzeug scherbenwelt-sl/werkzeug/v1133/se_zeichen_1133.py vorher ein. Aufruf: python3 apply1133.py <ein.html> <aus.html>; danach v1098/oeko_cache.py."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert '"anim":{"salveMs"' in data,'Daten V11.33 fehlen (se_zeichen_1133.py)'
assert 'const V1132=' in tail and 'const V1133=' not in tail
js=open(os.path.join(HERE,'patch1133.js'),encoding='utf-8').read()
assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
tail=tail[:k]+js+tail[k:]
b='<p><b>Schiffsgefecht – Angriff (V11.32, Etappe 5):</b>';assert head.count(b)==1
head=head.replace(b,'<p><b>Schiffsgefecht – Zeichnen und Animationen (V11.33, Etappe 6):</b> „✎ Zeichnen“ in der Kopfzeile: Freihand, Pfeil, Linie, Kreis, Feldfläche, Text, taktische und Schiffssymbole (Kurs, Entern, Rammen, Minenwarnung, Feuerkonzentration, Sammelpunkt Flotte), Zahlen, Ping und Radierer; dauerhaft oder nur diese Runde. Spielerzeichnungen sieht die eigene Seite und die Spielleitung, SL-Zeichnungen je Zeichnung nur SL, Spielerseite oder alle. „Anim.“ schaltet die Angriffsanimationen (gemeinsam mit dem Truppenkampf, je Gerät): je Waffengattung, Rammen, Entern, Minen, Reaktionen, Flächen, Gebäude, Trefferreaktion und Wrack; Salven leicht versetzt.</p>'+b)
print('V11.33 eingebaut')
open(OUT,'w',encoding='utf-8').write(head+data+tail)
