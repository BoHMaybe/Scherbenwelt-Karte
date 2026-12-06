# -*- coding: utf-8 -*-
"""V11.16 · Ausrüstung und Unterstützung der Heere: Slots je Truppenart, Auswahl im Heerfenster (SL), Antrag im Spielerbogen, Kampfwert. Nur Programm;
die Daten schreibt scherbenwelt-sl/werkzeug/v1116/schlacht_bauen_1116.py vorher. Aufruf: python3 apply1116.py <ein.html> <aus.html>; danach v1098/oeko_cache.py."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert '"artunt":[' in data,'Ausrüstungsdaten fehlen (schlacht_bauen_1116.py vorher)'
assert 'const V1116=' not in tail and 'const V1115=' in tail and 'function sbRechne' in tail and 'function sbEditSave' in tail and 'function sbKompakt' in tail and 'function sbPlayer' in tail and 'function v1097AntragForm' in tail
js=open(os.path.join(HERE,'patch1116.js'),encoding='utf-8').read();assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
tail=tail[:k]+js+tail[k:]
b='<p><b>Schlachten (V11.15):</b>';assert head.count(b)==1
head=head.replace(b,'<p><b>Ausrüstung und Unterstützung (V11.16):</b> Heere (nicht Legionen) haben je Truppenart Ausrüstungsslots (aus Ausrüstung und Waffen) und Unterstützungsslots (aus Führung und Disziplin), je 0 bis 3. Ausrüstung, Unterstützungstruppen und andere Truppenarten des eigenen Heeres als Unterstützung stehen im Heerfenster unter den Schlachtwerten und wirken im Kampfwert der Autoschlacht. Spieler beantragen Änderungen für ihre Heere im Spielerbogen (Antrag, wirksam nach Genehmigung); Kosten werden nur angezeigt. Regeln und Listen: Compendium › Kriegsführung › Ausrüstung und Unterstützung.</p>'+b)
open(OUT,'w',encoding='utf-8').write(head+data+tail);print('V11.16 eingebaut')
