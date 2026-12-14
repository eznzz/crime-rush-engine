const friendChance=document.getElementById('friendCarChance'),friendStatus=document.getElementById('friendCarStatus');
// Native friend traffic is owned by CrimeRushRoadRuntime. The inactive compatibility pool must never request precomposed bodies.
friendChance.disabled=false;
friendChance.addEventListener('input',()=>document.getElementById('friendCarChanceValue').textContent=friendChance.value+'%');
const passing=DriveTraffic.createPassing(LANE_CENTERS,Math.random,trafficAvailable,()=>[],()=>0);
