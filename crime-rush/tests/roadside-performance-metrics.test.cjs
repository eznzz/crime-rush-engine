const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const scope={window:{},document:{getElementById:()=>({width:864,height:486})},devicePixelRatio:1,location:{search:''},performance:{now:()=>0},URLSearchParams};
vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../engine/core/performance.js'),'utf8'),scope);
const perf=scope.window.CrimeRushPerformance;
perf.beginCapture(2,{fixedQuality:true});
for(const [town,roadside] of [[3,5],[7,11]]){
 perf.begin();perf.townLots(town);perf.roadsideQueue(roadside);perf.landscape(20);perf.record(30,2,24);
}
const report=perf.captureReport();
assert.equal(report.complete,true);
assert.equal(report.townLotsMean,5);
assert.equal(report.townLotsP95,7);
assert.equal(report.roadsideQueueMean,8);
assert.equal(report.roadsideQueueP95,11);
assert.ok(report.roadsideQueueP95<=report.landscapeP95);
console.log('Roadside profiling fields and frame reset OK');
