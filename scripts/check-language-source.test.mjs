import test from 'node:test';
import assert from 'node:assert/strict';
import { checkLanguageSource } from './check-language-source.mjs';

test('a source-only release can include an intentionally empty template slot', () => {
  const manifest = { pluginId: 'official.example', messageNamespace: 'official.example',
    descriptionKey: 'official.example.description', defaultMessages: { 'official.example.description': 'Example', 'official.example.hint': '' } };
  assert.equal(checkLanguageSource(manifest), 2);
  const task = { id: 'summarize', descriptionKey: manifest.descriptionKey, operation: 'text', requirement: 'optional', tier: 'fast' };
  assert.equal(checkLanguageSource({ ...manifest, aiTasks: [task] }), 2);
  assert.throws(() => checkLanguageSource({ ...manifest, aiTasks: [{ ...task, descriptionKey: 'official.example.missing' }] }), /Missing AI task description/);
  assert.throws(() => checkLanguageSource({ ...manifest, messageNamespace: 'foreign.plugin' }));
  assert.throws(() => checkLanguageSource({ ...manifest, defaultMessages: { ...manifest.defaultMessages, 'foreign.key': 'x' } }));
});

test('checks declared variables and balanced conditional branches using the SDK parser', () => {
  const key = 'official.example.description';
  const manifest = { pluginId: 'official.example', messageNamespace: 'official.example', descriptionKey: key,
    operatorConsole: { controls: [{ ui: { textDefinitions: [{ key, variables: ['ready', 'name'] }] } }] } };
  const check = text => checkLanguageSource({ ...manifest, defaultMessages: { [key]: text } });
  assert.equal(check('{{#if ready}}Hello {name}{{else}}Wait{{/if}}'), 1);
  assert.throws(() => check('Hello {guest}'), /undeclared variable/);
  assert.throws(() => check('{{#if ready}}Hello'), /invalid template/);
  assert.throws(() => checkLanguageSource({ ...manifest, defaultMessages: {} }), /Missing declared source/);
});
