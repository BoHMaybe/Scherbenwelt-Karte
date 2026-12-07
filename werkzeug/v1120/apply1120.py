# -*- coding: utf-8 -*-
"""V11.20 · Live-Schlachten Etappe 2: Schlachtfeld-Editor (Fläche, Linie, Objekt, Vorlagen, Baustile, Startzonen, Hintergrundbild) und Spieleransicht.
Nur Programm; die Daten schreibt scherbenwelt-sl/werkzeug/v1120/live_bauen_1120.py vorher. Aufruf: python3 apply1120.py <ein.html> <aus.html>; danach v1098/oeko_cache.py."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert '"stile":[' in data and '"vorl":{' in data,'Live-Daten V11.20 fehlen (live_bauen_1120.py vorher)'
assert 'const V1119=' in tail and 'const V1120=' not in tail
js=open(os.path.join(HERE,'patch1120.js'),encoding='utf-8').read();assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
tail=tail[:k]+js+tail[k:]
b='<p><b>Live-Schlachten (V11.19, Etappe 1):</b>';assert head.count(b)==1
head=head.replace(b,'<p><b>Schlachtfeld-Editor (V11.20, Etappe 2):</b> Im Unterreiter Live-Schlacht öffnet die Spielleitung den Editor: Flächen anmalen (Wald, Sumpf, Wasser …), Linien ziehen (Fluss, Straße, Mauer, Palisade, Graben …), Objekte setzen (Gebäude, Felsen, Lager …), Festungen und Lager als Vorlage gedrückt halten und größer ziehen, Startzonen je Seite anmalen. Baustil je Schlachtfeld und je Bauwerk, nur für die Spielleitung sichtbare Objekte, Tore mit haltender Seite, Tunnelverbindungen, eigenes Hintergrundbild, Rückgängig/Wiederholen. Nach Freigabe sehen Spieler das Schlachtfeld ohne Truppen. Regeln: Compendium › Kriegsführung › Gelände und Bauwerke.</p>'+b)
open(OUT,'w',encoding='utf-8').write(head+data+tail);print('V11.20 eingebaut')
