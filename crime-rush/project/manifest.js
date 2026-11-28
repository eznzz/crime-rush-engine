// Composition root: remove or disable modules here; no engine modifications needed.
window.CrimeRushProject={schemaVersion:1,id:'reference',title:'CRIME RUSH',modules:[
{id:'garage',kind:'interior',title:'Гараж',entry:'modules/garage/index.html',enabled:true},
{id:'drive',kind:'drive',title:'Поездка',entry:'modules/drive/index.html',enabled:true}
],missions:[
{id:'reference-drive',title:'Свободная поездка',enabled:true,settings:{},stages:[{id:'drive',kind:'drive',module:'drive',objective:{kind:'endless'},onFailure:'failure'},{id:'failure',kind:'screen',title:'Автомобиль повреждён',text:'Поездка завершена.',actions:[{label:'Повторить',next:'drive'},{label:'В меню',next:null}]}]},
{id:'reference-mission',title:'Тестовая миссия',enabled:true,settings:{route:'six-minute',trafficMode:'two',atmosphere:{mode:'scripted',scenario:{schemaVersion:1,kind:'atmosphere-timeline',time:[{at:0,value:14},{at:100,value:17},{at:210,value:19.5},{at:360,value:23}],weather:[{at:0,value:'clear'},{at:100,value:'overcast'},{at:165,value:'rain'},{at:250,value:'afterrain'},{at:320,value:'clear'}]}}},stages:[{id:'select',kind:'interior',module:'garage',selection:'pair',next:'intro'},{id:'intro',kind:'animation',animation:'departure',config:{text:'Шесть минут в пути. Сохраните автомобиль.',confirm:false},next:'drive'},{id:'drive',kind:'drive',module:'drive',objective:{kind:'time',target:360},onSuccess:'success',onFailure:'failure'},{id:'success',kind:'screen',title:'Миссия выполнена',actions:[{label:'Повторить',next:'select'},{label:'В меню',next:null}]},{id:'failure',kind:'screen',title:'Миссия не выполнена',actions:[{label:'Повторить',next:'select'},{label:'В меню',next:null}]}]},
{id:'atmosphere-demo',title:'Тест динамической атмосферы',enabled:true,settings:{atmosphere:{mode:'scripted',scenario:{schemaVersion:1,kind:'atmosphere-timeline',time:[{at:0,value:16},{at:90,value:21}],weather:[{at:0,value:'clear'},{at:20,value:'overcast'},{at:40,value:'rain'},{at:60,value:'storm'},{at:90,value:'afterrain'}]}}},stages:[{id:'drive',kind:'drive',module:'drive',objective:{kind:'time',target:90},onSuccess:'success',onFailure:'failure'},{id:'success',kind:'screen',title:'Атмосферный тест завершён',actions:[{label:'Повторить',next:'drive'},{label:'В меню',next:null}]},{id:'failure',kind:'screen',title:'Поездка завершена',actions:[{label:'Повторить',next:'drive'},{label:'В меню',next:null}]}]}
]};

// Separate experimental composition: original reference mission remains unchanged.
{const source=window.CrimeRushProject.missions.find(m=>m.id==='reference-mission');const beta=JSON.parse(JSON.stringify(source));beta.id='beta-preview';beta.title='STANCE RUSH — Beta Preview';beta.settings={...beta.settings,driveExperience:'beta-preview',route:'beta-six-minute'};beta.stages.find(s=>s.id==='intro').config.text='BETA PREVIEW · Шесть минут в пути. Сохраните автомобиль.';window.CrimeRushProject.missions.push(beta);}

// R11 Vehicle Lab: page, runtime and all nine PNG/WebP bodies deployed.
window.CrimeRushProject.modules.push({id:'vehicle-lab-t1',kind:'tool',title:'VEHICLE LAB',entry:'vehicle-lab/index.html',enabled:true});

// Optional garage integration test; not a mission or character vehicle.
window.CrimeRushProject.modules.push({id:'t1-garage-preview',kind:'tool',title:'T1 / ТЕСТ В ГАРАЖЕ',entry:'modules/garage/index.html',query:'t1Preview=1',enabled:true});

// R11 visual-only road test through the existing Driving Lab.
window.CrimeRushProject.modules.push({id:'t1-drive-preview',kind:'tool',title:'T1 / ТЕСТ НА ДОРОГЕ',entry:'scene-lab/driving/index.html',query:'t1Preview=1',enabled:true});

// Native vehicle integration mission; keep the original and beta missions unchanged.
{const list=window.CrimeRushProject.missions,source=list.find(m=>m.id==='reference-mission'),native=JSON.parse(JSON.stringify(source));native.id='t1-native-mission';native.title='T1 MASTER WHITE / 6 MIN';native.settings={...native.settings,nativeVehicle:'t1-master-white'};native.stages.find(s=>s.id==='intro').config.text='T1 R11 · Шесть минут в пути.';list.splice(list.findIndex(m=>m.id==='beta-preview'),0,native);}

// Independent R4 appearance and integration test; retain the White baseline.
{const list=window.CrimeRushProject.missions,source=list.find(m=>m.id==='t1-native-mission'),native=JSON.parse(JSON.stringify(source));native.id='t1-yaichnitsa-mission';native.title='ЯИЧНИЦА v2.0 / T1 / 6 MIN';native.settings={...native.settings,nativeVehicle:'t1-yaichnitsa'};native.stages.find(s=>s.id==='intro').config.text='Яичница v2.0 · Шесть минут в пути.';list.splice(list.findIndex(m=>m.id==='beta-preview'),0,native);}
