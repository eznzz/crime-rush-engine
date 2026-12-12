'use strict';
// Independent acceptance policy: not derived from runtime capabilities.
const personal=Object.freeze(['t1-master-white','t1-yaichnitsa','t1-surfer','t2-pobeditel','t3-vasilek','t4-sputnik','t5-kosmich','t1-niva','t3-shestroyka','t5-muniversal','t6-zazik','t3-solyanka']);
const traffic=Object.freeze(['trfc-police1','trfc-bus-pazik','trfc-kalinka','trfc-priora-blue','trfc-kalinka-1','trfc-kalinka-2','trfc-kalinka-3','trfc-prio','trfc-bychok']);
module.exports={personal,traffic,scene:[...personal.slice(0,7),traffic[0],...personal.slice(7),...traffic.slice(1)]};
