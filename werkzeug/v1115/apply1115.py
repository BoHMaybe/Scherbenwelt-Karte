# -*- coding: utf-8 -*-
"""V11.15 · Schlachten: Schlachtwerte im Heerfenster und in Spielerbögen › Heere, Oberreiter Schlachten (Autoschlacht, Protokolle). Nur Programm;
die Daten (atlas.schlacht, Compendium Kriegsführung) schreibt scherbenwelt-sl/werkzeug/v1115/schlacht_bauen.py vorher.
Aufruf: python3 apply1115.py <ein.html> <aus.html>; danach v1098/oeko_cache.py."""
import re,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC,OUT=sys.argv[1:3]
s=open(SRC,encoding='utf-8').read();s=re.sub(r'<script id="atlas-eco"[^>]*>.*?</script>\n?','',s,flags=re.S)
i=s.index('<script id="atlas-data" type="application/json">');j=s.index('</script>',i);head,data,tail=s[:i],s[i:j],s[j:]
assert '"schlacht":{' in data,'Schlachtdaten fehlen (schlacht_bauen.py vorher)'
assert 'const V1115=' not in tail and 'function v1113Stop' in tail and 'function v97Box' in tail and 'function playerPayload' in tail and 'function v1097HeerCard' in tail and 'function v7Loss' in tail and 'function v1mAdd' in tail and 'const V10ICO=' in tail
# Reisejournal (automatische Erfassung): Buchungen aus Autoschlachten (as:1) nicht doppelt erfassen – sie bekommen eigene Journaleinträge
for a,b in (("for(const x of nw('loss'))if(+x.d<0)L.push(","for(const x of nw('loss'))if(+x.d<0&&!x.as)L.push("),("for(const x of nw('lloss'))L.push(","for(const x of nw('lloss'))if(!x.as)L.push(")):
    assert tail.count(a)==1,a;tail=tail.replace(a,b)
js=open(os.path.join(HERE,'patch1115.js'),encoding='utf-8').read();assert '</script' not in js.lower() and '<script' not in js.lower()
END='</script></body></html>';k=tail.rstrip().rfind(END);assert k>0
tail=tail[:k]+js+tail[k:]
b='<p><b>Würfel und Flüstern (V11.00):</b>';assert head.count(b)==1
head=head.replace(b,'<p><b>Schlachten (V11.15):</b> Neuer Oberreiter <i>Schlachten</i>. <i>Autoschlacht</i>: Die Spielleitung setzt Schlachten des Widerstands an, an denen die Spielergruppe nicht teilnimmt (Ort, Lage, Befestigung, Streitkräfte beider Seiten, würfelnde Spieler); alle Spieler sehen sie, Werte der Gegenseite nur, wenn freigegeben. Ein Spieler legt verdeckt fest, bis zu welcher Runde gekämpft wird; danach würfelt jeder seinen Anteil der W20 in der App oder trägt am Tisch gewürfelte Werte ein. Ausgewertet wird automatisch. <i>Protokolle</i>: alle ausgewerteten Autoschlachten mit Kampfwerten, Ansagen, Würfeln, Runden und Verlusten. Heerfenster und Spielerbögen › Heere zeigen die Schlachtwerte (Einheiten zu höchstens 100 Köpfen, Truppenart, Werte, Art-Fähigkeit, einzigartige Fähigkeit); Spieler wählen die Art-Fähigkeit je Truppenart ihrer Heere frei, außer während einer laufenden Autoschlacht. Regeln: Compendium › Kriegsführung. Gebuchte Verluste stehen im Reisejournal (ohne Video) und zählen in der Bilanz; Verwundete kehren nach 30 Spieltagen zurück.</p>'+b)
open(OUT,'w',encoding='utf-8').write(head+data+tail);print('V11.15 eingebaut')
