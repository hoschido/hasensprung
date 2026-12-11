# Hasensprung

Ein kleines Browser-Spiel zum Üben des Einmaleins und Addierens: Ein Häschen, eine Rennmaus, ein Dinosaurier oder ein Gepard springt für richtige Antworten vorwärts. Bei falschen Antworten geht es mit einem Comic-Effekt zurück.

## Spielen

Die Datei `index.html` in einem aktuellen Browser öffnen. Eine Installation oder Internetverbindung ist nicht erforderlich.

1. Namen eingeben, Rechenart und Tier auswählen.
2. Das Spiel starten und die Aufgaben lösen.
3. Nach zehn Sprüngen erreicht das Tier das Ziel und die Stoppuhr hält an.

Die Multiplikationsaufgaben stammen aus den Einmaleinsreihen von 1 bis 10. Bei der Addition sind die Summen höchstens 100. Die Fehlversuche werden während des Spiels gezählt. Pro Runde bleiben maximal drei Minuten; in den letzten zehn Sekunden blinkt die Stoppuhr. Läuft die Zeit ab, endet die Runde ohne Ranglisteneintrag.

Auf schmalen Handybildschirmen wird während der Runde eine kompakte Spielansicht mit Stoppuhr angezeigt. Nach dem Spiel erscheint wieder die vollständige Seite.

Beim Vorwärtssprung sagt das Häschen „Hopp!“, die Rennmaus „Pieps!“, der Dinosaurier brüllt und der Gepard faucht. Am Ziel feiert das Tier mit bunten Wölkchen und einem Geräusch und fliegt mit Rückwärtssaltos zum Start zurück. Dafür muss die Tonausgabe des Geräts eingeschaltet sein. Die Tierstimmen verwenden die Sprachsynthese des Browsers; je nach Gerät muss eine deutsche Stimme verfügbar sein.

## Rangliste

Für jede Rechenart werden die zehn schnellsten Ergebnisse getrennt im lokalen Speicher des Browsers auf dem jeweiligen Gerät gespeichert. Bisherige Ergebnisse bleiben in der Multiplikationsliste. Bei gleicher angezeigter Zeit entscheiden die Fehlversuche. Neue Ergebnisse erhalten Datum und Uhrzeit des Geräts; bei älteren Ergebnissen ist das Datum unbekannt. Die Rangliste wird nicht zwischen Browsern oder Geräten synchronisiert und kann beim Löschen der Browserdaten verloren gehen.

Neue Einträge zeigen auch das gewählte Tier; bei älteren Einträgen ist es unbekannt. Mit „Diese Bestenliste löschen“ lässt sich nach einer Bestätigung nur die gerade ausgewählte Liste auf diesem Gerät löschen.
