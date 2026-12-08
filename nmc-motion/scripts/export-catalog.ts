import { mkdirSync, writeFileSync } from 'node:fs';
import { resolveTemplateStyle } from '../src/lib/manifest';
import { TEMPLATE_REGISTRY } from '../src/registry';
import { STYLE_LIST } from '../src/styles';

const manifests = TEMPLATE_REGISTRY.map(({ manifest }) => ({
  ...manifest,
  style: resolveTemplateStyle(manifest),
}));

const styles = STYLE_LIST.map(({ id, name, zhName, description, specPath }) => ({
  id,
  name,
  zhName,
  description,
  specPath,
}));

mkdirSync('out', { recursive: true });
writeFileSync('out/catalog.json', JSON.stringify(manifests, null, 2) + '\n');
writeFileSync('out/styles.json', JSON.stringify(styles, null, 2) + '\n');
console.log(`Exported ${manifests.length} manifests to out/catalog.json and ${styles.length} styles to out/styles.json`);
