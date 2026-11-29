/* Vehicle lighting state and legacy-compatible red-lens mask; no world or canvas dependency in state. */
(function(root){'use strict';
const modes=Object.freeze(['off','position','low','auto']),signals=Object.freeze(['off','left','right','hazard']),schemaVersion=1;
function create(profile){
 const p=profile.lighting;if(!p||p.schemaVersion!==schemaVersion||!Number.isFinite(p.blinkPeriodSeconds)||p.blinkPeriodSeconds<=0||!Number.isFinite(p.blinkDuty)||p.blinkDuty<=0||p.blinkDuty>=1||!Number.isFinite(p.positionAlpha)||p.positionAlpha<0||p.positionAlpha>1)throw Error('Invalid lighting profile');
 let state={enabled:true,mode:'off',signal:'off'},phase=0,disposed=false;
 function live(){if(disposed)throw Error('Lighting disposed');}
 function configure(patch){live();if(!patch||typeof patch!=='object'||Array.isArray(patch)||Object.keys(patch).some(k=>!['enabled','mode','signal'].includes(k)))throw Error('Invalid lighting command');const next={...state,...patch};if(typeof next.enabled!=='boolean'||!modes.includes(next.mode)||!signals.includes(next.signal))throw Error('Invalid lighting command');if(next.signal!==state.signal||next.enabled!==state.enabled)phase=0;state=next;return snapshot();}
 function advance(dt){live();if(!Number.isFinite(dt)||dt<0||dt>.25)throw Error('Invalid lighting step');if(state.enabled&&state.signal!=='off')phase=(phase+dt)%p.blinkPeriodSeconds;else phase=0;}
 function snapshot({brake=false,atmosphere=null}={}){live();if(typeof brake!=='boolean')throw Error('Invalid brake input');const position=state.enabled&&(state.mode==='position'||state.mode==='low'||state.mode==='auto'&&atmosphere?.headlights===true),low=state.enabled&&(state.mode==='low'||state.mode==='auto'&&atmosphere?.headlights===true),stop=state.enabled&&brake,flash=state.enabled&&state.signal!=='off'&&phase<p.blinkPeriodSeconds*p.blinkDuty;return {schemaVersion,...state,phaseSeconds:phase,output:{position,low,brake:stop,left:flash&&(state.signal==='left'||state.signal==='hazard'),right:flash&&(state.signal==='right'||state.signal==='hazard'),rearAlpha:stop?1:position?p.positionAlpha:0}};}
 function dispose(){disposed=true;phase=0;}
 return Object.freeze({configure,advance,snapshot,dispose});
}
function redLensPixels(source,width,height,boxes){if(source.length!==width*height*4)throw Error('Invalid lens image');const d=new Uint8ClampedArray(source.length);for(const [x,y,w,h] of boxes)for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const k=(j*width+i)*4,[r,b,c,alpha]=source.subarray(k,k+4);if(alpha>=128&&r>110&&r>b*1.85&&r>c*1.6){d[k]=255;d[k+1]=45;d[k+2]=30;d[k+3]=Math.round(alpha*.65);}}return d;}
function createBrakeMask(im,boxes,makeCanvas){const out=makeCanvas(),g=out.getContext('2d'),src=makeCanvas(),sc=src.getContext('2d');sc.drawImage(im,0,0);const a=sc.getImageData(0,0,out.width,out.height),d=g.createImageData(out.width,out.height);d.data.set(redLensPixels(a.data,out.width,out.height,boxes));g.putImageData(d,0,0);return out;}
const api=Object.freeze({create,modes,signals,schemaVersion,redLensPixels,createBrakeMask});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushVehicleLighting=api;
})(globalThis);
