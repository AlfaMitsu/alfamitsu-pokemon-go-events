import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('event list bounded and filters reset pagination',()=>{const s=read('app/page.tsx');assert.match(s,/visible\.slice\(0,eventLimit\)/);assert.match(s,/setEventLimit\(36\)/);assert.match(s,/Show more events/)});
test('offline worker excludes admin and API requests',()=>{const s=read('public/sw.js');assert.match(s,/startsWith\('\/admin'\)/);assert.match(s,/startsWith\('\/api\/'\)/);assert.match(s,/offline\.html/)});
test('manifest references existing icon',()=>{const m=JSON.parse(read('public/manifest.webmanifest'));assert.equal(m.display,'standalone');assert.ok(read('public'+m.icons[0].src).includes('<svg'))});
