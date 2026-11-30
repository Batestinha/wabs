// Parses the built index.json with WABP's own registry schema, which is what every WABP
// installation does before any plugin install or update. One refused version refuses the whole
// index, so CI must never publish an index WABP rejects.
//   (cd wabp && npx tsx ../scripts/check-with-wabp.ts ../index.json)
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pluginRegistryIndexSchema } from './src/platform/pluginRuntime/manager/pluginRegistryIndex';

const file = path.resolve(process.argv[2] ?? '../index.json');
const result = pluginRegistryIndexSchema.safeParse(JSON.parse(readFileSync(file, 'utf8')));
if (!result.success) {
  console.error(`WABP refuses ${file}; every plugin install and update would fail:`);
  for (const issue of result.error.issues.slice(0, 20)) console.error(`  ${issue.path.join('.')}: ${issue.message}`);
  process.exit(1);
}
console.log(`WABP accepts ${file}: ${result.data.plugins.length} plugins.`);
