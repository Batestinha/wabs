import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/** Accept a publisher's manifest data without loading any plugin code. */
export function checkLanguageSource({ pluginId, messageNamespace, descriptionKey, defaultMessages }) {
  assert.match(pluginId, /^[a-z][a-z0-9-]*(?:\.[a-z][a-z0-9-]*)*$/u);
  assert.ok(messageNamespace === pluginId || messageNamespace.startsWith(pluginId + '.'), 'The plugin must own its namespace');
  assert.ok(defaultMessages && typeof defaultMessages === 'object' && !Array.isArray(defaultMessages), 'Supply manifest.defaultMessages');
  for (const [key, text] of Object.entries(defaultMessages)) {
    assert.ok(key.startsWith(messageNamespace + '.'), 'Foreign source key: ' + key);
    assert.equal(typeof text, 'string', key);
  }
  assert.ok(defaultMessages[descriptionKey]?.trim(), 'Missing source description');
  return Object.keys(defaultMessages).length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const count = checkLanguageSource(JSON.parse(readFileSync(process.argv[2] ?? 0, 'utf8')));
  console.log(count + ' source messages validated.');
}
