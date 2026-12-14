import assert from 'node:assert/strict';
import { progress } from '../src/actions/progress';
import { direct, editingDemo, promptDemo } from '../src/timeline/direct';
import { alpha } from '../src/lib/color';
import { filterTemplates, TEMPLATE_REGISTRY } from '../src/registry';
import { DEFAULT_STYLE, DEFAULT_STYLE_ID, getStyle, STYLE_LIST } from '../src/styles';

// 1. alpha() validation
assert.equal(alpha('#F14627', 0.5), 'rgba(241, 70, 39, 0.5)');
assert.equal(alpha('#fff', 0.25), 'rgba(255, 255, 255, 0.25)');
assert.equal(alpha('  #0aB  ', 1), 'rgba(0, 170, 187, 1)');
assert.equal(alpha('#000000', 0), 'rgba(0, 0, 0, 0)');
for (const bad of ['#F1462733', '#ffff', 'red', '#GGGGGG', '', '123456']) {
  assert.throws(() => alpha(bad, 0.5), /expected 3- or 6-digit hex color/);
}
assert.throws(() => alpha('#FFFFFF', Number.NaN), /expected finite opacity/);
assert.throws(() => alpha('#FFFFFF', Number.POSITIVE_INFINITY), /expected finite opacity/);

// 2. getStyle() strict lookup & prototype safety
assert.equal(getStyle(undefined), DEFAULT_STYLE);
assert.equal(getStyle(DEFAULT_STYLE_ID), DEFAULT_STYLE);
for (const badId of ['toString', 'constructor', '__proto__', 'valueOf', 'nonexistent-style']) {
  assert.throws(() => getStyle(badId), /Unknown style pack/);
}

// 3. Every registered StylePack's id is Remotion Folder-safe and palette tokens are valid hex for alpha()
for (const pack of STYLE_LIST) {
  assert.match(pack.id, /^[a-z0-9-]+$/, `Style id "${pack.id}" must be kebab-case for Remotion Folder names`);
  for (const hex of [pack.palette.background, pack.palette.foreground, pack.palette.accent, pack.palette.surface]) {
    assert.match(alpha(hex, 0.5), /^rgba\(\d+, \d+, \d+, 0\.5\)$/);
  }
  if (pack.palette.extra) {
    for (const hex of Object.values(pack.palette.extra)) {
      assert.match(alpha(hex, 0.5), /^rgba\(\d+, \d+, \d+, 0\.5\)$/);
    }
  }
}

// 4. filterTemplates() style isolation & '*' wildcard symmetry
const defaultC1 = filterTemplates({ carrier: 'C1_fullscreen' });
const explicitC1 = filterTemplates({ style: 'tactile-canvas', carrier: 'C1_fullscreen' });
const wildcardC1 = filterTemplates({ style: '*', carrier: 'C1_fullscreen' });
const unknownC1 = filterTemplates({ style: 'unregistered-style', carrier: 'C1_fullscreen' });

assert.ok(defaultC1.length > 0);
assert.equal(defaultC1.length, explicitC1.length);
assert.equal(wildcardC1.length, explicitC1.length);
assert.equal(unknownC1.length, 0);

// Synthetic Style #2 isolation test (omitting query.style must NOT leak foreign styles)
const c1Sample = TEMPLATE_REGISTRY.find((e) => e.manifest.carrier === 'C1_fullscreen')!;
const syntheticEntry = {
  ...c1Sample,
  manifest: { ...c1Sample.manifest, id: 'CyberComparison', style: 'cyber-lime' as const },
};
const universalEntry = {
  ...c1Sample,
  manifest: { ...c1Sample.manifest, id: 'UniversalTest', style: '*' as const },
};
const mixedRegistry = [...TEMPLATE_REGISTRY, syntheticEntry, universalEntry];
const defaultMatches = filterTemplates({ carrier: 'C1_fullscreen' }, mixedRegistry);
assert.equal(defaultMatches.some((e) => e.manifest.id === 'CyberComparison'), false);
assert.equal(defaultMatches.some((e) => e.manifest.id === 'UniversalTest'), true);
const cyberMatches = filterTemplates({ style: 'cyber-lime', carrier: 'C1_fullscreen' }, mixedRegistry);
assert.deepEqual(
  cyberMatches.map((e) => e.manifest.id),
  ['CyberComparison', 'UniversalTest'],
);
const allStyleMatches = filterTemplates({ style: '*', carrier: 'C1_fullscreen' }, mixedRegistry);
assert.equal(allStyleMatches.some((e) => e.manifest.id === 'CyberComparison'), true);

console.log(`Core tests PASSED (${STYLE_LIST.length} style packs, alpha / getStyle / filterTemplates verified).`);

assert.deepEqual(STYLE_LIST.map(s => s.id), ['tactile-canvas']);
const film = direct([...editingDemo, ...promptDemo.map(b=>({...b,number:b.number+4}))]);
assert.equal(film.groups.length,2);
assert.equal(film.cuts.length,film.beats.length-1);
assert.equal(film.groups[1].start,315);
assert.equal(film.cuts[3].frame,315);
assert.equal(film.cuts[3].end-film.cuts[3].start,120);
for (const [i,beat] of film.beats.entries()) {
  assert.equal(beat.start,i ? film.beats[i-1].end : 0);
  assert.equal(progress(beat.start,beat),0);
  assert.equal(progress(beat.end-1,beat),1);
}
assert.throws(()=>direct(editingDemo,'other'),/当前仅支持/);
assert.throws(()=>direct([editingDemo[1]]),/剪辑动作顺序/);
assert.throws(()=>direct([{...editingDemo[0],frames:66}]),/时间不足/);
assert.throws(()=>direct([editingDemo[0],promptDemo[0],editingDemo[1]]),/必须连续/);
assert.throws(()=>direct([editingDemo[0],{...promptDemo[0],groupId:'editing'}]),/切换场景/);
assert.throws(()=>direct([promptDemo[0],promptDemo[0]]),/重复/);
console.log('Continuous shot timing and scene validation passed.');
