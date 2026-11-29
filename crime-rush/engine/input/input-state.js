/* Independent keyboard and pointer state, with no DOM dependencies. */
(function(root){'use strict';
const normalize=k=>k==='A'?'a':k==='D'?'d':k;
function create(){
 const keyboard=new Set(),pointers=new Map();
 function key(k,down){k=normalize(k);if(typeof k!=='string'||!k)return;if(down)keyboard.add(k);else keyboard.delete(k);}
 function pointer(id,k){if(typeof k!=='string'||!k)throw Error('Invalid pointer action');pointers.set(id,normalize(k));}
 function release(id){pointers.delete(id);}
 function touched(k){return [...pointers.values()].includes(normalize(k));}
 function pressed(k){return keyboard.has(normalize(k))||touched(k);}
 function clearPointers(){pointers.clear();}
 function clear(){keyboard.clear();clearPointers();}
 function sample(){return Object.freeze({gas:pressed('ArrowUp'),brake:pressed('ArrowDown'),steer:Number(pressed('ArrowRight')||pressed('d'))-Number(pressed('ArrowLeft')||pressed('a'))});}
 return Object.freeze({key,pointer,release,touched,pressed,clearPointers,clear,sample});
}
const api=Object.freeze({create});if(typeof module==='object'&&module.exports)module.exports=api;else root.CrimeRushInputState=api;
})(globalThis);
