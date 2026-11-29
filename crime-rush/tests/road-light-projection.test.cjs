const assert=require('node:assert/strict'),R=require('../engine/world/road-light-projection.js'),P=require('../../crime-rush-library/vehicles/catalog.js').unified.typeProfiles.t1.lighting.roadBeam,J=require('../../crime-rush-library/vehicles/standards/t1.json').lighting.roadBeam;
assert.deepEqual(P,J);const project=z=>{const q=1/(1+z/155);return {center:432,half:600*q,y:180+252*q};};
const options={lane:.25,z:30,angle:0,mode:'low',anchors:[-.085,.085],profile:P},low=R.geometry(project,options),high=R.geometry(project,{...options,mode:'high'});
assert.equal(low.length,2);assert.equal(low[0].length,P.segments+1);assert.equal(low[0][0].z,68);assert.equal(low[0].at(-1).z,68+P.low.range);assert.ok(high[0].at(-1).z>low[0].at(-1).z);assert.ok(low[0][0].center<low[1][0].center);
for(const beam of low)for(let i=1;i<beam.length;i++)assert.ok(beam[i].y<beam[i-1].y);
const turn=R.geometry(project,{...options,angle:15})[0],opposite=R.geometry(project,{...options,angle:-15})[0];assert.equal(turn[0].center,opposite[0].center);assert.ok(turn.at(-1).center>low[0].at(-1).center&&opposite.at(-1).center<low[0].at(-1).center);
const clipped=R.geometry(project,{...options,lane:.25,angle:-20,roadBounds:()=>[.23,1.73]});for(const beam of clipped){const polygon=R.ribbon(beam,1);for(let i=0;i<polygon.length;i++){const row=beam[i<beam.length?i:polygon.length-1-i];assert.ok(polygon[i][0]>=row.min&&polygon[i][0]<=row.max);}}
assert.deepEqual(R.geometry(project,{...options,mode:'off'}),[]);assert.deepEqual(R.geometry(project,{...options,anchors:[]}),[]);assert.throws(()=>R.geometry(project,{...options,angle:NaN}));assert.throws(()=>R.geometry(project,{...options,roadBounds:()=>[1,0]}));
console.log('Road beams: profile parity, two anchors, range, yaw, perspective, median clipping and off OK');
