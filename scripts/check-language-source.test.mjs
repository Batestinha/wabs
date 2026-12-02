import test from 'node:test';
import assert from 'node:assert/strict';
import { checkLanguageSource } from './check-language-source.mjs';

test('a source-only release can include an intentionally empty template slot', () => {
  const manifest = { pluginId: 'official.example', messageNamespace: 'official.example',
    descriptionKey: 'official.example.description', defaultMessages: { 'official.example.description': 'Example', 'official.example.hint': '' } };
  assert.equal(checkLanguageSource(manifest), 2);
  assert.throws(() => checkLanguageSource({ ...manifest, messageNamespace: 'foreign.plugin' }));
  assert.throws(() => checkLanguageSource({ ...manifest, defaultMessages: { ...manifest.defaultMessages, 'foreign.key': 'x' } }));
});
