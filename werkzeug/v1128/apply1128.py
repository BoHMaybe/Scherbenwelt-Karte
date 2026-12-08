# -*- coding: utf-8 -*-
"""V11.28 · Schiffskampf Etappe 1+2. Programm: se_icons.js (Schiffsicons) und patch1128.js.
Regeldaten schreibt scherbenwelt-sl/werkzeug/v1128/se_bauen_1128.py vorher. Aufruf: python3 apply1128.py <ein.html> <aus.html>; danach v1098/oeko_cache.py."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert '"see":{"v":1' in data,'Schiffskampf-Daten fehlen (se_bauen_1128.py)'
assert 'const V1126=' in tail and 'const V1128=' not in tail
js=open(os.path.join(HERE,'se_icons.js'),encoding='utf-8').read()+'\n'+open(os.path.join(HERE,'patch1128.js'),encoding='utf-8').read()
assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
tail=tail[:k]+js+tail[k:]
b='<p><b>Angriffsanimationen (V11.26):</b>';assert head.count(b)==1
head=head.replace(b,'<p><b>Schiffskampf (V11.28, Etappe 1 und 2):</b> Eigener Reiter „Schiffskampf“. Anlegen per Rechtsklick auf die Karte (Flotten und Armadas im Radius), zwei Seiten, Unterreiter Flotte mit Auswahl je Schiff, Steuerung und verborgenen Schiffen, Ausrüstung aller Schiffe vor Beginn (nur für das Gefecht), Spieler melden eigene Schiffe aus ihren Bögen, Ersatzschiffe nach Typ und Größe. Editor auf dem Quadratraster: Gelände des Schiffskampfs, Scherbenland im Stil der Scherbe, Gebäude nur auf Land, Geschützgebäude mit Waffen, Miral- und Leerensturm, Vorlagen; Spieleransicht für die Spielleitung.</p>'+b)
print('V11.28 eingebaut')
open(OUT,'w',encoding='utf-8').write(head+data+tail)
