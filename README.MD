# DATAJOT-MODELS

[Datajot](https://www.datajot.app) uses this repository as the single source of truth for every model, unit, and category definition that the app ships with. The JSON content under `models/` is transformed into consumable bundles that are published to GitHub Pages at [models.datajot.app](https://models.datajot.app).

## Repository structure

- `MODELS.MD` outlines the schema each model must follow, while `BUNDLES.MD` describes how bundles are grouped for distribution.
- `models/` contains the authoring source:
  - `categories/` defines reusable measurement categories.
  - `units/` holds unit definitions plus localized metadata per language.
  - `series/` stores every trackable series, including their localization, styling, and optional unit references.
- `build/` is generated output created by the build script. It includes `bundle-<lang>.json`, `series-<lang>.json`, `units-<lang>.json`, and a top-level `index.json` listing the available keys.
- `scripts/` groups the Node.js utilities that build and validate the repository. Shared validation helpers live in `scripts/utils/`.

## Supported locales

Every model is localized in English (`en`), French (`fr`), German (`de`), Spanish (`es`), and Simplified Chinese (`zh-Hans`). A model directory must contain one translation JSON file for each supported locale.

## Available scripts

All scripts run with plain Node (no dependencies). Use `npm run <script>` from the repo root.

| Command | Description |
| --- | --- |
| `npm run build` | Reads every model under `models/`, merges in translations for each supported locale, injects category and unit metadata, then writes the language-specific bundles plus `index.json` to `build/`. |
| `npm run validate:models` | Ensures each authoring model adheres to the schema defined in `MODELS.MD` (required fields, enums, localization files, SEO metadata, etc.). |
| `npm run validate:output` | Verifies the generated bundles in `build/` still match the schema (correct nesting, localized strings, category/unit injection, and bundle/index consistency). |
| `npm run validate:homekit` | Checks all 103 HomeKit mappings, localized state codes, references, raw units and historical keys after building. |
| `npm run validate:weather` | Checks weather template units, display precision, color bands and labels in every locale. |
| `npm run validate` | Runs source, output, HomeKit and Apple Weather validation in sequence. |

## Typical workflow

1. Edit or add JSON files under `models/` following the rules documented in `MODELS.MD`.
2. Run `npm run validate:models` to catch schema issues early.
3. Run `npm run build` to regenerate the distributable bundles.
4. Optionally run `npm run validate:output` to confirm the produced bundles are structurally sound before publishing.

Following this loop keeps the published data at models.datajot.app synchronized with the curated model sources in this repository.

## HomeKit catalogue

The [HomeKit integration contract](docs/homekit.md) and its
[103-characteristic mapping](docs/homekit-mapping.json) document the delivered
templates, raw units, state codes, priorities and application changes still
required. They are integration documentation and are never included in bundles.
After building, run `npm run validate:homekit` to check the full mapping,
localized state labels, raw-unit examples and preservation of historical keys.
The [visualization catalogue](docs/homekit-visualizations.md) lists colored bands
for all 43 numeric characteristics, alongside the 60 categorical state mappings.
Separate presets distinguish lighting, openings, reserves, volume, pollutants
and peaks. Thresholds and statistics are checked in all supported locales.
Adding templates here does not update HomeKit's explicit template selection in
the application or its embedded fallback bundles.

## Weather values from Apple Shortcuts

Use the metric or imperial templates from the Environment category when
creating a series. Apple Weather lets you choose temperature, wind,
precipitation, pressure and distance units independently. [Apple Weather unit settings](https://support.apple.com/guide/iphone/check-the-weather-iph1ac0b35f/26/ios/26)

| Shortcuts weather detail | Metric template | Metric input | Imperial template | Imperial input | Display decimals (metric / imperial) |
| --- | --- | --- | --- | --- | --- |
| Temperature | `temperature_outdoor_metric` | °C | `temperature_outdoor_imperial` | °F | 0 / 0 |
| Low | `temperature_outdoor_low_metric` | °C | `temperature_outdoor_low_imperial` | °F | 0 / 0 |
| High | `temperature_outdoor_high_metric` | °C | `temperature_outdoor_high_imperial` | °F | 0 / 0 |
| Feels Like | `feels_like_temperature_metric` | °C | `feels_like_temperature_imperial` | °F | 0 / 0 |
| Dewpoint | `dew_point_metric` | °C | `dew_point_imperial` | °F | 0 / 0 |
| Wind Speed | `wind_speed` | km/h | `wind_speed_imperial` | mph | 0 / 0 |
| Pressure | `atmospheric_pressure` | hPa | `atmospheric_pressure_imperial` | inHg | 0 / 1 |
| Visibility | `visibility` | m | `visibility_imperial` | mi | 1 / 1 |
| Precipitation Amount | `precipitation_amount` | m | `precipitation_amount_imperial` | in | 1 / 1 |

Both selections use these templates for details with the same unit.

| Shortcuts weather detail | Shared template | Input | Display decimals |
| --- | --- | --- | --- |
| Wind Direction | `wind_direction` | ° clockwise from north | 0 |
| Precipitation Chance | `precipitation_chance` | % | 0 |
| Humidity | `humidity` | % | 1 |
| UV Index | `uv_index` | Index value | 0 |
| Air Quality Index | `outdoor_air_quality` | Local index value | 0 |
| Air Quality Category | `outdoor_air_quality_level` | Level 0–5 mapped from the source category | 0 |

1. In Shortcuts, get the current conditions or select one hourly or daily
   forecast item for the desired location and period. Use the daily forecast
   for High and Low.
2. Read the weather detail and pass the number in the input unit from the table.
   The metric Visibility and Precipitation Amount templates accept a reading
   already in meters directly. For a different source unit, use **Convert
   Measurement** before extracting the number.
   For Humidity and Precipitation Chance, multiply the raw fractional output
   by 100. For example, send `65` when Shortcuts returns `0.65`. [Adjust variables in Shortcuts](https://support.apple.com/guide/shortcuts/apda36b9018b/ios)
3. Pass the number and, when available, the weather item’s date to DataJot’s
   add-measure action. Keep the number at full precision.
   The template controls display rounding. Skip missing weather details and
   retain real zero values. Apple documents regional availability for air
   quality. [Apple Weather feature availability](https://support.apple.com/en-us/105038)

The tables cover scalar measurements and the air quality category from **Get
Details of Weather Conditions**. Its other properties include text, dates,
locations and pollutant records.
Use **Date** for the entry timestamp. Use **Precipitation Amount** for the
quantity for the selected period and **Precipitation Chance** for the
probability for that period. [Weather details exposed by Shortcuts](https://studio.shortcuty.app/docs/actions#weatherproperty)

For pressure, `101.325 kPa` converts to `1013.25 hPa` or about `29.921 inHg`.
These templates display `1013 hPa` and `29.9 inHg`. [Apple Foundation pressure units](https://developer.apple.com/documentation/foundation/unitpressure?changes=_1)

The [weather visualization guide](docs/apple-weather-visualizations.md)
lists the bands, the air quality conversion, and the standalone weather presets.

Existing series keep their saved unit. A series created from an earlier
template may expect visibility in km, precipitation amounts in mm or wind
speed in m/s. Send the unit saved in the destination series, or create a
series from the updated template and select it in Shortcuts. Convert historical
values to the new unit if transferring them. For example, `5 mm` becomes
`0.005 m` and `10 km` becomes `10000 m`.

Use **Rain Gauge** (`rainfall`) to log rain measured separately with a gauge.
Use **Precipitation Amount** for quantities returned by the weather source.
