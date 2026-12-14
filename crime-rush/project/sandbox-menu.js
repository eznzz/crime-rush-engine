/* Unified Sandbox entrypoints; standalone editors remain accessible by direct URL. */
(function(root){'use strict';
function entries(){return [
{group:'modules',title:'Гараж',href:'garage.html',description:'Игровой гараж · настройки Scene LAB'},
{group:'modules',title:'DRIVE LAB',href:'scene-preview-drive.html',description:'Поездка · физика, Roadside LAB и атмосфера'},
{group:'labs',title:'VEHICLE LAB',href:'../vehicle-lab/',description:'Автомобили · колёса, оптика и подвеска'}
];}
const api=Object.freeze({entries});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushSandboxMenu=api;
})(globalThis);
