import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const H = require('../lib.js');
const near = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} != ${b}`);

test('the saturation pressure at the freezing and room points', () => {
  near(H.saturationPressure(0), 6.112, 1e-6);
  near(H.saturationPressure(20), 23.369, 1e-4);
  near(H.saturationPressure(30), 42.43, 1e-3);
});

test('the saturation pressure rises with the temperature', () => {
  assert.ok(H.saturationPressure(25) > H.saturationPressure(20));
  assert.ok(H.saturationPressure(20) > H.saturationPressure(10));
});

test('a vapour pressure of 11.7 hPa at 20 degrees is about 50 per cent', () => {
  const r = H.relativeHumidity(20, 11.7);
  near(r.relative, 50.0653, 1e-4);
  near(r.saturation, 23.369, 1e-4);
});

test('a vapour pressure above saturation is refused', () => {
  assert.throws(() => H.relativeHumidity(20, 30), /أكبر من ضغط التشبع/);
});

test('saturated air is exactly 100 per cent', () => {
  const es = H.saturationPressure(20);
  near(H.relativeHumidity(20, es).relative, 100);
});

test('the absolute humidity in grams per cubic metre', () => {
  const r = H.absoluteHumidity(20, 60);
  near(r.gramsPerCubicMetre, 10.365, 1e-3);
  near(r.vapourPressure, 14.0217, 1e-3);
});

test('the dew point at 20 degrees and 60 per cent is about 12', () => {
  const r = H.dewPoint(20, 60);
  near(r.dewPoint, 12.007, 1e-3);
});

test('at the dew point the air is saturated', () => {
  const r = H.dewPoint(20, 60);
  near(H.relativeHumidity(r.dewPoint, r.saturationAtDewPoint).relative, 100, 1e-6);
});

test('the dew point of saturated air is the temperature itself', () => {
  near(H.dewPoint(20, 100).dewPoint, 20, 1e-6);
});

test('the pressure a wanted humidity needs, and the round trip', () => {
  const p = H.pressureFor(20, 60);
  near(p.vapourPressure, 14.0217, 1e-3);
  near(H.relativeHumidity(20, p.vapourPressure).relative, 60, 1e-6);
});

test('the refusals carry their Arabic messages', () => {
  assert.throws(() => H.saturationPressure(100), /بين سالب 40 و 60 درجة مئوية/);
  assert.throws(() => H.saturationPressure(-60), /بين سالب 40 و 60 درجة مئوية/);
  assert.throws(() => H.relativeHumidity(20, -1), /موجب أو صفر/);
  assert.throws(() => H.absoluteHumidity(20, 120), /بين صفر و 100/);
  assert.throws(() => H.dewPoint(20, 0), /أكبر من صفر وحتى 100/);
  assert.throws(() => H.pressureFor(20, 0), /أكبر من صفر وحتى 100/);
  assert.throws(() => H.saturationPressure('20'), /قيمة غير صالحة/);
});

test('the library loads in a bare context with no module', () => {
  const src = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');
  const sandbox = { self: {} };
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  assert.equal(typeof sandbox.Humidity.dewPoint, 'function');
  near(sandbox.Humidity.saturationPressure(20), 23.369, 1e-4);
});

test('no id appears twice on the page', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  for (const id of ids) {
    assert.ok(!seen.has(id), `duplicate id ${id}`);
    seen.add(id);
  }
});

test('the page loads the same library and does not use the Magnus constants itself', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d+[a-z]?"><\/script>/);
  assert.match(page, /Humidity\.relativeHumidity/);
  assert.match(page, /Humidity\.dewPoint/);
  assert.match(page, /Humidity\.absoluteHumidity/);
  const inline = page.split('<script>')[1] || '';
  assert.doesNotMatch(inline, /17\.67|243\.5|6\.112/);
});
