import { isFeatureEnabled } from "./core/features.js";
import { listAssets, readAsset } from "./core/creative-assets.js";
const $=s=>document.querySelector(s);
if(!isFeatureEnabled("video.editor")){document.body.innerHTML="<main style=\"font:16px system-ui;max-width:620px;margin:12vh auto;padding:24px;color:#edf5f5;background:#101c27;border-radius:18px\"><h1>Video Studio dinonaktifkan</h1><p>Aktifkan kembali fitur ini melalui Pusat Kendali Fitur di Kelasku.</p><a href=\"./\" style=\"color:#9be7c4\">Kembali ke Kelasku</a></main>";throw new Error("Video Studio dinonaktifkan dari Pusat Kendali Fitur.");}
const video=$("#sourceVideo"),canvas=$("#preview"),ctx=canvas.getContext("2d");
const audioMixerEnabled=isFeatureEnabled("audio.mixer");["#bgmFile","#voiceFile","#bgmAsset","#voiceAsset","#bgmVolume","#voiceVolume"].forEach(selector=>{$(selector).disabled=!audioMixerEnabled});if(!audioMixerEnabled)$("#musicStatus").textContent="Audio Mixer dinonaktifkan di Pusat Kendali Fitur.";
const state={url:null,file:null,overlays:[],cues:[],transcriber:null,audioContext:null,mediaSource:null,audioDestination:null,bgmUrl:null,bgmSource:null,bgmGain:null,bgmName:null,voiceUrl:null,voiceSource:null,voiceGain:null,voiceName:null,rendering:false};
const fmt=n=>{n=Math.max(0,Number(n)||0);return String(Math.floor(n/60)).padStart(2,"0")+":"+String(Math.floor(n%60)).padStart(2,"0")};
function setStatus(text){$("#transcribeStatus").textContent=text}
function resizeCanvas(){const [w,h]=$("#aspect").value.split(":").map(Number);const width=1080,height=Math.round(width*h/w);canvas.width=width;canvas.height=height;drawFrame()}
function wrapLines(text,max,measure){const words=String(text||"").split(/\s+/);const lines=[];let line="";for(const word of words){const next=line?line+" "+word:word;if(measure(next)>max&&line){lines.push(line);line=word}else line=next}if(line)lines.push(line);return lines}
function roundedRect(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function drawOverlay(item,t){const c=ctx;const elapsed=t-item.start;const p=Math.min(1,Math.max(0,elapsed/.24));const fade=Math.min(1,Math.max(0,(item.duration-elapsed)/.2));const alpha=Math.min(p,fade);if(alpha<=0)return;
const w=canvas.width,h=canvas.height,scale=w/1080;c.save();c.globalAlpha=alpha;let y=h*.22;
const palettes={mint:["#a8efd0","#092219"],yellow:["#ffe36e","#191508"],glass:["rgba(10,20,30,.82)","#f5fbff"],clean:["#f7f7f2","#101820"],neon:["#d9ff4f","#11190a"]};const [bg,fg]=palettes[item.style]||palettes.mint;
c.textAlign="center";c.textBaseline="middle";
if(item.type==="popup"){const bw=w*.82,bh=h*.105;c.fillStyle=bg;roundedRect(c,(w-bw)/2,y,bw,bh,24);c.fillStyle=fg;c.font="700 34px system-ui";c.fillText("✦  INFO",w/2,y+bh*.29);c.font="600 31px system-ui";wrapLines(item.text,bw-50,s=>c.measureText(s).width).slice(0,2).forEach((line,i)=>c.fillText(line,w/2,y+bh*.64+i*36))}
else if(item.type==="lower"){const bw=w*.84,bh=112;c.fillStyle=bg;roundedRect(c,w*.08,h*.76,bw,bh,15);c.fillStyle=fg;c.textAlign="left";c.font="800 36px system-ui";c.fillText(item.text.slice(0,40),w*.13,h*.76+bh*.56)}
else if(item.type==="quote"){const bw=w*.84,bh=h*.17;c.fillStyle=bg;roundedRect(c,w*.08,h*.37,bw,bh,20);c.fillStyle=fg;c.font="italic 600 42px Georgia";wrapLines("“"+item.text+"”",bw-55,s=>c.measureText(s).width).slice(0,3).forEach((line,i)=>c.fillText(line,w/2,h*.37+bh*.36+i*52))}
else{y=item.type==="title"?h*.2:item.type==="keyword"?h*.48:h*.7;c.font=(item.type==="title"?"900 76px":"900 84px")+" system-ui";const lines=wrapLines(item.text,w*.86,s=>c.measureText(s).width).slice(0,3);lines.forEach((line,i)=>{if(item.type==="keyword"){c.lineWidth=12;c.strokeStyle="#101820";c.strokeText(line,w/2,y+i*88)}c.fillStyle=item.type==="keyword"?bg:fg;c.fillText(line,w/2,y+i*88)})}
c.restore()}
function drawCaption(t){const cue=state.cues.find(x=>t>=x.start&&t<=x.end);if(!cue)return;const c=ctx,w=canvas.width,h=canvas.height;const size=Number($("#captionSize").value)*w/1080;const style=$("#captionStyle").value;const pos=$("#captionPosition").value;const y=pos==="top"?h*.18:pos==="middle"?h*.52:h*.79;c.save();c.textAlign="center";c.textBaseline="middle";c.font="900 "+size+"px system-ui";const lines=wrapLines(cue.text,w*.84,s=>c.measureText(s).width).slice(0,3);const lineH=size*1.18;const maxW=Math.max(...lines.map(line=>c.measureText(line).width));if(style==="box"){c.fillStyle="rgba(0,0,0,.76)";roundedRect(c,(w-maxW-42)/2,y-lines.length*lineH/2-12,maxW+42,lines.length*lineH+24,13)}lines.forEach((line,i)=>{const yy=y+(i-(lines.length-1)/2)*lineH;if(style==="bold"){c.lineWidth=9;c.strokeStyle="#101010";c.strokeText(line,w/2,yy);c.fillStyle="#fff"}else if(style==="karaoke"){c.lineWidth=8;c.strokeStyle="#101010";c.strokeText(line,w/2,yy);c.fillStyle="#ffe36e"}else if(style==="neon"){c.shadowColor="#9be7c4";c.shadowBlur=24;c.fillStyle="#dffff0"}else if(style==="box")c.fillStyle="#fff";else{c.lineWidth=7;c.strokeStyle="#111";c.strokeText(line,w/2,yy);c.fillStyle="#fff"}c.fillText(line,w/2,yy)});c.restore()}
function drawFrame(){const w=canvas.width,h=canvas.height;if(video.readyState>=2){const vw=video.videoWidth,vh=video.videoHeight;if(vw&&vh){const ratio=Math.max(w/vw,h/vh),dw=vw*ratio,dh=vh*ratio;ctx.drawImage(video,(w-dw)/2,(h-dh)/2,dw,dh)}}else{ctx.fillStyle="#080e14";ctx.fillRect(0,0,w,h)}
const t=video.currentTime||0;state.overlays.forEach(item=>{if(t>=item.start&&t<=item.start+item.duration)drawOverlay(item,t)});drawCaption(t);$("#timeReadout").textContent=fmt(t)+" / "+fmt(video.duration||0);if(video.duration)$("#scrubber").value=String(t/video.duration*100)}
function tick(){drawFrame();requestAnimationFrame(tick)}requestAnimationFrame(tick);
function updateLists(){const list=$("#overlayList");list.innerHTML=state.overlays.length?state.overlays.map((o,i)=>'<div class="layer-item"><small>'+fmt(o.start)+' · '+o.type+'</small><strong>'+escapeHtml(o.text)+'</strong><button data-remove-overlay="'+i+'">Hapus</button></div>').join(""):'<p class="muted">Belum ada overlay.</p>';
const subs=$("#subtitleList");subs.innerHTML=state.cues.length?state.cues.slice(0,100).map((c,i)=>'<div class="cue-item"><small>'+fmt(c.start)+'</small><strong>'+escapeHtml(c.text)+'</strong><button data-remove-cue="'+i+'">×</button></div>').join(""):'<p class="muted">Belum ada subtitle.</p>'}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function parseTime(s){const p=s.trim().replace(",",".").split(":");return p.length===3?Number(p[0])*3600+Number(p[1])*60+Number(p[2]):Number(p[0])*60+Number(p[1]||0)}
function parseSubtitles(text){const raw=text.replace(/^WEBVTT[^\n]*\n/,"").replace(/\r/g,"").split(/\n\s*\n/);const cues=[];for(const block of raw){const lines=block.split("\n").map(x=>x.trim()).filter(Boolean);const ti=lines.findIndex(x=>x.includes("-->"));if(ti<0)continue;const [a,b]=lines[ti].split("-->").map(x=>x.trim().split(/\s+/)[0]);const body=lines.slice(ti+1).join(" ").replace(/<[^>]+>/g,"").trim();if(body)cues.push({start:parseTime(a),end:parseTime(b),text:body})}return cues}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)}
$("#videoFile").addEventListener("change",e=>{const file=e.target.files?.[0];if(!file)return;if(state.url)URL.revokeObjectURL(state.url);state.file=file;state.url=URL.createObjectURL(file);video.src=state.url;video.load();if(!state.restorePending){state.cues=[];state.overlays=[];}state.restorePending=false;updateLists();$("#emptyStage").hidden=true;$("#playButton").disabled=false;$("#scrubber").disabled=false;$("#transcribeButton").disabled=!isFeatureEnabled("video.autoTranscription");$("#exportButton").disabled=!isFeatureEnabled("video.exportWebM");$("#projectExport").disabled=false;$("#exportStatus").textContent=file.name;});
video.addEventListener("loadedmetadata",()=>{resizeCanvas();$("#scrubber").value="0";$("#timeReadout").textContent=fmt(0)+" / "+fmt(video.duration);});
$("#aspect").addEventListener("change",resizeCanvas);
function setTrackFile(inputId,playerId,urlKey,kind){$(inputId).addEventListener("change",e=>{if(!isFeatureEnabled("audio.mixer")){e.target.value="";$("#musicStatus").textContent="Aktifkan Audio Mixer di Pusat Kendali Fitur.";return}const file=e.target.files?.[0];if(!file)return;if(!file.type.startsWith("audio/")){$("#musicStatus").textContent="Berkas harus berupa audio.";return}if(state[urlKey])URL.revokeObjectURL(state[urlKey]);state[urlKey]=URL.createObjectURL(file);const player=$(playerId);player.src=state[urlKey];if(kind==="bgm")state.bgmName=file.name;else state.voiceName=file.name;$(kind==="bgm"?"#bgmAsset":"#voiceAsset").value="";player.loop=kind==="bgm";player.onloadedmetadata=()=>{if(!video.paused)syncAudioTracks(true)};player.load();player.volume=kind==="bgm"?(state.bgmGain?1:Number($("#bgmVolume").value)):(state.voiceGain?1:Number($("#voiceVolume").value));$("#musicStatus").textContent=(kind==="bgm"?"Musik: ":"Narasi: ")+file.name+" · "+(file.size/1048576).toFixed(1)+" MB";});}
setTrackFile("#bgmFile","#bgmPlayer","bgmUrl","bgm");setTrackFile("#voiceFile","#voicePlayer","voiceUrl","voice");
async function loadProjectAudioAssets(){const bgmSelect=$("#bgmAsset"),voiceSelect=$("#voiceAsset");const projectId=localStorage.getItem("kelasku-creative-current-project-id");if(!projectId){$("#assetAudioStatus").textContent="Buka Creative Studio dan pilih proyek terlebih dahulu.";return}try{const audioAssets=(await listAssets(projectId)).filter(asset=>asset.type.startsWith("audio/"));for(const select of [bgmSelect,voiceSelect]){select.innerHTML='<option value="">Pilih aset audio proyek aktif</option>';for(const asset of audioAssets){const option=document.createElement("option");option.value=asset.id;option.textContent=asset.name+" · "+(asset.size/1048576).toFixed(1)+" MB";select.append(option)}}$("#assetAudioStatus").textContent=audioAssets.length+" aset audio ditemukan dari proyek aktif.";}catch(error){$("#assetAudioStatus").textContent="Gagal membaca Asset Library: "+error.message}}
async function loadAudioAsset(assetId,playerId,urlKey,kind){if(!assetId)return;try{const asset=await readAsset(assetId);if(!asset.type.startsWith("audio/"))throw new Error("Aset bukan berkas audio.");if(state[urlKey])URL.revokeObjectURL(state[urlKey]);state[urlKey]=URL.createObjectURL(asset.blob);const player=$(playerId);player.src=state[urlKey];if(kind==="bgm")state.bgmName=asset.name;else state.voiceName=asset.name;player.loop=kind==="bgm";player.load();player.volume=kind==="bgm"?(state.bgmGain?1:Number($("#bgmVolume").value)):(state.voiceGain?1:Number($("#voiceVolume").value));$(kind==="bgm"?"#bgmFile":"#voiceFile").value="";$("#musicStatus").textContent=(kind==="bgm"?"Musik: ":"Narasi: ")+asset.name+" · diambil dari Asset Library.";}catch(error){$("#assetAudioStatus").textContent="Gagal memuat aset audio: "+error.message}}
$("#bgmAsset").addEventListener("change",e=>loadAudioAsset(e.target.value,"#bgmPlayer","bgmUrl","bgm"));
$("#voiceAsset").addEventListener("change",e=>loadAudioAsset(e.target.value,"#voicePlayer","voiceUrl","voice"));
loadProjectAudioAssets();
$("#bgmVolume").addEventListener("input",e=>{const value=Number(e.target.value);if(state.bgmGain)state.bgmGain.gain.value=value;else $("#bgmPlayer").volume=value});
$("#voiceVolume").addEventListener("input",e=>{const value=Number(e.target.value);if(state.voiceGain)state.voiceGain.gain.value=value;else $("#voicePlayer").volume=value});
function syncAudioTracks(shouldPlay){const time=video.currentTime||0;const bgm=$("#bgmPlayer"),voice=$("#voicePlayer");if(bgm.src&&Number.isFinite(bgm.duration)&&bgm.duration>0){bgm.currentTime=time%bgm.duration;if(shouldPlay)bgm.play().catch(()=>{})}if(voice.src&&Number.isFinite(voice.duration)&&voice.duration>0){voice.currentTime=Math.min(time,voice.duration);if(shouldPlay&&time<voice.duration)voice.play().catch(()=>{})}}
$("#playButton").addEventListener("click",async()=>{if(video.paused){await video.play();$("#playButton").textContent="Ⅱ Jeda"}else{video.pause();$("#playButton").textContent="▶ Putar"}});
video.addEventListener("pause",()=>{$("#playButton").textContent="▶ Putar";$("#bgmPlayer").pause();$("#voicePlayer").pause()});video.addEventListener("play",async()=>{$("#playButton").textContent="Ⅱ Jeda";try{await getAudioGraph();await state.audioContext.resume();syncAudioTracks(true)}catch(error){$("#musicStatus").textContent="Audio tidak dapat diputar: "+error.message}});video.addEventListener("seeking",()=>syncAudioTracks(false));video.addEventListener("seeked",()=>{if(!video.paused)syncAudioTracks(true)});
$("#scrubber").addEventListener("input",e=>{if(video.duration)video.currentTime=Number(e.target.value)/100*video.duration});
$("#addOverlay").addEventListener("click",()=>{if(!state.file){setStatus("Pilih video terlebih dahulu.");return}const text=$("#overlayText").value.trim();if(!text)return;state.overlays.push({id:crypto.randomUUID(),type:$("#overlayType").value,text,start:Math.max(0,Number($("#overlayStart").value)||0),duration:Math.max(.2,Number($("#overlayDuration").value)||3),style:$("#overlayStyle").value});updateLists();drawFrame()});
$("#overlayList").addEventListener("click",e=>{const b=e.target.closest("[data-remove-overlay]");if(!b)return;state.overlays.splice(Number(b.dataset.removeOverlay),1);updateLists()});
$("#subtitleList").addEventListener("click",e=>{const b=e.target.closest("[data-remove-cue]");if(!b)return;state.cues.splice(Number(b.dataset.removeCue),1);updateLists()});
$("#subtitleFile").addEventListener("change",async e=>{const file=e.target.files?.[0];if(!file)return;state.cues=parseSubtitles(await file.text());updateLists();drawFrame();setStatus(state.cues.length+" baris subtitle diimpor.")});
$("#captionStyle").addEventListener("change",drawFrame);$("#captionSize").addEventListener("input",drawFrame);$("#captionPosition").addEventListener("change",drawFrame);
async function getAudioGraph(){if(state.audioContext)return state;const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)throw new Error("AudioContext tidak didukung browser ini.");state.audioContext=new AudioCtx();state.mediaSource=state.audioContext.createMediaElementSource(video);state.audioDestination=state.audioContext.createMediaStreamDestination();state.mediaSource.connect(state.audioContext.destination);state.mediaSource.connect(state.audioDestination);state.bgmSource=state.audioContext.createMediaElementSource($("#bgmPlayer"));state.bgmGain=state.audioContext.createGain();state.bgmGain.gain.value=Number($("#bgmVolume").value);state.bgmSource.connect(state.bgmGain);state.bgmGain.connect(state.audioContext.destination);state.bgmGain.connect(state.audioDestination);state.voiceSource=state.audioContext.createMediaElementSource($("#voicePlayer"));state.voiceGain=state.audioContext.createGain();state.voiceGain.gain.value=Number($("#voiceVolume").value);state.voiceSource.connect(state.voiceGain);state.voiceGain.connect(state.audioContext.destination);state.voiceGain.connect(state.audioDestination);$("#bgmPlayer").volume=1;$("#voicePlayer").volume=1;return state}
async function captureAudio(){
 await getAudioGraph();await state.audioContext.resume();
 if(!window.MediaRecorder)throw new Error("MediaRecorder tidak didukung browser ini.");
 const mime=["audio/webm;codecs=opus","audio/webm"].find(x=>MediaRecorder.isTypeSupported(x));
 if(!mime)throw new Error("Format rekam audio tidak tersedia.");
 const previousBgm=state.bgmGain?.gain.value??0,previousVoice=state.voiceGain?.gain.value??0;
 if(state.bgmGain)state.bgmGain.gain.value=0;if(state.voiceGain)state.voiceGain.gain.value=0;
 let recorder;
 try{
  recorder=new MediaRecorder(state.audioDestination.stream,{mimeType:mime});
  const chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  const stopped=new Promise(resolve=>recorder.onstop=()=>resolve(new Blob(chunks,{type:mime})));
  video.currentTime=0;recorder.start(1000);await video.play();
  await new Promise(resolve=>{video.onended=resolve;video.onerror=resolve});
  if(recorder.state!=="inactive")recorder.stop();
  return await stopped;
 }finally{
  if(recorder&&recorder.state!=="inactive")recorder.stop();
  video.pause();video.onended=null;
  if(state.bgmGain)state.bgmGain.gain.value=previousBgm;if(state.voiceGain)state.voiceGain.gain.value=previousVoice;
 }
}
function mono16k(buffer){const channels=[];for(let i=0;i<buffer.numberOfChannels;i++)channels.push(buffer.getChannelData(i));const mono=new Float32Array(buffer.length);for(let i=0;i<buffer.length;i++){let s=0;for(const ch of channels)s+=ch[i];mono[i]=s/channels.length}const target=16000;if(buffer.sampleRate===target)return mono;const ratio=buffer.sampleRate/target,length=Math.floor(mono.length/ratio),out=new Float32Array(length);for(let i=0;i<length;i++){const pos=i*ratio,left=Math.floor(pos),right=Math.min(left+1,mono.length-1),mix=pos-left;out[i]=mono[left]*(1-mix)+mono[right]*mix}return out}
function groupChunks(chunks){const words=[];for(const chunk of chunks||[]){const text=String(chunk.text||"").trim();const ts=chunk.timestamp||chunk.timestamps;if(!text||!Array.isArray(ts)||!Number.isFinite(ts[0]))continue;words.push({text,start:Math.max(0,ts[0]),end:Number.isFinite(ts[1])?ts[1]:ts[0]+.5})}if(!words.length)return[];const grouped=[];let current=[];for(const w of words){current.push(w);if(current.length>=5||/[.!?]$/.test(w.text)){grouped.push({start:current[0].start,end:current[current.length-1].end,text:current.map(x=>x.text).join(" ").replace(/\s+([,.!?])/g,"$1")});current=[]}}if(current.length)grouped.push({start:current[0].start,end:current[current.length-1].end,text:current.map(x=>x.text).join(" ")});return grouped}
$("#transcribeButton").addEventListener("click",async()=>{if(!isFeatureEnabled("video.autoTranscription")){setStatus("Transkripsi otomatis dinonaktifkan di Pusat Kendali Fitur.");return}if(!state.file)return;const btn=$("#transcribeButton");btn.disabled=true;$("#progressBar").style.width="8%";setStatus("Menyiapkan audio lokal… video diputar untuk mengambil audionya.");try{const blob=await captureAudio();if(!blob.size)throw new Error("Audio tidak terbaca. Pastikan video memiliki suara.");$("#progressBar").style.width="28%";setStatus("Memuat Whisper multilingual. Unduhan model pertama kali bisa cukup besar…");const {pipeline}=await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.2.0");if(!state.transcriber){const progress_callback=p=>{if(p.status==="progress"&&p.total)$("#progressBar").style.width=Math.min(75,28+p.loaded/p.total*45)+"%"};if(navigator.gpu){try{state.transcriber=await pipeline("automatic-speech-recognition","onnx-community/whisper-tiny",{device:"webgpu",dtype:"fp16",progress_callback})}catch(webgpuError){setStatus("Akselerasi GPU tidak tersedia. Beralih ke mode kompatibel…")}}if(!state.transcriber)state.transcriber=await pipeline("automatic-speech-recognition","onnx-community/whisper-tiny",{device:"wasm",dtype:"q8",progress_callback})}$("#progressBar").style.width="78%";setStatus("Menganalisis suara…");const audioCtx=state.audioContext||new (window.AudioContext||window.webkitAudioContext)();const decoded=await audioCtx.decodeAudioData(await blob.arrayBuffer());const raw=mono16k(decoded);const lang=$("#language").value;const languageName=lang==="id"?"indonesian":lang==="en"?"english":undefined;const output=await state.transcriber({raw,sampling_rate:16000},{return_timestamps:"word",chunk_length_s:30,stride_length_s:5,...(languageName?{language:languageName}:{})});const cues=groupChunks(output.chunks);if(cues.length)state.cues=cues;else if(output.text)state.cues=[{start:0,end:video.duration||10,text:output.text.trim()}];if(!state.cues.length)throw new Error("Model tidak menghasilkan subtitle. Coba impor SRT atau gunakan video lebih pendek.");updateLists();drawFrame();$("#progressBar").style.width="100%";setStatus("Selesai: "+state.cues.length+" segmen. Periksa dan koreksi teks sebelum ekspor.");}catch(error){setStatus("Gagal: "+error.message);$("#progressBar").style.width="0%"}finally{btn.disabled=false}});
function getAudioGraphForExport(){return getAudioGraph()}
$("#exportButton").addEventListener("click",async()=>{if(!isFeatureEnabled("video.exportWebM")){setStatus("Ekspor WebM dinonaktifkan di Pusat Kendali Fitur.");return}if(!state.file)return;const btn=$("#exportButton");btn.disabled=true;$("#exportStatus").textContent="Menyiapkan ekspor…";let stream,recorder;try{await getAudioGraphForExport();await state.audioContext.resume();const videoStream=canvas.captureStream(30);stream=new MediaStream([...videoStream.getVideoTracks(),...state.audioDestination.stream.getAudioTracks()]);const mime=["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].find(x=>MediaRecorder.isTypeSupported(x));if(!mime)throw new Error("Browser tidak mendukung ekspor WebM.");recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:6500000});const parts=[];recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};const finished=new Promise(resolve=>recorder.onstop=()=>resolve(new Blob(parts,{type:mime})));video.currentTime=0;recorder.start(1000);await video.play();$("#exportStatus").textContent="Merender video secara real-time…";await new Promise(resolve=>{video.onended=resolve;video.onerror=resolve});video.pause();video.onended=null;recorder.stop();const blob=await finished;download(blob,"kelasku-video-"+Date.now()+".webm");$("#exportStatus").textContent="Ekspor selesai · "+(blob.size/1048576).toFixed(1)+" MB";}catch(error){if(recorder&&recorder.state!=="inactive")recorder.stop();$("#exportStatus").textContent="Ekspor gagal: "+error.message}finally{stream?.getTracks().forEach(t=>t.stop());btn.disabled=false}});
function exportSrt(){if(!state.cues.length){setStatus("Belum ada subtitle untuk diekspor.");return}const stamp=n=>{n=Math.max(0,n);const h=Math.floor(n/3600),m=Math.floor(n%3600/60),s=Math.floor(n%60),ms=Math.floor((n-Math.floor(n))*1000);return String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")+":"+String(s).padStart(2,"0")+","+String(ms).padStart(3,"0")};const srt=state.cues.map((c,i)=>(i+1)+"\n"+stamp(c.start)+" --> "+stamp(c.end)+"\n"+c.text).join("\n\n");download(new Blob([srt],{type:"application/x-subrip"}),"kelasku-subtitles.srt")}
$("#exportSrt").addEventListener("click",exportSrt);
$("#projectExport").addEventListener("click",()=>{const project={version:1,name:state.file?.name||"Video Project",aspect:$("#aspect").value,overlays:state.overlays,cues:state.cues,captionStyle:$("#captionStyle").value,captionSize:$("#captionSize").value,captionPosition:$("#captionPosition").value,bgmName:state.bgmName, bgmVolume:$("#bgmVolume").value,voiceName:state.voiceName,voiceVolume:$("#voiceVolume").value};download(new Blob([JSON.stringify(project,null,2)],{type:"application/json"}),"kelasku-video-project.json")});
window.addEventListener("beforeunload",()=>{if(state.url)URL.revokeObjectURL(state.url);if(state.bgmUrl)URL.revokeObjectURL(state.bgmUrl);if(state.voiceUrl)URL.revokeObjectURL(state.voiceUrl);state.audioContext?.close()});


// Phase 2 editor upgrades: editable cue timing/text, word-synced karaoke, and portable project restore.
groupChunks = function(chunks){
  const words=[];
  for(const chunk of chunks||[]){const text=String(chunk.text||"").trim();const ts=chunk.timestamp||chunk.timestamps;if(!text||!Array.isArray(ts)||!Number.isFinite(ts[0]))continue;words.push({text,start:Math.max(0,ts[0]),end:Number.isFinite(ts[1])?Math.max(ts[0]+.04,ts[1]):ts[0]+.35})}
  const grouped=[];let current=[];
  for(const word of words){current.push(word);if(current.length>=6||/[.!?]$/.test(word.text)){grouped.push({start:current[0].start,end:current[current.length-1].end,text:current.map(x=>x.text).join(" ").replace(/\s+([,.!?])/g,"$1"),words:current});current=[]}}
  if(current.length)grouped.push({start:current[0].start,end:current[current.length-1].end,text:current.map(x=>x.text).join(" "),words:current});
  return grouped;
};
drawCaption = function(t){
  const cue=state.cues.find(x=>t>=x.start&&t<=x.end);if(!cue)return;const c=ctx,w=canvas.width,h=canvas.height,size=Number($("#captionSize").value)*w/1080,style=$("#captionStyle").value,pos=$("#captionPosition").value,y=pos==="top"?h*.18:pos==="middle"?h*.52:h*.79;
  c.save();c.textAlign="center";c.textBaseline="middle";c.font="900 "+size+"px system-ui";const lineH=size*1.18;
  if(style==="karaoke"&&Array.isArray(cue.words)&&cue.words.length){const lines=[];let line=[];for(const word of cue.words){const candidate=[...line,word],width=candidate.reduce((sum,item)=>sum+c.measureText(item.text).width,0)+Math.max(0,candidate.length-1)*size*.28;if(width>w*.86&&line.length){lines.push(line);line=[word]}else line=candidate}if(line.length)lines.push(line);lines.slice(0,3).forEach((items,row)=>{const widths=items.map(item=>c.measureText(item.text).width),space=size*.28,total=widths.reduce((a,b)=>a+b,0)+space*(items.length-1);let x=(w-total)/2;const yy=y+(row-(Math.min(lines.length,3)-1)/2)*lineH;items.forEach((item,i)=>{const active=t>=item.start&&t<=item.end;c.lineWidth=8;c.strokeStyle="#101010";c.strokeText(item.text,x+widths[i]/2,yy);c.fillStyle=active?"#ffe36e":"#ffffff";c.fillText(item.text,x+widths[i]/2,yy);x+=widths[i]+space})})}
  else{const lines=wrapLines(cue.text,w*.84,s=>c.measureText(s).width).slice(0,3),maxW=Math.max(...lines.map(line=>c.measureText(line).width));if(style==="box"){c.fillStyle="rgba(0,0,0,.76)";roundedRect(c,(w-maxW-42)/2,y-lines.length*lineH/2-12,maxW+42,lines.length*lineH+24,13)}lines.forEach((line,i)=>{const yy=y+(i-(lines.length-1)/2)*lineH;if(style==="bold"||style==="neon"||style==="minimal"){c.lineWidth=8;c.strokeStyle="#111";c.strokeText(line,w/2,yy)}if(style==="neon"){c.shadowColor="#9be7c4";c.shadowBlur=24;c.fillStyle="#dffff0"}else c.fillStyle="#fff";c.fillText(line,w/2,yy)})}
  c.restore();
};
function renderEditableCues(){const subs=$("#subtitleList");subs.innerHTML=state.cues.length?state.cues.map((cue,i)=>'<div class="cue-editor" data-cue="'+i+'"><div class="cue-editor-head"><small>SEGMENT '+String(i+1).padStart(2,"0")+'</small><button type="button" data-delete-cue="'+i+'" aria-label="Hapus subtitle">×</button></div><div class="cue-times"><label>Mulai<input type="number" min="0" step=".01" data-cue-start="'+i+'" value="'+Number(cue.start).toFixed(2)+'"></label><label>Akhir<input type="number" min="0" step=".01" data-cue-end="'+i+'" value="'+Number(cue.end).toFixed(2)+'"></label></div><textarea rows="2" maxlength="500" data-cue-text="'+i+'">'+escapeHtml(cue.text)+'</textarea><button type="button" class="cue-save" data-save-cue="'+i+'">Simpan perubahan</button></div>').join(""):'<p class="muted">Impor SRT/VTT atau buat subtitle otomatis untuk mengisi daftar.</p>'}
const originalUpdateLists=updateLists;updateLists=function(){originalUpdateLists();renderEditableCues()};
$("#subtitleList").addEventListener("click",e=>{const del=e.target.closest("[data-delete-cue]"),save=e.target.closest("[data-save-cue]");if(del){state.cues.splice(Number(del.dataset.deleteCue),1);updateLists();drawFrame();return}if(save){const i=Number(save.dataset.saveCue),root=save.closest("[data-cue]");if(!root||!state.cues[i])return;const start=Number(root.querySelector("[data-cue-start]").value),end=Number(root.querySelector("[data-cue-end]").value),text=root.querySelector("[data-cue-text]").value.trim();if(!Number.isFinite(start)||!Number.isFinite(end)||start<0||end<=start||!text){setStatus("Periksa waktu dan isi subtitle: waktu akhir harus lebih besar dari waktu mulai.");return}const cue=state.cues[i];cue.start=start;cue.end=end;cue.text=text;if(Array.isArray(cue.words)){const span=end-start;cue.words=cue.words.map((word,j)=>({...word,start:start+span*j/cue.words.length,end:start+span*(j+1)/cue.words.length}))}updateLists();drawFrame();setStatus("Subtitle "+(i+1)+" diperbarui.")}});
$("#subtitleList").addEventListener("change",e=>{if(e.target.matches("[data-cue-start],[data-cue-end]"))e.target.closest(".cue-editor")?.querySelector(".cue-save")?.click()});
$("#projectImport").addEventListener("change",async e=>{const file=e.target.files?.[0];if(!file)return;try{if(file.size>2*1024*1024)throw new Error("File proyek terlalu besar (maksimal 2 MB).");const data=JSON.parse(await file.text());if(!data||data.version!==1||!Array.isArray(data.overlays)||!Array.isArray(data.cues))throw new Error("Format proyek tidak dikenali.");state.overlays=data.overlays.filter(x=>x&&typeof x.text==="string"&&Number.isFinite(Number(x.start))&&Number.isFinite(Number(x.duration))&&Number(x.duration)>0).slice(0,500);state.cues=data.cues.filter(x=>x&&typeof x.text==="string"&&Number.isFinite(Number(x.start))&&Number.isFinite(Number(x.end))&&Number(x.start)>=0&&Number(x.end)>Number(x.start)).slice(0,2000).map(x=>({start:Number(x.start),end:Number(x.end),text:x.text.slice(0,500),...(Array.isArray(x.words)?{words:x.words.filter(w=>w&&typeof w.text==="string"&&Number.isFinite(Number(w.start))&&Number.isFinite(Number(w.end))&&Number(w.end)>Number(w.start)).slice(0,100).map(w=>({text:w.text.slice(0,80),start:Number(w.start),end:Number(w.end)}))}:{})}));state.restorePending=true;if(["9:16","16:9","1:1","4:5"].includes(data.aspect))$("#aspect").value=data.aspect;if(["bold","karaoke","box","minimal","neon"].includes(data.captionStyle))$("#captionStyle").value=data.captionStyle;if(Number.isFinite(Number(data.captionSize)))$("#captionSize").value=String(Math.min(82,Math.max(30,Number(data.captionSize))));if(["top","middle","bottom"].includes(data.captionPosition))$("#captionPosition").value=data.captionPosition;if(Number.isFinite(Number(data.bgmVolume)))$("#bgmVolume").value=String(Math.min(1,Math.max(0,Number(data.bgmVolume))));if(Number.isFinite(Number(data.voiceVolume)))$("#voiceVolume").value=String(Math.min(1,Math.max(0,Number(data.voiceVolume))));if(data.bgmName||data.voiceName)$("#musicStatus").textContent="Proyek menyimpan referensi nama audio. Pilih ulang musik dan narasi karena berkas tidak tertanam di JSON.";resizeCanvas();updateLists();drawFrame();setStatus("Proyek dipulihkan. Pilih kembali file video sumber untuk melanjutkan ekspor.")}catch(error){setStatus("Impor proyek gagal: "+error.message)}finally{e.target.value=""}});


// Undo/redo history for edit operations. History stores project metadata, never source media.
const history={undo:[],redo:[],last:"",limit:60,restoring:false};
function projectSnapshot(){return {overlays:structuredClone(state.overlays),cues:structuredClone(state.cues),aspect:$("#aspect").value,captionStyle:$("#captionStyle").value,captionSize:$("#captionSize").value,captionPosition:$("#captionPosition").value}}
function historyRecord(){
 if(history.restoring)return;
 const snapshot=projectSnapshot(),serialized=JSON.stringify(snapshot);
 if(serialized===history.last)return;
 if(history.last)history.undo.push(history.last);
 history.last=serialized;history.redo.length=0;
 if(history.undo.length>history.limit)history.undo.shift();
 renderHistoryButtons();
}
function renderHistoryButtons(){
 const undo=$("#undoEdit"),redo=$("#redoEdit");
 if(undo)undo.disabled=history.undo.length===0;
 if(redo)redo.disabled=history.redo.length===0;
}
function applyHistorySnapshot(serialized){
 const data=JSON.parse(serialized);history.restoring=true;
 state.overlays=data.overlays;state.cues=data.cues;
 $("#aspect").value=data.aspect;$("#captionStyle").value=data.captionStyle;
 $("#captionSize").value=data.captionSize;$("#captionPosition").value=data.captionPosition;
 resizeCanvas();updateLists();drawFrame();history.last=JSON.stringify(projectSnapshot());
 history.restoring=false;renderHistoryButtons();
}
function undoEdit(){if(!history.undo.length)return;history.redo.push(history.last);applyHistorySnapshot(history.undo.pop());setStatus("Perubahan terakhir dibatalkan.")}
function redoEdit(){if(!history.redo.length)return;history.undo.push(history.last);applyHistorySnapshot(history.redo.pop());setStatus("Perubahan dipulihkan kembali.");}
const updateListsWithHistory=updateLists;
updateLists=function(){updateListsWithHistory();historyRecord()};
["#aspect","#captionStyle","#captionSize","#captionPosition"].forEach(selector=>$(selector).addEventListener("change",historyRecord));
$("#undoEdit").addEventListener("click",undoEdit);
$("#redoEdit").addEventListener("click",redoEdit);
window.addEventListener("keydown",e=>{
 const key=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;
 if(!mod||e.altKey)return;
 if(key==="z"){e.preventDefault();if(e.shiftKey)redoEdit();else undoEdit()}
 else if(key==="y"){e.preventDefault();redoEdit()}
});
historyRecord();


// Phase 3: real time-based lanes for timed graphics and subtitle cues.
const timeline={scale:48,selected:null,drag:null,duration:30,labelWidth:126,snap:.1};
const timelineCanvas=$("#timelineCanvas"),timelineScroll=$("#timelineScroll");
function timelineDuration(){return Math.max(5,Number.isFinite(video.duration)&&video.duration>0?video.duration:Math.max(30,...state.overlays.map(x=>x.start+x.duration),...state.cues.map(x=>x.end)))}
function timelineX(seconds){return timeline.labelWidth+seconds*timeline.scale}
function renderTimeline(){
 if(!timelineCanvas)return;
 timeline.duration=timelineDuration();
 const width=Math.max(600,timeline.labelWidth+timeline.duration*timeline.scale+30);
 timelineCanvas.style.width=width+"px";
 const ruler=$("#timelineRuler");ruler.innerHTML='<span class="ruler-label">WAKTU</span>';
 const step=timeline.scale>=72?1:timeline.scale>=36?2:5;
 for(let sec=0;sec<=timeline.duration;sec+=step){const tick=document.createElement("span");tick.className="ruler-tick";tick.style.left=timelineX(sec)+"px";tick.textContent=fmt(sec);ruler.append(tick)}
 const renderLane=(items,kind,laneId)=>{
  const lane=$(laneId);lane.style.width=(width-timeline.labelWidth)+"px";
  lane.innerHTML=items.map((item,index)=>{
   const start=kind==="overlay"?Number(item.start):Number(item.start),end=kind==="overlay"?start+Number(item.duration):Number(item.end);
   const selected=timeline.selected?.kind===kind&&timeline.selected.index===index;
   const label=kind==="overlay"?(item.type+" · "+item.text):(item.text);
   const left=Math.max(0,start*timeline.scale),clipWidth=Math.max(18,(end-start)*timeline.scale);
   return '<button type="button" class="timeline-clip '+(kind==="overlay"?"graphic-clip":"caption-clip")+(selected?" is-selected":"")+'" data-timeline-kind="'+kind+'" data-timeline-index="'+index+'" style="left:'+left+'px;width:'+clipWidth+'px" title="'+escapeHtml(label)+'"><span>'+escapeHtml(label)+'</span><i class="clip-resize" aria-hidden="true"></i></button>'
  }).join("");
 };
 renderLane(state.overlays,"overlay","#overlayLane");
 renderLane(state.cues,"caption","#captionLane");
 const playhead=$("#timelinePlayhead");playhead.style.left=timelineX(video.currentTime||0)+"px";
 const selection=$("#timelineSelection");
 if(timeline.selected){const item=(timeline.selected.kind==="overlay"?state.overlays:state.cues)[timeline.selected.index];if(item)selection.textContent=(timeline.selected.kind==="overlay"?"Grafis: ":"Subtitle: ")+String(item.text).slice(0,90)+" · "+fmt(item.start)+"–"+fmt(timeline.selected.kind==="overlay"?item.start+item.duration:item.end);else{timeline.selected=null;selection.textContent="Pilih blok untuk mengedit waktu."}}
 else selection.textContent="Pilih blok untuk mengedit waktu.";
}
function seekFromTimeline(event){const rect=timelineCanvas.getBoundingClientRect();const seconds=Math.max(0,(event.clientX-rect.left-timeline.labelWidth)/timeline.scale);if(video.duration)video.currentTime=Math.min(video.duration,seconds);renderTimeline()}
function selectTimelineClip(kind,index){timeline.selected={kind,index};const item=(kind==="overlay"?state.overlays:state.cues)[index];if(item&&video.duration)video.currentTime=Math.min(video.duration,Math.max(0,item.start));renderTimeline();drawFrame()}
function snapTimeline(value){return Math.max(0,Math.round(value/timeline.snap)*timeline.snap)}
timelineCanvas.addEventListener("pointerdown",event=>{
 const clip=event.target.closest(".timeline-clip");
 if(!clip){if(event.target.closest(".track-lane"))seekFromTimeline(event);return}
 event.preventDefault();
 const kind=clip.dataset.timelineKind,index=Number(clip.dataset.timelineIndex),items=kind==="overlay"?state.overlays:state.cues,item=items[index];
 if(!item)return;
 timeline.selected={kind,index};
 timeline.drag={pointerId:event.pointerId,kind,index,startX:event.clientX,originalStart:item.start,originalEnd:kind==="overlay"?item.start+item.duration:item.end,resize:Boolean(event.target.closest(".clip-resize")),moved:false};
 clip.setPointerCapture?.(event.pointerId);renderTimeline();
});
timelineCanvas.addEventListener("pointermove",event=>{
 const drag=timeline.drag;if(!drag||drag.pointerId!==event.pointerId)return;
 const delta=(event.clientX-drag.startX)/timeline.scale;if(Math.abs(delta)>.025)drag.moved=true;
 const items=drag.kind==="overlay"?state.overlays:state.cues,item=items[drag.index];if(!item)return;
 const minDuration=.2,max=video.duration||3600;
 if(drag.resize){const end=Math.min(max,Math.max(drag.originalStart+minDuration,snapTimeline(drag.originalEnd+delta)));if(drag.kind==="overlay")item.duration=end-item.start;else item.end=end}
 else{const duration=drag.originalEnd-drag.originalStart,start=Math.min(Math.max(0,snapTimeline(drag.originalStart+delta)),Math.max(0,max-duration));item.start=start;if(drag.kind==="overlay")item.duration=duration;else{const shift=start-drag.originalStart;item.end=start+duration;if(Array.isArray(item.words))item.words=item.words.map(word=>({...word,start:word.start+shift,end:word.end+shift}))}}
 renderTimeline();drawFrame();
});
function finishTimelineDrag(event){if(!timeline.drag||timeline.drag.pointerId!==event.pointerId)return;const moved=timeline.drag.moved;timeline.drag=null;if(moved){historyRecord();setStatus("Waktu klip diperbarui.");}renderTimeline()}
timelineCanvas.addEventListener("pointerup",finishTimelineDrag);
timelineCanvas.addEventListener("pointercancel",finishTimelineDrag);
timelineCanvas.addEventListener("click",event=>{const clip=event.target.closest(".timeline-clip");if(clip){selectTimelineClip(clip.dataset.timelineKind,Number(clip.dataset.timelineIndex));return}});
$("#timelineZoom").addEventListener("input",event=>{timeline.scale=Number(event.target.value);renderTimeline()});
$("#timelineFit").addEventListener("click",()=>{const available=Math.max(20,timelineScroll.clientWidth-timeline.labelWidth-40);timeline.scale=Math.max(20,Math.min(120,available/timeline.duration));$("#timelineZoom").value=String(Math.round(timeline.scale/4)*4);renderTimeline()});
video.addEventListener("timeupdate",()=>{const head=$("#timelinePlayhead");if(head)head.style.left=timelineX(video.currentTime||0)+"px"});
window.addEventListener("keydown",event=>{
 if(!timeline.selected||event.altKey||event.ctrlKey||event.metaKey||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||""))return;
 if(event.key!=="ArrowLeft"&&event.key!=="ArrowRight")return;
 const items=timeline.selected.kind==="overlay"?state.overlays:state.cues,item=items[timeline.selected.index];if(!item)return;
 event.preventDefault();const delta=(event.key==="ArrowLeft"?-1:1)*(event.shiftKey?1:.1),max=video.duration||3600,duration=timeline.selected.kind==="overlay"?item.duration:item.end-item.start;
 const next=Math.min(Math.max(0,snapTimeline(item.start+delta)),Math.max(0,max-duration)),shift=next-item.start;item.start=next;
 if(timeline.selected.kind==="overlay")item.duration=duration;else{item.end=next+duration;if(Array.isArray(item.words))item.words=item.words.map(word=>({...word,start:word.start+shift,end:word.end+shift}))}
 historyRecord();renderTimeline();drawFrame();
});
const updateListsWithTimeline=updateLists;
updateLists=function(){updateListsWithTimeline();renderTimeline()};
renderTimeline();
