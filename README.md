<p align="center"><img src="custom_components/camper_wasser/brand/logo.png" alt="24db Camper Wasser" width="309"></p>

# Camper Wasser

Eigene Home-Assistant-Integration für den Wassertank im Camper mit dem Radar-Messgerät SIMARINE STR1 oder STR2.
Sie liest nur die Bluetooth-Sendung des Messgeräts und verbindet sich nie damit. Abgeleitet von
[Simarine/ha-simarine-strx](https://github.com/Simarine/ha-simarine-strx) (MIT-Lizenz, siehe LICENSE und NOTICE),
ergänzt um:

- fertiges Dashboard mit Tank-Karte, Werten und Verlauf
- deutsche Texte
- eigene Domain `camper_wasser`, Karte `custom:camper-wasser-tank-card`

Stand: Testversion 0.1.0, auf einem Home Assistant mit einem STR1 erprobt. Kein Angebot von Simarine oder
Home Assistant.

## Voraussetzungen

- Home Assistant ab 2025.3 mit Bluetooth in Reichweite des Messgeräts. Der Adapter oder Proxy muss **aktiv**
  suchen, ein Teil der Sendung kommt nur in der Scan-Antwort.
- STR1 oder STR2 mit eingeschaltetem Broadcast Mode (Simarine-Connect-App, Device Management, Broadcast Settings)

## Installieren

Mit HACS:

1. HACS, Menü oben rechts, "Benutzerdefinierte Repositories".
2. `https://github.com/tom4tom/ha-camper-wasser` eintragen, Typ "Integration".
3. "Camper Wasser" herunterladen, Home Assistant neu starten.

Von Hand: Ordner `custom_components/camper_wasser` nach `/config/custom_components/` kopieren, Home Assistant neu
starten.

## Einrichten

1. Simarine-Connect-App trennen. Solange sie verbunden ist, sendet das Messgerät nicht.
2. Einstellungen, Geräte & Dienste: Das Messgerät erscheint unter "Entdeckt", sonst Integration hinzufügen,
   "Camper Wasser".
3. Bei verschlüsselter Sendung den Schlüssel aus der App eingeben (Broadcast Settings, Show Encryption Key).
4. Dashboard: Einstellungen, Dashboards, Dashboard hinzufügen, "Camper Wasser" wählen. Alternativ ein leeres
   Dashboard anlegen und im Raw-Editor eintragen:

```yaml
strategy:
  type: custom:camper-wasser
```

## Sendemodi

| Modus in der App | Schlüssel | Home Assistant bekommt |
|---|---|---|
| Open | nein | Füllstand und Tankangaben, unverschlüsselt |
| Low Security (empfohlen) | ja | Füllstand und Tankangaben |
| Medium Security | ja | Füllstand, Tankangaben nur 6 Minuten nach einer Änderung |
| High Security | ja | nur Füllstand, Tankangaben von Hand eintragen (Zahnrad) |

## Wenn nichts ankommt

- "Kein STRx in Reichweite gefunden": Broadcast Mode einschalten, App trennen, das Messgerät gegebenenfalls neu
  starten.
- Füllstand bleibt unbekannt, Sendestatus "Warte auf Scan-Antwort": Bluetooth-Adapter auf aktives Suchen stellen
  und den Abstand verringern. Im Test lief es bei etwa -57 dBm, bei -70 dBm fehlte die Scan-Antwort. Sonst kann
  ein ESPHome-Bluetooth-Proxy in der Nähe des Tanks helfen.

Mehr zu Bedienung und Fehlersuche (englisch, Originalanleitung): [docs/README-original.md](docs/README-original.md).
