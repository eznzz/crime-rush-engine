const assert=require('node:assert/strict'),P=require('../../crime-rush-library/vehicles/physics/profiles.js'),S=require('../engine/vehicles/speed-experience.js'),M=require('../engine/vehicles/driving-model.js'),U=require('../../crime-rush-library/vehicles/catalog.js').unified;
const list=P.list();assert.equal(list.length,23);assert.equal(new Set(list.map(p=>p.id)).size,23);assert.equal(P.get('unknown'),null);assert.throws(()=>P.requireProfile('unknown'));
// Compute the common reference trajectory once; compare every profile at every step.
const inputs=Array.from({length:1200},(_,i)=>({gas:i<720,brake:i>=900}));
let baseline=S.reset();const reference=inputs.map(input=>{baseline=S.step(baseline,{...input},1/60,S.defaults,140);return structuredClone(baseline);});
for(const p of list){assert.equal(P.get(p.id),p);assert.deepEqual(p.longitudinal,S.defaults);assert.deepEqual(p.steering,M.defaults);assert.equal(p.maxSpeedKmh,140);assert.equal(P.limit(p.id,15,.8),124);assert.ok(Object.isFrozen(p.longitudinal)&&Object.isFrozen(p.steering));let a=S.reset();for(let i=0;i<inputs.length;i++){a=S.step(a,{...inputs[i]},1/60,p.longitudinal,P.limit(p.id));assert.deepEqual(a,reference[i],p.id+' step '+i);}}
for(const d of [...U.nativeModels,...U.calibrationModels]){assert.equal(d.physicsProfile,d.id);assert.ok(P.get(d.physicsProfile));}
assert.notEqual(P.get('classic').longitudinal,P.get('yaichnitsa').longitudinal);for(const id of ['legacy:pobeditel','legacy:yaichnitsa','legacy:m412-01','legacy:sputnik','legacy:vasilek','m412-01','vasilek']){assert.equal(P.get(id),null,id);assert.throws(()=>P.requireProfile(id));}
console.log('Twenty-three canonical physics passports; baseline trajectory equality, profile identity and condition/fuel limits OK');

assert.deepEqual(list.map(p=>p.id).sort(),[...U.nativeModels,...U.calibrationModels].map(d=>d.id).sort());for(const d of [...U.nativeModels,...U.calibrationModels])assert.ok(P.get(d.physicsDonor),d.id+' donor');

{const strip=({id,title,...p})=>p,donor=P.get('vasilisa');for(const id of ['juls','x-car']){const car=P.get(id);assert.deepEqual(strip(car),strip(donor));assert.notEqual(car,donor);assert.notEqual(car.longitudinal,donor.longitudinal);assert.notEqual(car.steering,donor.steering);}}
