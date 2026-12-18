// Active project composition: Vehicle Standard only.
window.CrimeRushProject={schemaVersion:1,id:'reference',title:'CRIME RUSH',modules:[
{id:'garage',kind:'interior',title:'Гараж',entry:'modules/garage/index.html',enabled:true},
{id:'drive',kind:'drive',title:'Поездка',entry:'modules/drive/index.html',enabled:true},
{id:'vehicle-lab-t1',kind:'tool',title:'VEHICLE LAB',entry:'vehicle-lab/index.html',enabled:true}
],missions:[
{id:'t1-native-mission',title:'T1 / 6 MIN',enabled:true,settings:{nativeVehicle:'classic',route:'six-minute',trafficMode:'two',atmosphere:{mode:'scripted',scenario:{schemaVersion:1,kind:'atmosphere-timeline',time:[{at:0,value:14},{at:100,value:17},{at:210,value:19.5},{at:360,value:23}],weather:[{at:0,value:'clear'},{at:100,value:'overcast'},{at:165,value:'rain'},{at:250,value:'afterrain'},{at:360,value:'clear'}]}}},stages:[{id:'select',kind:'interior',module:'garage',selection:'pair',next:'intro'},{id:'intro',kind:'animation',animation:'departure',config:{text:'T1 · Шесть минут в пути.',confirm:false},next:'drive'},{id:'drive',kind:'drive',module:'drive',objective:{kind:'time',target:360},onSuccess:'success',onFailure:'failure'},{id:'success',kind:'screen',title:'Миссия выполнена',actions:[{label:'Повторить',next:'select'},{label:'В меню',next:null}]},{id:'failure',kind:'screen',title:'Миссия не выполнена',actions:[{label:'Повторить',next:'select'},{label:'В меню',next:null}]}]}
]};
