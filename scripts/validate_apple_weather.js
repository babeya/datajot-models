import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { LANGUAGES } from './utils/locales.js'

// Each pair checks the metric and imperial templates for the same detail.
const pairedTemplates = [
  [['temperature_outdoor_metric', 'c', 0, 'outside_temp_deg_c'], ['temperature_outdoor_imperial', 'f', 0, 'outside_temp_deg_f']],
  [['temperature_outdoor_low_metric', 'c', 0, 'outside_temp_deg_c'], ['temperature_outdoor_low_imperial', 'f', 0, 'outside_temp_deg_f']],
  [['temperature_outdoor_high_metric', 'c', 0, 'outside_temp_deg_c'], ['temperature_outdoor_high_imperial', 'f', 0, 'outside_temp_deg_f']],
  [['feels_like_temperature_metric', 'c', 0, 'outside_temp_deg_c'], ['feels_like_temperature_imperial', 'f', 0, 'outside_temp_deg_f']],
  [['dew_point_metric', 'c', 0, 'dew_point_deg_c'], ['dew_point_imperial', 'f', 0, 'dew_point_deg_f']],
  [['wind_speed', 'km_h', 0, 'wind_speed_kmh'], ['wind_speed_imperial', 'mph', 0, 'wind_speed_mph']],
  [['atmospheric_pressure', 'hPa', 0, 'atmospheric_pressure_hpa'], ['atmospheric_pressure_imperial', 'inHg', 1, 'atmospheric_pressure_inhg']],
  [['visibility', 'm', 1, 'visibility_m'], ['visibility_imperial', 'mi', 1, 'visibility_mi']],
  [['precipitation_amount', 'm', 1, 'precipitation_amount_m'], ['precipitation_amount_imperial', 'in', 1, 'precipitation_amount_in']]
]
const sharedTemplates = [
  ['wind_direction', 'degree', 0, 'wind_direction_degrees'],
  ['precipitation_chance', 'percent', 0, 'precipitation_chance_percentage'],
  ['humidity', 'percent', 1, 'humidity_percentage'],
  ['uv_index', 'count', 0, 'uv_index_who'],
  ['outdoor_air_quality', 'count', 0, 'outdoor_air_quality_local_index'],
  ['cloud_cover', 'percent', 0, 'cloud_cover_percentage']
]
const adaptiveSubUnits = {
  visibility: { mm: 0.001, cm: 0.01, m: 1, km: 1000 },
  precipitation_amount: { m: 1, mm: 0.001 }
}

const comparisons = {
  '<': (value, threshold) => value < threshold,
  '<=': (value, threshold) => value <= threshold,
  '>': (value, threshold) => value > threshold,
  '>=': (value, threshold) => value >= threshold
}
const match = (profile, value) => profile.thresholds.find(t => comparisons[t.operatorType](value, t.value))

const equivalentUnits = [
  ['outside_temp_deg_c', 'outside_temp_deg_f', value => value * 9 / 5 + 32],
  ['dew_point_deg_f', 'dew_point_deg_c', value => (value - 32) * 5 / 9],
  ['wind_speed_kmh', 'wind_speed_mph', value => value / 3.6 / 0.44704],
  ['atmospheric_pressure_hpa', 'atmospheric_pressure_inhg', value => value / 33.8639],
  ['visibility_m', 'visibility_km', value => value / 1000],
  ['visibility_km', 'visibility_mi', value => value * 1000 / 1609.34],
  ['precipitation_amount_m', 'precipitation_amount_mm', value => value * 1000],
  ['precipitation_amount_mm', 'precipitation_amount_in', value => value / 25.4]
]

for (const lang of LANGUAGES) {
  const { series, svc } = JSON.parse(readFileSync(new URL(`../build/bundle-${lang}.json`, import.meta.url), 'utf8'))
  const seriesByKey = new Map(series.map(template => [template.key, template]))
  const profiles = new Map(svc.map(profile => [profile.key, profile]))
  for (const [key, baseUnit, precision, profileKey] of [...pairedTemplates.flat(), ...sharedTemplates]) {
    const template = seriesByKey.get(key)
    const context = `${lang}/${key}`
    assert(template, `${context}: missing template`)
    assert.equal(template.decimalPrecision, precision, `${context}: display precision`)
    assert.equal(template.unit.baseUnit, baseUnit, `${context}: base unit`)
    const factors = Object.fromEntries(template.unit.subUnits.map(({ key, factor }) => [key, factor]))
    assert.deepEqual(factors, adaptiveSubUnits[key] ?? { [baseUnit]: 1 }, `${context}: display unit factors`)
    assert.equal(template.svc.key, profileKey, `${context}: visualization preset`)
    assert.equal(template.svc.unit, template.unit.key, `${context}: threshold unit`)
    assert.equal(template.svc.includesEmptyAggregates, false, `${context}: keep missing readings absent`)
  }
  for (const [firstKey, secondKey, convert] of equivalentUnits) {
    const first = profiles.get(firstKey)
    const second = profiles.get(secondKey)
    assert.equal(first.thresholds.length, second.thresholds.length)
    for (const [index, threshold] of first.thresholds.entries()) {
      const { value, ...style } = second.thresholds[index]
      const { value: sourceValue, ...sourceStyle } = threshold
      assert.deepEqual(style, sourceStyle, `${lang}/${secondKey}: same labels and colors in both units`)
      assert(Math.abs(convert(sourceValue) - value) < 1e-8, `${lang}/${secondKey}: equivalent thresholds`)
      assert.equal(match(first, sourceValue)?.order, match(second, value)?.order, `${lang}/${secondKey}: exact boundary`)
      for (const sample of [sourceValue - 1e-4, sourceValue + 1e-4]) {
        assert.equal(match(first, sample)?.order, match(second, convert(sample))?.order, `${lang}/${secondKey}/${sample}`)
      }
    }
  }

  const level = seriesByKey.get('outdoor_air_quality_level')
  assert.equal(level.graphType, 'points')
  assert.equal(level.aggregationMethod, 'last')
  assert.equal(level.decimalPrecision, 0)
  assert.equal(level.svc.includesEmptyAggregates, false)
  assert.equal(level.svc.thresholdAxisLabelDisplayMode, 'valueAndLabel')
  assert.deepEqual(level.svc.yAxisBounds, [{ lowerBound: 0, upperBound: 5 }])
  const levels = [0, 1, 2, 3, 4, 5].map(code => {
    const threshold = match(level.svc, code)
    assert.equal(threshold.value, code, `${lang}: exact air quality level ${code}`)
    return threshold
  })
  assert.equal(level.svc.thresholds.length, 6)
  assert.equal(new Set(levels.map(t => t.label)).size, 6)
  assert.deepEqual(levels.map(t => t.colorHex), ['#22C55E', '#EAB308', '#F97316', '#DC2626', '#9333EA', '#7E0023'])
  for (const stat of ['Average', 'Median', 'Sum', 'Count', 'Min', 'Max']) {
    assert.equal(level.svc[`show${stat}`], false)
  }
  assert.deepEqual(seriesByKey.get('outdoor_air_quality').svc.thresholds, [], `${lang}: local index has a source-specific scale`)

  const us = profiles.get('outdoor_air_quality_us_aqi')
  assert.deepEqual([0, 50, 51, 100, 101, 150, 151, 200, 201, 300, 301].map(value => match(us, value)?.colorHex),
    ['#00E400', '#00E400', '#FFFF00', '#FFFF00', '#FF7E00', '#FF7E00', '#FF0000', '#FF0000', '#8F3F97', '#8F3F97', '#7E0023'])

  const uv = seriesByKey.get('uv_index')
  assert.equal(uv.aggregationMethod, 'max')
  assert.deepEqual([0, 2, 3, 5, 6, 7, 8, 10, 11].map(value => match(uv.svc, value)?.colorHex),
    ['#289500', '#289500', '#F7E400', '#F7E400', '#F85900', '#F85900', '#D8001D', '#D8001D', '#6B49C8'])

  const wind = seriesByKey.get('wind_direction')
  assert.equal(wind.aggregationMethod, 'last')
  assert.equal(match(wind.svc, 0).label, match(wind.svc, 360).label)
  assert.notEqual(match(wind.svc, 337).colorHex, match(wind.svc, 338).colorHex)
  assert.equal(seriesByKey.get('wind_gust').aggregationMethod, 'max')
  assert.equal(seriesByKey.get('wind_gust').svc.key, 'wind_gust_ms')
  assert.equal(profiles.get('outdoor_humidity_percentage').thresholds.length, 6)

  for (const key of ['precipitation_amount', 'precipitation_amount_imperial', 'precipitation_chance']) {
    assert.equal(seriesByKey.get(key).aggregationMethod, 'last', `${lang}/${key}: use the latest reading per interval`)
  }
  for (const key of ['precipitation_amount_mm', 'precipitation_amount_in', 'precipitation_chance_percentage']) {
    const profile = profiles.get(key)
    assert.notEqual(match(profile, 0).label, match(profile, 0.01).label, `${lang}/${key}: distinguish zero from traces`)
  }

  const precipitation = seriesByKey.get('precipitation_amount')
  assert.equal(precipitation.unit.key, 'precipitation_m', `${lang}: use the dedicated precipitation unit`)
  assert.deepEqual([0, 0.0005, 0.001, 0.005, 0.015, 0.03].map(value => match(precipitation.svc, value)?.order),
    [1, 6, 5, 4, 3, 2], `${lang}: assign imported precipitation in meters to the correct band`)
  const visibility = seriesByKey.get('visibility')
  assert.equal(visibility.unit.key, 'distance_metric', `${lang}: reuse the metric distance unit`)
  assert.deepEqual([199, 200, 999, 1000, 4000, 10000].map(value => match(visibility.svc, value)?.order),
    [5, 4, 4, 3, 2, 1], `${lang}: assign imported visibility in meters to the correct band`)
}

console.log('✅ Apple Weather units, precision, threshold boundaries, colors and labels verified in all locales')
