# GeoQuiz

En dansk geografi-quiz, hvor du finder byer og farvande ved at trykke på kortet. Vælg mellem **Større byer**, **Bornholm** og **Have omkring Danmark**.

[Spil på GitHub Pages](https://mcronberg.github.io/GeoQuiz/) · [Se kildekoden på GitHub](https://github.com/mcronberg/GeoQuiz)

Spillet er skrevet i HTML, CSS og JavaScript og udgives som statiske filer. Til lokal udvikling kan du åbne `index.html` via Live Server i VS Code, så browseren kan hente JSON-filerne over HTTP.

Installer fra Chromes menu på Android eller via **Føj til hjemmeskærm** i Safari på iPhone. Spillet kræver internet og henter quizsættene uden at bruge browserens HTTP-cache til JSON-filerne.

Quizsættene ligger i [`sets/`](sets/). Sætlisten og versionsnummeret ligger i [`sets/index.json`](sets/index.json).

Danmarkskortet bruger [Natural Earth](https://www.naturalearthdata.com/). Bornholms omrids er forenklet fra Klimadatastyrelsens [DAGI-data via Vejdirektoratet](https://kort.vd.dk/server/rest/services/Grunddata/Danmarks_Administrative_Geografiske_Inddelinger/MapServer/7), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
