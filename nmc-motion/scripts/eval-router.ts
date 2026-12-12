import { readFileSync } from 'node:fs';
import { filterTemplates, type RouteQuery } from '../src/registry';

const seed: { shots: { id: string; query: RouteQuery }[] } =
  JSON.parse(readFileSync('eval/ai-editing-shots.seed.json', 'utf8'));

let hits = 0;
console.log('Shot'.padEnd(25), 'Matches');
for (const shot of seed.shots) {
  const candidates = filterTemplates(shot.query);
  if (candidates.length) hits++;
  console.log(shot.id.padEnd(25), candidates.map(({ manifest }) => manifest.id).join(', ') || '—');
}
console.log(`Hit rate: ${hits}/${seed.shots.length} (${(100 * hits / seed.shots.length).toFixed(1)}%)`);
