# GeoQuiz

En dansk geografi-quiz, hvor du finder byer, øer og farvande ved at trykke på kortet. Brug **Vælg quizsæt** for at finde de landsdækkende og regionale sæt.

[Spil på GitHub Pages](https://mcronberg.github.io/GeoQuiz/) · [Se kildekoden på GitHub](https://github.com/mcronberg/GeoQuiz)

Spillet er skrevet i HTML, CSS og JavaScript og udgives som statiske filer. Til lokal udvikling kan du åbne `index.html` via Live Server i VS Code, så browseren kan hente JSON-filerne over HTTP.

Installer fra Chromes menu på Android eller via **Føj til hjemmeskærm** i Safari på iPhone. Spillet kræver internet og henter quizsættene uden at bruge browserens HTTP-cache til JSON-filerne.

Quizsættene ligger i [`sets/`](sets/). Sætlisten og versionsnummeret ligger i [`sets/index.json`](sets/index.json).

Kortene er forenklet og projiceret fra Klimadatastyrelsens [DAGI-data via Vejdirektoratet](https://kort.vd.dk/server/rest/services/Grunddata/Danmarks_Administrative_Geografiske_Inddelinger/MapServer), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Indbyggertallene er fra [Danmarks Statistik, BY3](https://www.statistikbanken.dk/BY3) pr. 1. januar 2026. Bykoordinaterne bygger blandt andet på [GeoNames](https://www.geonames.org/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
