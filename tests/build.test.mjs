import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
import {bundle} from '../build.mjs';
import {categories} from '../src/categories/catalog.mjs';

for (const [folder, spec] of Object.entries(categories)) {
  test(folder + ' is standalone and current', () => {
    const path = folder + '/' + folder.toLowerCase() + '.js';
    const js = readFileSync(path, 'utf8');
    assert.equal(js, bundle(folder, spec));
    new Script(js);
    assert.ok(!js.includes('import('));
    if (spec.component === 'dashboard') assert.ok(!js.includes('function showcase('));
    else assert.ok(!js.includes('function dashboard('));
  });
}
