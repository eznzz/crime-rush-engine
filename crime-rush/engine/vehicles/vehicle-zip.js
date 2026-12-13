/* Minimal UTF-8 ZIP32 store (no dependencies). */
(function(root){const enc=new TextEncoder();const tab=Uint32Array.from({length:256},(_,i)=>{for(let n=0;n<8;n++)i=i&1?0xedb88320^(i>>>1):i>>>1;return i>>>0});function crc(a){let c=0xffffffff;for(const b of a)c=tab[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
function pack(files){let parts=[],central=[],offset=0,centralSize=0;function header(n){let a=new Uint8Array(n),v=new DataView(a.buffer);return {a,u16:(i,x)=>v.setUint16(i,x,true),u32:(i,x)=>v.setUint32(i,x,true)};}for(const [name,data] of Object.entries(files)){let n=enc.encode(name),c=crc(data),h=header(30+n.length);h.u32(0,0x04034b50);h.u16(4,20);h.u16(6,0x800);h.u16(12,33);h.u32(14,c);h.u32(18,data.length);h.u32(22,data.length);h.u16(26,n.length);h.a.set(n,30);parts.push(h.a,data);let z=header(46+n.length);z.u32(0,0x02014b50);z.u16(4,20);z.u16(6,20);z.u16(8,0x800);z.u16(14,33);z.u32(16,c);z.u32(20,data.length);z.u32(24,data.length);z.u16(28,n.length);z.u32(42,offset);z.a.set(n,46);central.push(z.a);centralSize+=z.a.length;offset+=h.a.length+data.length;}let e=header(22);e.u32(0,0x06054b50);e.u16(8,central.length);e.u16(10,central.length);e.u32(12,centralSize);e.u32(16,offset);let out=new Uint8Array(offset+centralSize+22),pos=0;for(const a of [...parts,...central,e.a]){out.set(a,pos);pos+=a.length;}return out;}

// ZIP32 reader: stored or deflate, bounded expansion, CRC, no encrypted or unsafe paths.
async function unpack(input){
 const a=input instanceof Uint8Array?input:new Uint8Array(input),v=new DataView(a.buffer,a.byteOffset,a.byteLength),limit=32*1024*1024,cap=4*1024*1024;
 const fail=m=>{throw Error('ZIP: '+m);},u16=i=>v.getUint16(i,true),u32=i=>v.getUint32(i,true);
 if(a.length<22||a.length>limit)fail('размер архива вне допустимого диапазона');
 let e=-1;for(let i=a.length-22;i>=Math.max(0,a.length-65557);i--)if(u32(i)===0x06054b50&&i+22+u16(i+20)===a.length){e=i;break;}
 if(e<0||u16(e+4)||u16(e+6)||u16(e+8)!==u16(e+10))fail('неподдерживаемый формат');
 const count=u16(e+10),size=u32(e+12),offset=u32(e+16);if(!count||count>128||offset+size!==e)fail('каталог повреждён или слишком велик');
 const result=new Map(),seen=new Set(),decode=new TextDecoder('utf-8',{fatal:true});let cursor=offset,total=0;
 for(let j=0;j<count;j++){
  if(cursor+46>e||u32(cursor)!==0x02014b50)fail('запись каталога');
  const flags=u16(cursor+8),method=u16(cursor+10),checksum=u32(cursor+16),packed=u32(cursor+20),unpacked=u32(cursor+24),nl=u16(cursor+28),xl=u16(cursor+30),cl=u16(cursor+32),local=u32(cursor+42),next=cursor+46+nl+xl+cl;
  if(next>e||!nl||flags&1||![0,8].includes(method)||unpacked>cap||packed>cap||total+unpacked>limit||local+30>offset)fail('неподдерживаемая или слишком большая запись');
  const name=decode.decode(a.subarray(cursor+46,cursor+46+nl)),directory=name.endsWith('/'),parts=name.replace(/\/$/,'').split('/');
  if(name.includes('\\')||name.includes('\0')||name.startsWith('/')||parts.some(p=>!p||p==='.'||p==='..'||p.includes(':'))||seen.has(name))fail('небезопасное или повторное имя: '+name);
  seen.add(name);cursor=next;total+=unpacked;
  if(u32(local)!==0x04034b50||u16(local+8)!==method||u16(local+6)!==flags)fail('локальный заголовок');
  const ln=u16(local+26),lx=u16(local+28),start=local+30+ln+lx;if(start+packed>offset||decode.decode(a.subarray(local+30,local+30+ln))!==name)fail('границы записи');
  if(directory){if(unpacked!==0)fail('неверная папка');continue;}
  const bytes=a.subarray(start,start+packed);let data;
  if(method===0){if(packed!==unpacked)fail('размер STORE');data=bytes.slice();}
  else{if(typeof DecompressionStream==='undefined')fail('браузер не поддерживает DEFLATE; используйте ZIP STORE');let stream;try{stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));}catch{fail('браузер не поддерживает DEFLATE; используйте ZIP STORE');}
   const reader=stream.getReader(),chunks=[];let length=0;try{for(;;){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>unpacked||length>cap)fail('превышен размер распаковки');chunks.push(value);}}finally{await reader.cancel().catch(()=>{});}
   data=new Uint8Array(length);let pos=0;for(const chunk of chunks){data.set(chunk,pos);pos+=chunk.length;}}
  if(data.length!==unpacked||crc(data)!==checksum)fail('контрольная сумма: '+name);result.set(name,data);
 }
 if(cursor!==e)fail('размер каталога');return result;
}
const api={pack,unpack,crc};if(typeof module==='object'&&module.exports)module.exports=api;else {root.CrimeRushVehicleZip=api;root.T1Zip=api;}})(globalThis);
