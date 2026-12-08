# -*- coding: utf-8 -*-
"""V11.34 · Schiffskampf Etappe 7 (Gefecht beenden, Endbildschirm, Buchung, Journal, Bericht, Protokoll). Nur Programm.
Aufruf: python3 apply1134.py <ein.html> <aus.html>; danach v1098/oeko_cache.py."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert 'const V1133=' in tail and 'const V1134=' not in tail
js=open(os.path.join(HERE,'patch1134.js'),encoding='utf-8').read()
assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
tail=tail[:k]+js+tail[k:]
b='<p><b>Schiffsgefecht – Zeichnen und Animationen (V11.33, Etappe 6):</b>';assert head.count(b)==1
head=head.replace(b,'<p><b>Schiffsgefecht – Ende und Buchung (V11.34, Etappe 7):</b> „Gefecht beenden“ im Unterreiter Gefecht öffnet den Endbildschirm: Ausgang (Vorschlag aus verbliebener Kampfkraft und Verlusten, Satz optional), Verluste je Seite und Flotte, Kampfzahlen, Ehrenliste und Geschützgebäude. Buchung je Schiff änderbar (Ergebnis, neue Bruchstufen, Tote, Prise an): NSC-Schiffe wie die Schiffs-Autoschlacht, Spielerschiffe im eigenen Bogen (Zustand bzw. Vermerk zerstört/erobert), Journal mit Überschrift, Flüsterbericht an Spieler mit eigenen bzw. gesteuerten Schiffen. Danach Unterreiter „Protokolle“; das Gefechtsfeld kann als Schiffsvorlage gespeichert werden. Spieler sehen die eigene Seite im Detail, die Gegenseite als Summen.</p>'+b)
print('V11.34 eingebaut')
open(OUT,'w',encoding='utf-8').write(head+data+tail)
