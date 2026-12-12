'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'../../crime-rush-library/roadside/hd-v2'),m=JSON.parse(fs.readFileSync(path.join(dir,'core-manifest.json'),'utf8'));
assert.equal(m.files.length,16);assert.equal(new Set(m.files.map(f=>f.file)).size,16);
for(const f of m.files){const b=fs.readFileSync(path.join(dir,f.file));assert.equal(b.toString('ascii',0,4),'RIFF',f.file);assert.equal(b.toString('ascii',8,12),'WEBP',f.file);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),f.sha256,f.file);}
console.log('Roadside HD v2: all 16 binary hashes match core manifest');
