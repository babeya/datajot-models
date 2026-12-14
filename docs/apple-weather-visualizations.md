# Visualisations Météo Apple

## Qualité de l’air

Le modèle **Qualité de l’air extérieur** (`outdoor_air_quality`) enregistre
l’indice local renvoyé par **Indice de qualité de l’air** dans Raccourcis.
Choisir le préréglage **Qualité de l’air extérieur (AQI américain)** uniquement
pour les relevés exprimés sur l’échelle de l’EPA. Il affiche la valeur brute,
les six libellés de l’AQI américain et les couleurs standard de l’EPA.
L’indice disponible dépend du lieu et du fournisseur. [Disponibilité des données Météo Apple](https://support.apple.com/fr-fr/105038) · [Barème et palette de l’EPA](https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=P101AP0Q.txt)

Le modèle **Niveau de qualité de l’air (0–5)** (`outdoor_air_quality_level`)
représente une catégorie ordonnée. Il affiche des points colorés sur un axe
de 0 à 5. Chaque période conserve le dernier niveau observé. Les codes
français du tableau s’appliquent aux données issues du référentiel ATMO.
Le rang dans le tableau sert à l’affichage et les référentiels ont chacun
leurs propres critères. [Indice ATMO](https://www.atmo-france.org/article/france) · [Codes ATMO](https://www.atmo-france.org/sites/federation/files/medias/documents/2023-10/FAQ_API_Atmo_Data_20231010_0.pdf#page=4) · [Catégories de l’AQI américain](https://www.airnow.gov/aqi/aqi-basics/)

| Niveau DataJot | Libellé | Couleur | AQI américain | Code ATMO |
| ---: | --- | --- | ---: | ---: |
| 0 | Bon | Vert `#22C55E` | 0–50 | 1 |
| 1 | Moyen | Jaune `#EAB308` | 51–100 | 2 |
| 2 | Dégradé | Orange `#F97316` | 101–150 | 3 |
| 3 | Mauvais | Rouge `#DC2626` | 151–200 | 4 |
| 4 | Très mauvais | Violet `#9333EA` | 201–300 | 5 |
| 5 | Extrêmement mauvais | Bordeaux `#7E0023` | 301 et plus | 6 |

Dans Raccourcis, lire **Catégorie de qualité de l’air** lorsque la propriété
est renseignée. Associer les catégories reconnues de la source à leur rang à
l’aide d’un dictionnaire et transmettre l’entier à DataJot. Si la source
est connue comme AQI américain, le tableau permet aussi de convertir l’indice
numérique. Pour une source qui fournit directement le code ATMO, soustraire
1 aux codes 1 à 6. Avec un indice d’échelle inconnue, enregistrer l’indice
brut dans `outdoor_air_quality`. Une catégorie indisponible laisse un point
absent dans la série de niveaux. Le code 0 représente une lecture « Bon ».

## Repères météo

| Mesure | Seuils et lecture du graphique |
| --- | --- |
| Température, ressenti, minima et maxima quotidiens | Sept ambiances de « Froid intense » à « Chaleur intense ». Seuils à −10, 0, 10, 20, 30 et 35 °C, avec les mêmes couleurs en °F. Moyenne, minimum et maximum disponibles. |
| Point de rosée | Cinq repères de moiteur en été à partir de 55, 65, 70 et 75 °F, convertis en °C. Moyenne, minimum et maximum disponibles. |
| Vitesse du vent | Huit groupes Beaufort, du calme à la force ouragan. Moyenne et extrêmes disponibles. |
| Direction du vent | Huit secteurs, avec la même couleur au nord de part et d’autre de 0°. Le graphique en points conserve la dernière direction de chaque période. |
| Rafales | Sept groupes de vitesse, avec un maximum par période sur le modèle de rafales existant. Les seuils décrivent les pointes de vent. |
| Pression atmosphérique | Cinq repères de « Très basse » à « Très haute », à 1 000, 1 013, 1 020 et 1 030 hPa. Les seuils en inHg correspondent aux mêmes pressions. |
| Visibilité | Cinq repères de distance à 0,2, 1, 4 et 10 km et leurs équivalents en milles. Le minimum met en évidence la période de plus faible visibilité. |
| Quantité de précipitations | Aucune, traces, puis quatre paliers de cumul à 1, 5, 15 et 30 mm et leurs équivalents en pouces. Le maximum compare des périodes de même durée. |
| Probabilité de précipitations | Axe 0–100 %, de « Nulle » à « Certaine ». Les repères intermédiaires sont 25, 50 et 75 %. |
| Humidité | Le préréglage **Humidité extérieure** est sélectionnable sur le modèle `humidity`. Il couvre 0–100 %, avec des seuils à 20, 40, 60, 80 et 95 %. |
| Couverture nuageuse | Axe 0–100 %, de « Dégagé » à « Couvert ». Six repères distinguent notamment les faibles couvertures et le ciel très nuageux. |
| Indice UV | Les cinq couleurs et catégories de l’OMS, avec changements de niveau aux indices 3, 6, 8 et 11. Le graphique conserve le maximum par période. |

Les repères de température, pression, visibilité et précipitations servent
à décrire les valeurs affichées. Les groupes de vent s’appuient sur les
vitesses Beaufort. Les repères de point de rosée décrivent la moiteur
estivale et les catégories UV suivent l’échelle de l’OMS. [Échelle de Beaufort (OMM)](https://www.weather.gov/media/epz/mesonet/CWOP-WMO8.pdf#page=123) · [Point de rosée (NWS)](https://www.weather.gov/arx/why_dewpoint_vs_humidity) · [Catégories UV et palette (OMS)](https://cdn.who.int/media/docs/default-source/inaugural-who-partners-forum/the-uv-index-sun-protection-table-notes-on-supplied-cliparte0b1797a-9344-4e80-84f4-e6ce113a6999.pdf#page=4)

Les visualisations évaluent les seuils sur la mesure convertie, à sa
précision d’origine. Les nombres affichés sont arrondis à zéro ou une
décimale selon le modèle. Les données manquantes laissent des trous dans
le graphique.

## Import métrique en mètres

| Série | Unité du catalogue | Entrée depuis Raccourcis | Exemple d’affichage adapté |
| --- | --- | --- | --- |
| Visibilité | Distance (métrique) · `distance_metric` | `10 000 m` | `10 km` |
| Quantité de précipitations | Précipitations (m / mm) · `precipitation_m` | `0,005 m` | `5 mm` |

La visibilité réutilise la même unité Distance métrique que les autres
séries de distance. L’unité dédiée aux précipitations propose les mètres et
les millimètres, avec `1 mm = 0,001 m`. Les deux modèles utilisent leur unité
de base pour l’entrée et leurs seuils. Envoyez le nombre complet à DataJot.
Les vues qui affichent l’unité de stockage utilisent les mètres.

Les préréglages en millimètres et en kilomètres restent disponibles pour les
séries configurées dans ces unités. Une série existante conserve l’unité
enregistrée à sa création. Associez le raccourci à une série créée avec le
modèle mis à jour pour transmettre directement les mètres.

## Températures et pluviomètre

La température observée, la minimale prévue, la maximale prévue et le
ressenti réutilisent le même préréglage de couleurs dans chaque système
d’unités. Les modèles dédiés permettent de distinguer les quatre propriétés
de Météo. La température observée calcule la moyenne de la période. Les
modèles des prévisions quotidiennes conservent le plus bas des minima
et le plus haut des maxima sur les périodes regroupées.

**Pluie (pluviomètre)** sert aux relevés de pluie mesurés sur place. La
quantité de précipitations de Raccourcis va dans **Quantité de précipitations**.
