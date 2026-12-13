const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const library=path.resolve(__dirname,'../../crime-rush-library');
const registry=require(path.join(library,'vehicles/catalog.js')).unified;
function readActivePassport(id){
 const model=registry.resolveCalibration(id);
 assert.ok(model,'Unknown native model: '+id);
 const file=path.resolve(library,model.passport);
 assert.ok(file.startsWith(library+path.sep),'Passport outside LIBRARY');
 const passport=JSON.parse(fs.readFileSync(file,'utf8'));
 assert.equal(passport.id,model.id);
 return passport;
}
module.exports={readActivePassport};
