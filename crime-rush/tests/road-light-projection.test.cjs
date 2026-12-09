const assert=require('node:assert/strict'),R=require('../engine/world/road-light-projection.js'),P=require('../../crime-rush-library/vehicles/catalog.js').unified.typeProfiles.t1.lighting.roadBeam,J=require('../../crime-rush-library/vehicles/standards/t1.json').lighting.roadBeam;
assert.deepEqual(P,J);const project=z=>{const q=1/(1+z/155);return {center:432,half:600*q,y:180+252*q};};
const options={lane:.25,z:30,angle:0,mode:'low',anchors:[-.085,.085],profile:P},low=R.geometry(project,options),high=R.geometry(project,{...options,mode:'high'});
assert.equal(low.length,2);assert.equal(low[0].length,P.segments+1);assert.equal(low[0][0].z,68);assert.equal(low[0].at(-1).z,68+P.low.range*.5);assert.ok(high[0].at(-1).z>low[0].at(-1).z);assert.ok(low[0][0].center<low[1][0].center);
for(const beam of low)for(let i=1;i<beam.length;i++)assert.ok(beam[i].y<beam[i-1].y);
const turn=R.geometry(project,{...options,angle:15})[0],opposite=R.geometry(project,{...options,angle:-15})[0];assert.equal(turn[0].center,opposite[0].center);assert.ok(turn.at(-1).center>low[0].at(-1).center&&opposite.at(-1).center<low[0].at(-1).center);
const clipped=R.geometry(project,{...options,lane:.25,angle:-20,roadBounds:()=>[.23,1.73]});for(const beam of clipped){const polygon=R.ribbon(beam,1);for(let i=0;i<polygon.length;i++){const row=beam[i<beam.length?i:polygon.length-1-i];assert.ok(polygon[i][0]>=row.min&&polygon[i][0]<=row.max);}}
assert.deepEqual(R.geometry(project,{...options,mode:'off'}),[]);assert.deepEqual(R.geometry(project,{...options,anchors:[]}),[]);assert.throws(()=>R.geometry(project,{...options,angle:NaN}));assert.throws(()=>R.geometry(project,{...options,roadBounds:()=>[1,0]}));
console.log('Road beams: profile parity, two anchors, range, yaw, perspective, median clipping and off OK');

const dry=R.atmosphereFactors({ambient:.3,fog:0,wet:0,precipitation:0},P),wet=R.atmosphereFactors({ambient:.3,wet:1,rain:'storm'},P,.5);assert.equal(dry.reflection,0);assert.equal(wet.reflection,P.atmosphere.wetReflection);assert.equal(wet.power,.5);assert.ok(wet.rainTransmission<dry.rainTransmission);assert.ok(R.atmosphereFactors({ambient:1},P).contrast<dry.contrast);assert.equal(R.transmission(500,0),1);assert.ok(R.transmission(1000,.85)<R.transmission(100,.85));assert.ok(R.transmission(500,.85)<R.transmission(500,.04));assert.equal(R.atmosphereFactors({wet:NaN,fog:99,ambient:-1},P).fog,1.7);

// Bounded work contract: both headlights share depth samples and one gradient.
// Verify actual operations, not assumed FPS improvements.
let projections=0,boundCalls=0,gradients=0,stops=0,fills=0,saves=0,restores=0;
const countedProject=z=>{projections++;return project(z);},bounds=()=>{boundCalls++;return [-1,1];};
const ctx={save(){saves++;},restore(){restores++;},createLinearGradient(){gradients++;return {addColorStop(t){assert.ok(t>=0&&t<=1);stops++;}};},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){fills++;}};
const budget={...options,roadBounds:bounds};assert.equal(P.segments,12);assert.equal(P.edgeBands,6);
assert.equal(R.draw(ctx,countedProject,{...budget,mode:'off'}).beams,0);assert.equal(R.draw(ctx,countedProject,{...budget,strength:0}).beams,0);assert.equal(projections,0);assert.equal(gradients,0);assert.equal(fills,0);
const dryDraw=R.draw(ctx,countedProject,{...budget,atmosphere:{wet:0}});assert.equal(dryDraw.beams,2);assert.equal(dryDraw.range,P.low.range*.5);assert.equal(projections,13);assert.equal(boundCalls,13);assert.equal(gradients,1);assert.equal(stops,13);assert.equal(fills,12);assert.equal(saves,1);assert.equal(restores,1);
assert.equal(R.draw(ctx,countedProject,{...budget,atmosphere:{wet:1}}).beams,2);assert.equal(projections,26);assert.equal(boundCalls,26);assert.equal(gradients,2);assert.equal(stops,26);assert.equal(fills,26);assert.equal(saves,2);assert.equal(restores,2);
console.log('Pixel lighting budget: shared 13 slices, one gradient, twelve dry/fourteen wet fills; OFF no work');

// Opposing traffic projects toward the camera, without negative road depth.
const incoming=R.geometry(project,{...options,z:400,direction:-1});
assert.equal(incoming.length,2);for(const beam of incoming){assert.equal(beam[0].z,400-P.frontOffset);assert.equal(beam.at(-1).z,Math.max(0,400-P.frontOffset-P.low.range*.5));for(let i=1;i<beam.length;i++){assert.ok(beam[i].z<=beam[i-1].z);assert.ok(beam[i].y>=beam[i-1].y);}}
const nearIncoming=R.geometry(project,{...options,z:10,direction:-1});for(const beam of nearIncoming)for(const sample of beam)assert.equal(sample.z,0);
assert.throws(()=>R.geometry(project,{...options,direction:0}));

// Player-only reduction: preserve shared standard and traffic profile, both modes.
{const original=JSON.stringify(P),player=R.playerProfile(P),traffic={...P,low:{...P.low,range:P.low.range*.5},high:{...P.high,range:P.high.range*.5}};
 for(const mode of ['low','high']){const base=R.geometry(project,{...options,mode})[0],straight=R.geometry(project,{...options,mode,profile:player})[0],left=R.geometry(project,{...options,mode,profile:player,angle:-15})[0],right=R.geometry(project,{...options,mode,profile:player,angle:15})[0];assert.equal(straight[0].z,options.z+P.frontOffset*.5);assert.equal(straight.at(-1).z-straight[0].z,(base.at(-1).z-base[0].z)*.5);assert.equal(left[0].center,right[0].center);assert.ok(left.at(-1).center<straight.at(-1).center&&right.at(-1).center>straight.at(-1).center);assert.equal(R.draw(ctx,project,{...options,mode,profile:player}).range,P[mode].range*.25);for(const direction of [-1,1]){const rows=R.geometry(project,{...options,z:1000,mode,profile:traffic,direction})[0];assert.equal(rows[0].z,1000+direction*P.frontOffset);assert.equal(Math.abs(rows.at(-1).z-rows[0].z),P[mode].range*.25);}}
 assert.equal(JSON.stringify(P),original);assert.equal(player.steeringGain,4);const baseTurn=R.geometry(project,{...options,profile:{...player,steeringGain:1},angle:15})[0],strongTurn=R.geometry(project,{...options,profile:player,angle:15})[0],center=R.geometry(project,{...options,profile:player,angle:0})[0];assert.ok(Math.abs((strongTurn.at(-1).center-center.at(-1).center)/(baseTurn.at(-1).center-center.at(-1).center)-4)<1e-8);assert.equal(player.low.alpha,P.low.alpha);assert.equal(player.high.farWidth,P.high.farWidth);}
