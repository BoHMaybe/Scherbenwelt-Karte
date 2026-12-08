# -*- coding: utf-8 -*-
"""V11.32 · Schiffskampf Etappe 5 (Angriff, Salve, Schaden, Zustände, Reaktionen, Entern, Rammen, Minen, Geschützgebäude, Angriffsmanöver).
Nur Programm (keine neuen Daten). Aufruf: python3 apply1132.py <ein.html> <aus.html>; danach v1098/oeko_cache.py."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert '"auto":{"nmin":20' in data,'Schiffskampf-Daten fehlen'
assert 'const V1131=' in tail and 'const V1132=' not in tail
js=open(os.path.join(HERE,'patch1132.js'),encoding='utf-8').read()
assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
tail=tail[:k]+js+tail[k:]
b='<p><b>Schiffsgefecht (V11.31, Etappe 4):</b>';assert head.count(b)==1
head=head.replace(b,'<p><b>Schiffsgefecht – Angriff (V11.32, Etappe 5):</b> Waffe oder Position wählen → „Angriff planen“ bzw. „Salve planen“ öffnet das Angriffsfenster mit Prüfliste (Feuerwinkel, Reichweite, Sicht, System) und abwählbaren Modifikatoren; W20 und Schaden würfelt die App oder es gelten eingetragene Tischwerte. Zustände und Waffeneigenschaften wirken nach Regel, die Spielleitung kann korrigieren. Reaktionen (Abfangen, Spiegelrahen, Reaktivglyphen, Sturmanker) werden immer beim Steuernden abgefragt. Zerstörte Schiffe hinterlassen ein Trümmerfeld. Enterhaken, Entern (Spielleitung: als Kampf ausgespielt gewonnen/verloren), Rammen, Crew-Aktionen, Minen (nur für die eigene Seite sichtbar), Angriffsmanöver und Modulaktionen. Geschützgebäude feuern am Rundenende auf das nächste sichtbare Ziel; die haltende Seite bestätigt.</p>'+b)
print('V11.32 eingebaut')
open(OUT,'w',encoding='utf-8').write(head+data+tail)
