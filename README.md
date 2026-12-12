# Amer Karim · Relative Humidity and Dew Point

The saturation vapour pressure at a temperature, the relative and absolute humidity, the dew point, and the vapour pressure a wanted humidity needs. In Arabic.

**Live:** https://amerkarimhm.github.io/Amer-Karim-Relative-Humidity-and-Dew-Point/

## What it does

1. **Relative humidity.** `RH = e/e_s × 100` with the saturation pressure from the Magnus form, so a vapour pressure of 11.7 hPa at 20 °C reads 50.07% against a saturation of 23.369 hPa.
2. **Absolute humidity.** `ρ = e M/(R T)` in grams per cubic metre: 60% at 20 °C holds 10.365 g/m³.
3. **The dew point.** `T_d = 243.5γ/(17.67 - γ)` with `γ = ln(RH/100) + 17.67t/(t + 243.5)`: 20 °C at 60% gives 12.007 °C, and the page also prints the vapour pressure a chosen humidity would need.

Refused in Arabic: a temperature outside -40 to 60 °C (where the formula stops being accurate), a vapour pressure above saturation, a negative vapour pressure, a relative humidity outside 0 to 100, and a humidity of exactly zero where a dew point is asked for.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Humidity.saturationPressure(20)                 // 23.369 hPa
Humidity.relativeHumidity(20, 11.7).relative    // 50.0653
Humidity.absoluteHumidity(20, 60).gramsPerCubicMetre  // 10.365
Humidity.dewPoint(20, 60).dewPoint              // 12.007
Humidity.pressureFor(20, 60).vapourPressure     // 14.0217
```

## Tests

```bash
npm test
```

The 14 tests cover the saturation pressure at three temperatures and its rise with temperature, the 50% reading, a vapour pressure above saturation refused, saturated air at exactly 100%, the absolute humidity, the dew point, the air being saturated at the dew point, saturated air having its own temperature as its dew point, the pressure for a wanted humidity with the round trip, every refusal with its Arabic message, the library in a bare `vm` context, no duplicate id, and the page loading that same library without carrying the Magnus constants itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
