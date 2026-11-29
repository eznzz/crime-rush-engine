/* Active sandbox: Vehicle Lab compositions; legacy modules remain regression entrypoints. */
(function(root){'use strict';
const tools=Object.freeze([
{group:'labs',title:'SCENE LAB',href:'../scene-lab/',description:'Композиция сцен и персонажей'},
{group:'labs',title:'VEHICLE LAB',href:'../vehicle-lab/',description:'Модели T1, оптика, колёса и подвеска'},
{group:'labs',title:'DRIVING LAB 2.0',href:'../scene-lab/driving/',description:'Дорога, атмосфера, управление и физика'},
{group:'configuration',title:'Калибровка колёс',href:'wheel-calibration.html',description:'Положение колёс, арки и посадка без поездки'}
]);
function entries(project){return [{group:'modules',title:'Гараж',href:'garage.html',description:'Игровой гараж T1 · без JSON'},{group:'modules',title:'Поездка',href:'scene-preview-drive.html',description:'Игровая поездка T1 · без JSON'},...tools];}
const api=Object.freeze({entries});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushSandboxMenu=api;
})(globalThis);
