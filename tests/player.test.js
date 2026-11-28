// Lightweight behavioral checks using JavaScriptCore, without build dependencies.
class Element {
 constructor(){this.children=[];this.listeners={};this.attrs={};this.style={setProperty(){}};this.classes=new Set();this.classList={add:x=>this.classes.add(x),remove:x=>this.classes.delete(x),toggle:(x,on)=>on?this.classes.add(x):this.classes.delete(x)};this.value=0;this.min=0;this.max=1;this.paused=true;this.currentTime=0;this.duration=30;}
 append(...els){this.children.push(...els)}
 replaceChildren(...els){this.children=els}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,fn){(this.listeners[k]??=[]).push(fn)}
 emit(k){for(const fn of this.listeners[k]||[])fn({target:this})}
 click(){this.emit('click')}
 querySelector(s){return this.children.find(x=>x.className===s.slice(1))}
 pause(){this.paused=true;this.emit('pause')}
 play(){this.paused=false;this.emit('play');return Promise.resolve()}
 load(){this.currentTime=0;this.emit('loadedmetadata')}
}
const elements={};const document={body:new Element(),getElementById:id=>elements[id]??=new Element(),createElement:()=>new Element(),querySelectorAll:selector=>{let found=[];function scan(e){if(e.className===selector.slice(1))found.push(e);e.children.forEach(scan)};Object.values(elements).forEach(scan);return [...new Set(found)]}};
let blobCount=0;const revoked=[];const URL={createObjectURL:()=>`blob:local-${++blobCount}`,revokeObjectURL:value=>revoked.push(value)};
const catalog=JSON.parse(readFile('albums.json'));
const fetch=()=>Promise.resolve({ok:true,json:()=>Promise.resolve(catalog)});
load('app.js');
function assert(condition,message){if(!condition)throw Error(message);print('PASS '+message)}
Promise.resolve().then(()=>Promise.resolve()).then(()=>Promise.resolve()).then(()=>{
 assert(document.querySelectorAll('.album-card').length===6,'six albums rendered');
 assert(elements.artist.textContent==='Mac Miller','initial artist loaded');
 assert(document.querySelectorAll('.track').length===13,'Swimming complete tracklist');
 elements.play.click();assert(!elements.audio.paused&&document.body.classes.has('playing'),'play starts audio and animation');
 elements.play.click();assert(elements.audio.paused&&!document.body.classes.has('playing'),'pause stops audio and animation');
 elements.next.click();assert(elements['current-track'].textContent==='Hurt Feelings','next track');
 elements.previous.click();assert(elements['current-track'].textContent==='Come Back to Earth','previous track');
 elements.previous.click();assert(elements['current-track'].textContent==='So It Goes','previous wraps at beginning');
 for(let i=0;i<6;i++){document.querySelectorAll('.album-card')[i].click();assert(elements.artist.textContent===catalog[i].artist&&document.querySelectorAll('.track').length===catalog[i].tracks.length,'album '+(i+1)+' updates artist and tracks');assert(!elements.audio.paused,'album switch preserves playback');}
 document.querySelectorAll('.track')[3].click();assert(elements['current-track'].textContent===catalog[5].tracks[3].title,'track selection');
 elements.progress.value=12;elements.progress.emit('input');assert(elements.audio.currentTime===12,'seek');
 elements.volume.value=.25;elements.volume.emit('input');assert(elements.audio.volume===.25,'volume');
 elements.mute.click();assert(elements.audio.muted,'mute');elements.mute.click();assert(!elements.audio.muted&&elements.audio.volume===.25,'unmute restores volume');
 elements.audio.emit('ended');assert(elements['current-track'].textContent===catalog[5].tracks[4].title,'automatic next on end');
 elements.audio.pause();document.querySelectorAll('.album-card')[2].click();assert(elements.audio.paused,'paused album switch stays paused');

 assert(elements.play.attrs['aria-label']==='Play'&&elements['play-label'].textContent==='Play','visible play label and accessible name');
 assert(document.querySelectorAll('.track').filter(b=>b.attrs['aria-current']==='true').length===1,'exactly one current track');
 assert(document.querySelectorAll('.album-card').filter(b=>b.attrs['aria-pressed']==='true').length===1,'exactly one selected album');
 elements['local-audio'].files=[{name:'my-recording.wav',type:'audio/wav'}];elements['local-audio'].emit('change');
 assert(elements.audio.src==='blob:local-1'&&elements['playback-mode'].textContent==='Local audio','local file overrides preview');
 assert(elements['playback-detail'].textContent.indexOf('Your supplied audio')===0,'local file described accurately');
 elements.next.click();elements.previous.click();assert(elements.audio.src==='blob:local-1','local file retained when returning to song');
 elements['local-audio'].emit('change');assert(revoked[0]==='blob:local-1','replacement releases previous object URL');
 elements['local-audio'].files=[{name:'notes.txt',type:'text/plain'}];elements['local-audio'].emit('change');assert(elements['playback-error'].textContent==='Please choose an audio file.','non-audio file rejected');
 elements.audio.emit('error');assert(elements['playback-error'].textContent.indexOf('Add a local audio file')>=0,'unavailable audio gives recovery guidance');
 print('All behavioral checks passed.');
}).catch(error=>{print('FAIL '+error.message);quit(1)});
