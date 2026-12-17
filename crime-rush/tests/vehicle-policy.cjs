'use strict';
// Independent acceptance policy: not derived from runtime capabilities.
const personal=Object.freeze(['classic','yaichnitsa','surfer','pobeditel','vasilisa','sputnik','kosmich','niva','kremovaya','kosmich-u','zazik','solyanka','juls','x-car']);
const traffic=Object.freeze(['police1','bus-pazik','kalinka','priora-blue','kalinka-1','kalinka-2','kalinka-3','prio','bychok']);
module.exports={personal,traffic,scene:[...personal.slice(0,7),traffic[0],...personal.slice(7),...traffic.slice(1)]};
