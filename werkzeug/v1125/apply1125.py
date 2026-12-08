# -*- coding: utf-8 -*-
"""V11.24 · Live-Schlachten Etappe 7: Ende, Protokoll, Journal, Verlustbuchung. Nur Programm (keine neuen Daten).
Icons und Farben schreibt scherbenwelt-sl/werkzeug/v1124/zeichen_bauen_1124.py vorher. Aufruf: python3 apply1125.py <ein.html> <aus.html>; danach v1098/oeko_cache.py."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert '"zeichen":{"icons":[' in data,'Zeichendaten fehlen'
assert 'const V1124=' in tail and 'const V1125=' not in tail
js=open(os.path.join(HERE,'patch1125.js'),encoding='utf-8').read()
assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
tail=tail[:k]+js+tail[k:]
b='<p><b>Zeichnungen (V11.24, Etappe 6):</b>';assert head.count(b)==1
head=head.replace(b,'<p><b>Schlachtende (V11.25, Etappe 7):</b> „Schlacht beenden …“ zeigt verbliebene Stärke und einen Vorschlag; die Spielleitung wählt den Ausgang. Der Endbildschirm zeigt Verluste je Seite und Streitkraft, Kampfzahlen und die Ehrenliste. Die Verluste werden anteilig in Köpfe umgerechnet (40 % tot, 60 % verwundet, Verlierer: Hälfte der Verwundeten gefangen oder versprengt), sind vor dem Buchen änderbar und kommen mit einem Kopfeintrag ins Reisejournal; Verwundete kehren nach 30 Spieltagen zurück. Spieler mit eigenen Truppen erhalten einen Schlachtbericht. Das Protokoll steht unter Schlachten › Protokolle (Spieler: eigene Seite genau, Gegner als Summe); das Schlachtfeld lässt sich als Vorlage speichern.</p>'+b)
print('V11.25 eingebaut')
open(OUT,'w',encoding='utf-8').write(head+data+tail);
