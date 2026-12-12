(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Humidity = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var M_WATER = 0.018016;   // kg/mol
  var R = 8.314;            // J/(mol K)
  var T0 = 273.15;

  function num(v, name) {
    if (typeof v !== 'number' || !isFinite(v)) throw new Error('قيمة غير صالحة: ' + name);
    return v;
  }

  function temperature(t) {
    num(t, 'درجة الحرارة');
    if (t < -40 || t > 60) throw new Error('درجة الحرارة لازم تكون بين سالب 40 و 60 درجة مئوية عشان المعادلة تفضل دقيقة');
    return t;
  }

  // saturation vapour pressure in hPa, Magnus form
  function saturationPressure(t) {
    temperature(t);
    return 6.112 * Math.exp(17.67 * t / (t + 243.5));
  }

  function relativeHumidity(t, vapourPressure) {
    temperature(t);
    num(vapourPressure, 'ضغط البخار');
    if (vapourPressure < 0) throw new Error('ضغط البخار لازم يكون موجب أو صفر');
    var es = saturationPressure(t);
    var rh = vapourPressure / es * 100;
    if (rh > 100.0001) throw new Error('ضغط البخار أكبر من ضغط التشبع عند الدرجة دي، والرطوبة مش بتزيد عن 100%');
    return { saturation: es, relative: Math.min(rh, 100), vapourPressure: vapourPressure, temperature: t };
  }

  // absolute humidity in g/m3 from the partial pressure and the temperature
  function absoluteHumidity(t, rh) {
    temperature(t);
    num(rh, 'الرطوبة النسبية');
    if (rh < 0 || rh > 100) throw new Error('الرطوبة النسبية لازم تكون بين صفر و 100');
    var es = saturationPressure(t);
    var e = es * rh / 100;           // hPa
    var kelvin = t + T0;
    var density = e * 100 * M_WATER / (R * kelvin);   // kg/m3
    return { gramsPerCubicMetre: density * 1000, vapourPressure: e, saturation: es, relative: rh };
  }

  // the dew point for a temperature and a relative humidity
  function dewPoint(t, rh) {
    temperature(t);
    num(rh, 'الرطوبة النسبية');
    if (rh <= 0 || rh > 100) throw new Error('الرطوبة النسبية لازم تكون أكبر من صفر وحتى 100');
    var g = Math.log(rh / 100) + 17.67 * t / (t + 243.5);
    var td = 243.5 * g / (17.67 - g);
    return { dewPoint: td, temperature: t, relative: rh, saturationAtDewPoint: saturationPressure(td) };
  }

  // the vapour pressure a wanted relative humidity needs at a temperature
  function pressureFor(t, wantedRelative) {
    temperature(t);
    num(wantedRelative, 'الرطوبة المطلوبة');
    if (wantedRelative <= 0 || wantedRelative > 100) throw new Error('الرطوبة المطلوبة لازم تكون أكبر من صفر وحتى 100');
    var es = saturationPressure(t);
    return { vapourPressure: es * wantedRelative / 100, saturation: es, relative: wantedRelative, temperature: t };
  }

  return {
    saturationPressure: saturationPressure,
    relativeHumidity: relativeHumidity,
    absoluteHumidity: absoluteHumidity,
    dewPoint: dewPoint,
    pressureFor: pressureFor
  };
}));
