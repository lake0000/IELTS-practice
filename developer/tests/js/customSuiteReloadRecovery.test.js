#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..', '..');
const suiteSource = fs.readFileSync(path.join(root, 'js', 'app', 'suitePracticeMixin.js'), 'utf8');
const mainSource = fs.readFileSync(path.join(root, 'js', 'main.js'), 'utf8');
const preferenceSource = fs.readFileSync(path.join(root, 'js', 'utils', 'BrowsePreferencesUtils.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const actionsSource = fs.readFileSync(path.join(root, 'js', 'presentation', 'indexInteractions.js'), 'utf8');

const marker = 'ielts-atlas.custom-suite-picker-active';
assert.match(suiteSource, new RegExp(`setItem\\('${marker}', '1'\\)`), 'starting a custom picker must mark an interrupted reload');
assert.match(suiteSource, new RegExp(`removeItem\\('${marker}'\\)`), 'normal confirm/cancel must clear the reload marker');
assert.match(mainSource, new RegExp(`getItem\\('${marker}'\\) === '1'`), 'browse hydration must detect an interrupted picker');
assert.match(mainSource, /if \(interruptedCustomSuitePicker\)[\s\S]*?setBrowseFilterState\('all', 'all'\)/, 'an interrupted picker must return to the full bank');
assert.match(html, /id="browse-reset-view-btn"/, 'a filtered bank must expose an explicit return-to-all control');
assert.match(actionsSource, /case 'reset-browse-view':[\s\S]*?resetBrowseViewToAll/, 'the return-to-all control must use the atomic reset path');
assert.match(preferenceSource, /function syncBrowseResetControl\(\)/, 'the return-to-all control must track the current browse filter');

process.stdout.write(JSON.stringify({
    status: 'pass',
    detail: 'custom suite reload recovery returns temporary picker filters to the full bank and exposes a reset control'
}));
