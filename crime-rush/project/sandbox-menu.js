/* Active sandbox: Vehicle Lab compositions; legacy modules remain regression entrypoints. */
(function(root){'use strict';
const tools=Object.freeze([
{group:'labs',title:'SCENE LAB',href:'../scene-lab/',description:'Композиция сцен и персонажей'},
{group:'labs',title:'ROAD / ATMOSPHERE LAB',href:'../scene-lab/road/',description:'Дорога, окружение и погода'},
{group:'labs',title:'DRIVING LAB',href:'../scene-lab/driving/',description:'Поездка, управление и физика'},
{group:'configuration',title:'Калибровка колёс',href:'wheel-calibration.html',description:'Положение колёс, арки и посадка без поездки'}
]);
function entries(project){return [{group:'modules',title:'Гараж',href:'garage.html',description:'Гараж Vehicle Lab'},{group:'modules',title:'Поездка',href:'scene-preview-drive.html',description:'Поездка Vehicle Lab'},...tools];}
const api=Object.freeze({entries});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushSandboxMenu=api;
})(globalThis);
