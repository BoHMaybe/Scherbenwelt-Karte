# -*- coding: utf-8 -*-
"""V11.29 · Schiffs-Autoschlacht und Korrekturen. Programm: patch1129.js.
Regeldaten schreibt scherbenwelt-sl/werkzeug/v1129/bewaffnung_basis_1129.py und se_auto_1129.py vorher. Aufruf: python3 apply1129.py <ein.html> <aus.html>; danach v1098/oeko_cache.py."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert '"auto":{"nmin":20' in data,'Autoschlacht-Daten fehlen (v1129/se_auto_1129.py)'
assert 'const V1128=' in tail and 'const V1129=' not in tail
js=open(os.path.join(HERE,'patch1129.js'),encoding='utf-8').read()
assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
tail=tail[:k]+js+tail[k:]
b='<p><b>Schiffskampf (V11.28, Etappe 1 und 2):</b>';assert head.count(b)==1
head=head.replace(b,'<p><b>Schiffs-Autoschlacht (V11.29):</b> Rechtsklick „Schiffskampf Auto“ oder „Als Autoschlacht auswerten“ bei einem vorbereiteten Schiffskampf. Kampfwert je Schiff aus dem Schiffsbogen, Ansage und W20 wie bei Truppen, Ergebnis je Schiff (zerstört, erobert, beschädigt), Buchung mit Besatzung, Prisen an Flotte, Armada oder Spielerbogen, Reisejournal und Flüsterbericht. Unterreiter Schäden: NSC-Schiffe setzen sich nach Spieltagen instand, Rumpf nur in der Werft.</p>'+b)
print('V11.29 eingebaut')
open(OUT,'w',encoding='utf-8').write(head+data+tail)
