# Belgian Winner 2027

Publieke bezoekerswebsite van Belgian Winner 2027 bij LIHOS in Genk.

## Sponsors zelf toevoegen of aanpassen

Alle bevestigde sponsors staan in één bestand: [assets/sponsors.json](assets/sponsors.json).
Dat bestand voedt de sponsorstrook op Home én de sponsorpagina. Inloggen bij GitHub
met schrijfrechten is nodig om iets te publiceren. Er is geen openbaar beheer.

1. Optioneel: upload het goedgekeurde logo als PNG, JPG, WebP of AVIF naar [assets/sponsors](assets/sponsors/).
   Gebruik een korte bestandsnaam zonder spaties, bijvoorbeeld `voorbeeld.png`.
2. Open [assets/sponsors.json](assets/sponsors.json), klik op het potlood (**Edit this file**)
   en voeg het blok hieronder toe tussen de vierkante haken. Tussen twee blokken komt één komma.
   Naam is verplicht; website, logo en omschrijving mogen weg of leeg blijven.
3. Klik op **Commit changes**. Sla op naar `main` (of laat je wijziging via een pull request samenvoegen).
   Na de Pages-uitrol verschijnt de wijziging op beide pagina’s. De volgorde in het bestand is de volgorde op de site.

Voorbeeld van een bestand met één sponsor (vervang de voorbeeldgegevens):

```json
[
  {
    "naam": "Voorbeeldzaak",
    "logo": "assets/sponsors/voorbeeld.png",
    "website": "https://example.com",
    "omschrijving": "Korte omschrijving of bijdrage."
  }
]
```

Publiceer namen en logo’s pas na akkoord. Zet geen contactgegevens of andere privé-informatie
in dit openbare bestand. Bij nul sponsors toont de site een neutrale melding; vanaf twee
sponsors kan de strook bewegen. Bij een voorkeur voor minder beweging blijft de strook stil.
