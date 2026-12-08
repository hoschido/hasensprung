# Hasensprung

Ein kleines Browser-Spiel zum Üben des Einmaleins: Ein Häschen oder eine Rennmaus springt für richtige Antworten vorwärts und für falsche Antworten zurück.

## Spielen

Die Datei `index.html` in einem aktuellen Browser öffnen. Eine Installation oder Internetverbindung ist nicht erforderlich.

1. Namen eingeben und ein Tier auswählen.
2. Das Spiel starten und die Aufgaben lösen.
3. Nach zehn Sprüngen erreicht das Tier das Ziel und die Stoppuhr hält an.

Die Aufgaben stammen aus den Einmaleinsreihen von 1 bis 10. Die Fehlversuche werden während des Spiels gezählt. Pro Runde bleiben maximal drei Minuten; in den letzten zehn Sekunden blinkt die Stoppuhr. Läuft die Zeit ab, endet die Runde ohne Ranglisteneintrag.

Bei jedem Sprung sagt das Häschen „Hopp!“ und die Rennmaus „Pieps!“. Am Ziel feiert das Tier mit bunten Wölkchen und einem Geräusch. Dafür muss die Tonausgabe des Geräts eingeschaltet sein. Die Tierstimmen verwenden die Sprachsynthese des Browsers; je nach Gerät muss eine deutsche Stimme verfügbar sein.

## Rangliste

Die zehn schnellsten Ergebnisse werden im lokalen Speicher des Browsers auf dem jeweiligen Gerät gespeichert. Bei gleicher angezeigter Zeit entscheiden die Fehlversuche. Neue Ergebnisse erhalten Datum und Uhrzeit des Geräts; bei älteren Ergebnissen ist das Datum unbekannt. Die Rangliste wird nicht zwischen Browsern oder Geräten synchronisiert und kann beim Löschen der Browserdaten verloren gehen.
