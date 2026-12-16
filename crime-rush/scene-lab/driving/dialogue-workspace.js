// Direct bridge into the current native test drive; no additional iframe.
(()=>{'use strict';if(!document.documentElement.classList.contains('test-drive-shell'))return;
const button=document.getElementById('toggleDialogueLab'),frame=document.getElementById('driveFrame');button.onclick=async()=>{try{for(const id of ['toggleDrivingLab','toggleRoadsideLab','toggleAtmosphereLab']){const other=document.getElementById(id);if(other?.getAttribute('aria-expanded')==='true')other.click();}frame.contentWindow.focus();if(!await frame.contentWindow.CrimeRushDialogueLab?.open())throw Error('Dialogue LAB недоступен: дождитесь загрузки или завершите текущий диалог.');}catch(e){document.getElementById('status').textContent=e.message;}};
})();
