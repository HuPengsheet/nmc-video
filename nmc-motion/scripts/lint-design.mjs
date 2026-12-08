#!/usr/bin/env node
/**
 * Repository design & multi-style architecture gate:
 * 1. Style token isolation across ALL of src/:
 *    - Raw #hex color literals are ONLY allowed inside src/styles/<style-id>/theme.ts
 *    - Raw rgb()/rgba() calls are ONLY allowed inside src/lib/color.ts
 * 2. Remotion determinism & transform rules across ALL of src/:
 *    - Zero CSS `transform:` strings (must use translate / scale / rotate)
 *    - Zero `Math.random()`, `@keyframes`, or CSS `transition:`
 * 3. Docs & Style Pack integrity:
 *    - docs/COMMON_SPEC.md exists
 *    - Every src/styles/<style-id>/ has STYLE.md & theme.ts and is registered in STYLES in src/styles/index.ts
 * 4. Template integrity:
 *    - Every src/templates/<name>/ has manifest.ts, schema.ts, timeline.ts and is registered in src/registry.ts
 *    - Every manifest.id is globally unique
 *    - Every explicit manifest.style is either '*' or a registered style pack
 * 5. Overlay safe zones have zero intersection with FACE_EXCLUSION / SUBTITLE_EXCLUSION
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const errors = [];

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const allSrcFiles = walk(path.join(ROOT, 'src'));
const isStyleTheme = (rel) => /^src\/styles\/[^/]+\/theme\.ts$/.test(rel);
const isColorUtil = (rel) => rel === 'src/lib/color.ts';

const hexRe = /#[0-9a-fA-F]{3,8}\b/;
const rgbaRe = /\brgba?\(/;
const transformRe = /\btransform\s*:/;
const randomRe = /\bMath\.random\s*\(/;
const keyframesRe = /@keyframes\b/;
const cssTransitionRe = /\btransition\s*:/;

for (const file of allSrcFiles) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('*')) return;
    if (hexRe.test(line) && !isStyleTheme(rel)) {
      errors.push(`${rel}:${idx + 1} hardcoded hex color found (define palette colors only in src/styles/<style-id>/theme.ts)`);
    }
    if (rgbaRe.test(line) && !isColorUtil(rel)) {
      errors.push(`${rel}:${idx + 1} hardcoded rgb()/rgba() found (use alpha() from src/lib/color.ts)`);
    }
    if (transformRe.test(line)) {
      errors.push(`${rel}:${idx + 1} CSS transform string found (use translate / scale / rotate)`);
    }
    if (randomRe.test(line)) {
      errors.push(`${rel}:${idx + 1} Math.random() found (Remotion animations must be deterministic)`);
    }
    if (keyframesRe.test(line)) {
      errors.push(`${rel}:${idx + 1} @keyframes found (drive all animations from useCurrentFrame())`);
    }
    if (cssTransitionRe.test(line)) {
      errors.push(`${rel}:${idx + 1} CSS transition found (drive all animations from useCurrentFrame())`);
    }
  });
}

// Verify universal spec exists
if (!fs.existsSync(path.join(ROOT, 'docs/COMMON_SPEC.md'))) {
  errors.push('Missing universal spec: docs/COMMON_SPEC.md');
}

// Verify every style pack directory has STYLE.md + theme.ts and is registered in STYLES
const stylesIndexPath = path.join(ROOT, 'src/styles/index.ts');
const stylesIndexSrc = fs.existsSync(stylesIndexPath) ? fs.readFileSync(stylesIndexPath, 'utf8') : '';
const stylesBlockMatch = stylesIndexSrc.match(/export const STYLES[\s\S]*?=\s*\{([\s\S]*?)\};/);
const stylesBlock = stylesBlockMatch ? stylesBlockMatch[1] : '';

const styleDirs = fs.existsSync(path.join(ROOT, 'src/styles'))
  ? fs
      .readdirSync(path.join(ROOT, 'src/styles'), { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort()
  : [];

if (styleDirs.length === 0) {
  errors.push('No style packs found under src/styles/<style-id>/');
}

const registeredStyles = new Set();
for (const styleId of styleDirs) {
  for (const req of ['STYLE.md', 'theme.ts']) {
    const p = path.join(ROOT, 'src/styles', styleId, req);
    if (!fs.existsSync(p)) {
      errors.push(`src/styles/${styleId} missing required ${req}`);
    }
  }
  const keyRe = new RegExp(`['"]${styleId}['"]\\s*:|\\b${styleId}\\s*:`);
  if (!stylesIndexSrc.includes(`./${styleId}/theme`) || !keyRe.test(stylesBlock)) {
    errors.push(`src/styles/${styleId} is not registered in STYLES inside src/styles/index.ts`);
  } else {
    registeredStyles.add(styleId);
  }
}

// Verify every template directory has required files, unique id, valid style, and registry entry
const registrySrc = fs.readFileSync(path.join(ROOT, 'src/registry.ts'), 'utf8');
const templateDirs = fs
  .readdirSync(path.join(ROOT, 'src/templates'), { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

const seenIds = new Map();
for (const dir of templateDirs) {
  for (const req of ['manifest.ts', 'schema.ts', 'timeline.ts']) {
    const p = path.join(ROOT, 'src/templates', dir, req);
    if (!fs.existsSync(p)) {
      errors.push(`src/templates/${dir} missing required ${req}`);
    }
  }
  if (!registrySrc.includes(`./templates/${dir}/manifest`)) {
    errors.push(`src/templates/${dir} is not registered in src/registry.ts`);
  }

  const manifestPath = path.join(ROOT, 'src/templates', dir, 'manifest.ts');
  if (fs.existsSync(manifestPath)) {
    const mSrc = fs.readFileSync(manifestPath, 'utf8');
    const idMatch = mSrc.match(/\bid\s*:\s*['"]([^'"]+)['"]/);
    if (!idMatch) {
      errors.push(`src/templates/${dir}/manifest.ts missing string id field`);
    } else {
      const id = idMatch[1];
      if (seenIds.has(id)) {
        errors.push(`Duplicate manifest.id "${id}" in src/templates/${dir} and src/templates/${seenIds.get(id)}`);
      } else {
        seenIds.set(id, dir);
      }
    }
    const styleMatch = mSrc.match(/\bstyle\s*:\s*['"]([^'"]+)['"]/);
    if (styleMatch) {
      const declaredStyle = styleMatch[1];
      if (declaredStyle !== '*' && !registeredStyles.has(declaredStyle)) {
        errors.push(`src/templates/${dir}/manifest.ts declares unregistered style "${declaredStyle}"`);
      }
    }
  }
}

// Verify safe-zone math directly from src/lib/safeZones.ts
const szSrc = fs.readFileSync(path.join(ROOT, 'src/lib/safeZones.ts'), 'utf8');
const parseRect = (name) => {
  const m = szSrc.match(new RegExp(`${name}[^\\{]*\\{\\s*x:\\s*(\\d+),\\s*y:\\s*(\\d+),\\s*width:\\s*(\\d+),\\s*height:\\s*(\\d+)`));
  if (!m) {
    errors.push(`Could not parse ${name} rect in src/lib/safeZones.ts`);
    return null;
  }
  return { x: +m[1], y: +m[2], width: +m[3], height: +m[4] };
};
const intersects = (a, b) =>
  Math.max(a.x, b.x) < Math.min(a.x + a.width, b.x + b.width) &&
  Math.max(a.y, b.y) < Math.min(a.y + a.height, b.y + b.height);

const face = parseRect('FACE_EXCLUSION');
const subtitle = parseRect('SUBTITLE_EXCLUSION');
for (const zoneName of ['left_rail', 'right_rail', 'top_corner', 'lower_third']) {
  const rect = parseRect(zoneName);
  if (rect && face && intersects(rect, face)) {
    errors.push(`SAFE_ZONES.${zoneName} intersects FACE_EXCLUSION`);
  }
  if (rect && subtitle && intersects(rect, subtitle)) {
    errors.push(`SAFE_ZONES.${zoneName} intersects SUBTITLE_EXCLUSION`);
  }
}

if (errors.length > 0) {
  console.error('Design lint FAILED:');
  for (const err of errors) console.error('  -', err);
  process.exit(1);
}

console.log(
  `Design lint PASSED (${styleDirs.length} style packs, ${templateDirs.length} templates, ${allSrcFiles.length} source files, 4 overlay safe zones verified).`,
);
