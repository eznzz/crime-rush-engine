/* Navigation only. Module and mission composition IDs remain unchanged. */
(function(root){'use strict';
const tools=Object.freeze([
{group:'labs',title:'SCENE LAB',href:'../scene-lab/',description:'Композиция сцен и персонажей'},
{group:'labs',title:'ROAD / ATMOSPHERE LAB',href:'../scene-lab/road/',description:'Дорога, окружение и погода'},
{group:'labs',title:'DRIVING LAB',href:'../scene-lab/driving/',description:'Поездка, управление и физика'},
{group:'configuration',title:'Калибровка колёс',href:'wheel-calibration.html',description:'Положение колёс, арки и посадка без поездки'}
]);
function entries(project){return [...project.modules.filter(m=>m.enabled&&['interior','drive'].includes(m.kind)).map(m=>({group:'modules',title:m.title,href:'../'+m.entry+(m.query?'?'+m.query:''),description:m.kind==='interior'?'Тест интерьерного модуля':'Тест дорожного модуля'})),...tools];}
const api=Object.freeze({entries});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushSandboxMenu=api;
})(globalThis);
