const SAWERIA_URL="https://saweria.co/TioAndriansyahPP";
const QUIZ_URL="https://tio-app.github.io/mcu-quiz/";
const app=document.getElementById("app");
const donation=document.getElementById("donation");
const topSupport=document.getElementById("supportTop");
let screen="home",index=0,answers=[],result=null,playerName="",cardBlob=null,modalTimer=null,loadingTimer=null,toastTimer=null,donationShown=false,run=0;
function openSupport(){window.open(SAWERIA_URL,"_blank","noopener,noreferrer")}
topSupport.addEventListener("click",openSupport);
document.getElementById("donate").addEventListener("click",()=>{openSupport();donation.close()});
donation.addEventListener("click",e=>{if(e.target===donation)donation.close()});
document.getElementById("homeLink").addEventListener("click",e=>{e.preventDefault();if(screen==="quiz"&&!confirm("Kembali ke awal? Jawaban saat ini akan dihapus."))return;home()});
document.getElementById("year").textContent=new Date().getFullYear();
function toast(t){let el=document.getElementById("toast");el.textContent=t;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2500)}
function setScreen(s){screen=s;topSupport.hidden=s==="quiz"||s==="loading";window.scrollTo({top:0,behavior:"instant"});}
function clearRun(){run++;clearTimeout(modalTimer);clearTimeout(loadingTimer);if(donation.open)donation.close();cardBlob=null;}
function home(){clearRun();setScreen("home");index=0;answers=[];result=null;playerName="";donationShown=false;app.innerHTML='<section class="hero"><div class="hero-content"><h1 class="title">KALO LO JADI<em>KARAKTER MARVEL,</em>LO JADI SIAPA?</h1><p class="lead">Jawab beberapa pertanyaan dan temukan karakter Marvel yang paling mirip dengan kepribadian lo.</p><form class="start-form" id="startForm"><label for="playerName">Nama panggilan <span>(opsional)</span></label><input id="playerName" name="playerName" type="text" maxlength="40" autocomplete="off" placeholder="Contoh: Bastian" aria-describedby="nameHint"><p class="name-hint" id="nameHint">Nama ini bakal muncul di kartu hasil lo.</p><button class="primary" type="submit" id="start">Cari tau karakter lo</button></form><p class="hero-note">Kuis hiburan, bukan asesmen psikologi profesional.</p></div><div class="hero-art" aria-hidden="true"><div class="portrait portrait-tony"><img alt="" src="assets/characters/tony.svg"></div><div class="portrait portrait-steve"><img alt="" src="assets/characters/steve.svg"></div><div class="portrait portrait-wanda"><img alt="" src="assets/characters/wanda.svg"></div><div class="portrait portrait-loki"><img alt="" src="assets/characters/loki.svg"></div><div class="portrait portrait-peter"><img alt="" src="assets/characters/peter.svg"></div><div class="portrait portrait-thor"><img alt="" src="assets/characters/thor.svg"></div><div class="portrait portrait-doom"><img alt="" src="assets/characters/doom.svg"></div><div class="portrait portrait-strange"><img alt="" src="assets/characters/strange.svg"></div><div class="portrait portrait-shuri"><img alt="" src="assets/characters/shuri.svg"></div></div></section>';document.getElementById("startForm").addEventListener("submit",e=>{e.preventDefault();playerName=cleanName(document.getElementById("playerName").value);start()})}
function cleanName(value){return Array.from(String(value).replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g," ").replace(/\s+/g," ").trim()).slice(0,40).join("")}
function start(){clearRun();index=0;answers=Array(QUESTIONS.length).fill(null);donationShown=false;renderQuestion()}
function renderQuestion(){setScreen("quiz");const q=QUESTIONS[index],answered=answers[index]!==null;app.innerHTML='<section class="quiz-wrap"><div class="quiz-meta"><span>Pertanyaan '+(index+1)+' dari '+QUESTIONS.length+'</span><strong>'+Math.round((index+(answered?1:0))/QUESTIONS.length*100)+'%</strong></div><div class="progress"><span style="width:'+((index+(answered?1:0))/QUESTIONS.length*100)+'%"></span></div><h1 class="question">'+q.text+'</h1><div class="options" role="group" aria-label="Pilihan jawaban">'+q.options.map((o,i)=>'<button class="option '+(answers[index]===i?'selected':'')+'" data-i="'+i+'" aria-pressed="'+(answers[index]===i)+'"><span class="letter">'+String.fromCharCode(65+i)+'</span><span>'+o.text+'</span></button>').join("")+'</div><div class="action-row"><button class="secondary" id="prev" '+(index===0?'disabled':'')+'>Kembali</button><button class="primary" id="next" '+(!answered?'disabled':'')+'>'+(index===QUESTIONS.length-1?"Lihat hasil":"Lanjut")+'</button></div></section>';
app.querySelectorAll(".option").forEach(btn=>btn.onclick=()=>{answers[index]=Number(btn.dataset.i);app.querySelectorAll(".option").forEach((b,i)=>{b.classList.toggle("selected",answers[index]===i);b.setAttribute("aria-pressed",String(answers[index]===i))});document.getElementById("next").disabled=false;const percent=Math.round((index+1)/QUESTIONS.length*100);app.querySelector(".progress span").style.width=percent+"%";app.querySelector(".quiz-meta strong").textContent=percent+"%"});
document.getElementById("prev").onclick=()=>{if(index>0){index--;renderQuestion()}};
document.getElementById("next").onclick=()=>{if(answers[index]===null)return;if(index<QUESTIONS.length-1){index++;renderQuestion()}else finish()};}
function scoreAnswers(selected){
 const sums=Array(DIMENSIONS.length).fill(0);
 QUESTIONS.forEach((q,i)=>{let traits=q.options[selected[i]]?.traits||"";for(let k=0;k<traits.length;k++)sums[TRAIT[traits[k]]]+=k===0?2:1});
 // Center and standardize both vectors so relative preference determines match.
 const opportunities=Array(DIMENSIONS.length).fill(0);
 QUESTIONS.forEach(q=>q.options.forEach(o=>[...o.traits].forEach((t,k)=>opportunities[TRAIT[t]]+=(k===0?2:1)/q.options.length)));
 const raw=sums.map((v,i)=>v/Math.max(1,opportunities[i]));
 function standard(v){const m=v.reduce((a,b)=>a+b,0)/v.length;const dv=v.map(x=>x-m);const norm=Math.sqrt(dv.reduce((a,b)=>a+b*b,0));return norm?dv.map(x=>x/norm):dv}
 const u=standard(raw);
 const scored=CHARACTERS.map(c=>({c,score:standard(c.profile).reduce((sum,v,i)=>sum+v*u[i],0)}));
 scored.sort((a,b)=>b.score-a.score||a.c.id.localeCompare(b.c.id));return scored[0].c;
}
function finish(){if(answers.some(x=>x===null))return;const finishedRun=run;const selected=scoreAnswers(answers);setScreen("loading");app.innerHTML='<section class="loading"><div class="loader" aria-hidden="true"></div><h2>Analyzing Your Personality</h2><p>Mencocokkan jawabanmu dengan karakter Marvel...</p></section>';loadingTimer=setTimeout(()=>{if(run===finishedRun)showResult(selected)},2300)}
function publicLink(){if(location.protocol==="file:")return "";return location.origin+location.pathname.replace(/index\.html$/,"")}
function caption(c){return "Hasil tes karakter Marvel:\n\nKarakter: "+c.name+"\nKepribadian: "+c.title+"\n\nTemukan karakter Marvel yang paling sesuai dengan kepribadianmu."+ (publicLink()?"\n\n"+publicLink():"")}
function threadsURL(c){const url=new URL("https://www.threads.com/intent/post");url.searchParams.set("text",caption(c));return url.toString()}
function openThreads(){if(result)window.open(threadsURL(result),"_blank","noopener,noreferrer")}
function download(){if(!cardBlob||!result){toast("Kartu masih disiapkan.");return false}
 const url=URL.createObjectURL(cardBlob);const a=document.createElement("a");a.href=url;a.download="TioApp-"+result.id+"-Personality.png";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);return true}
function cardFile(){return cardBlob&&result?new File([cardBlob],"TioApp-"+result.id+"-Personality.png",{type:"image/png"}):null}
function canShareCard(file){try{return !!file&&typeof navigator.share==="function"&&typeof navigator.canShare==="function"&&navigator.canShare({files:[file]})}catch{return false}}
async function shareToThreads(){
 if(!result||!cardBlob){toast("Tunggu sebentar, kartu lagi disiapkan.");return}
 const file=cardFile(),shareBtn=document.getElementById("share");
 if(canShareCard(file)){
   shareBtn.disabled=true;
   try{await navigator.share({files:[file],text:caption(result)});toast("Cek kartu, caption, dan link sebelum posting.");return}
   catch(e){if(e.name==="AbortError")return;const hint=document.getElementById("shareHint");if(hint)hint.textContent="Kalau menu berbagi gagal, unduh kartu lalu buka Threads. Caption bisa disalin.";const fallback=document.getElementById("threadsFallback");if(fallback)fallback.hidden=false;toast("Gagal berbagi lewat perangkat. Gunakan pilihan di bawah kartu.");return}
   finally{if(shareBtn.isConnected)shareBtn.disabled=false}
 }
 // On browsers without native file sharing, initiate the download and open
 // Threads in the same user gesture. The user attaches the downloaded PNG.
 if(download()){const fallback=document.getElementById("threadsFallback");if(fallback)fallback.hidden=false;openThreads();toast("Kartu diunduh. Lampirkan gambarnya di Threads.")}
}
async function copyCaption(){
 if(!result)return;const value=caption(result);
 try{await navigator.clipboard.writeText(value);toast("Caption berhasil disalin.");return}catch{}
 const el=document.createElement("textarea");el.value=value;el.setAttribute("aria-label","Caption Threads");el.className="clipboard-helper";document.body.appendChild(el);el.select();let ok=false;try{ok=document.execCommand("copy")}catch{}el.remove();
 if(ok)toast("Caption berhasil disalin.");else{const manual=document.getElementById("manualCaption");if(manual){manual.hidden=false;manual.value=value;manual.focus();manual.select()}toast("Salin caption dari kolom yang muncul.")}
}
function showResult(c){setScreen("result");result=c;const resultRun=run;app.innerHTML='<section class="result-wrap"><div class="result-grid"><div class="card-area"><p class="card-label">Kartu hasilmu</p><img class="card-img" id="resultCard" alt="Kartu kepribadian '+c.name+'"><div class="result-actions"><button class="primary" id="share" disabled>Bagikan ke Threads</button><button class="secondary" id="download" disabled>↓ Download kartu hasil</button><div class="share-tools"><button class="text-action" id="copyCaption">Salin caption</button><a class="text-action" id="threadsFallback" target="_blank" rel="noopener noreferrer" hidden>Buka Threads</a></div><textarea class="manual-caption" id="manualCaption" aria-label="Caption Threads untuk disalin" rows="5" readonly hidden></textarea></div><p class="share-hint" id="shareHint">Menyiapkan kartu hasil...</p></div><div class="result-copy" style="--accent:'+c.colors[1]+'"><p class="eyebrow">Karakter Marvel yang paling sesuai denganmu</p><h1>'+c.name+'</h1><p class="character-title">'+c.title+'</p><div class="trait-tags">'+c.traits.map(t=>'<span class="trait">'+t+'</span>').join("")+'</div><p class="description">'+c.desc+'</p><div class="insight"><h3>Kelebihan</h3><p>'+c.strength+'</p></div><div class="insight"><h3>Sisi yang dapat dikembangkan</h3><p>'+c.grow+'</p></div><p class="result-note">Hasil berdasarkan pola jawaban dan interpretasi kreatif karakter. Bukan asesmen psikologi profesional.'+(c.comic?' Profil Doctor Doom pada prototipe menggunakan interpretasi komik.':'')+'</p><div class="other-actions"><button class="secondary" id="restart">Main ulang</button><button class="secondary support-link" id="supportResult">☕ Support</button><a class="secondary" href="'+QUIZ_URL+'" target="_blank" rel="noopener noreferrer">Coba THE MCU QUIZ</a></div></div></div></section>';
document.getElementById("share").onclick=shareToThreads;
document.getElementById("download").onclick=download;
document.getElementById("copyCaption").onclick=copyCaption;
document.getElementById("threadsFallback").href=threadsURL(c);
document.getElementById("restart").onclick=start;
document.getElementById("supportResult").onclick=openSupport;
drawCard(c,playerName).then(canvas=>{
 if(run!==resultRun||screen!=="result")return;
 const img=document.getElementById("resultCard");img.src=canvas.toDataURL("image/png");if(playerName)img.alt="Kartu hasil "+playerName+" sebagai "+c.name;
 canvas.toBlob(blob=>{if(run!==resultRun||screen!=="result")return;cardBlob=blob;document.getElementById("download").disabled=!blob;document.getElementById("share").disabled=!blob;document.getElementById("shareHint").textContent=blob?(canShareCard(cardFile())?"Pilih Threads di menu berbagi. Cek kembali caption dan link sebelum posting.":"Kartu otomatis diunduh dan Threads dibuka dengan caption. Lampirkan kartu yang terunduh."):"Kartu gagal disiapkan. Silakan main ulang.";if(!blob)document.getElementById("threadsFallback").hidden=false},"image/png")
}).catch(()=>{if(run===resultRun&&screen==="result"){document.getElementById("shareHint").textContent="Kartu gagal disiapkan. Silakan main ulang.";document.getElementById("threadsFallback").hidden=false}});
if(!donationShown){modalTimer=setTimeout(()=>{if(run===resultRun&&screen==="result"&&!donationShown){donationShown=true;donation.showModal()}},5000)}
}
function loadIllustration(id){return new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src="assets/characters/"+id+".svg"})}
async function drawCard(c,player=""){const W=1080,H=1350,canvas=document.createElement("canvas");canvas.width=W;canvas.height=H;const x=canvas.getContext("2d");const [a,b]=c.colors;
 const gradient=x.createLinearGradient(0,0,W,H);gradient.addColorStop(0,"#111216");gradient.addColorStop(.6,a);gradient.addColorStop(1,"#12131a");x.fillStyle=gradient;x.fillRect(0,0,W,H);
 // Use the original geometric vector style of Tio App's MCU Archive.
 const glow=x.createRadialGradient(540,445,0,540,445,480);glow.addColorStop(0,b+"38");glow.addColorStop(.75,a+"28");glow.addColorStop(1,"#10111600");x.fillStyle=glow;x.fillRect(0,0,W,900);
 const shade=x.createLinearGradient(0,590,0,1190);shade.addColorStop(0,"#10111600");shade.addColorStop(.45,"#101116e8");shade.addColorStop(1,"#101116");x.fillStyle=shade;x.fillRect(0,590,W,760);
 const portrait=await loadIllustration(c.id);
 if(portrait){
 const portraitTop=player?205:117,portraitSize=player?590:680;
 const ratio=Math.min(870/portrait.naturalWidth,portraitSize/portrait.naturalHeight);
 const w=portrait.naturalWidth*ratio,h=portrait.naturalHeight*ratio;
 x.drawImage(portrait,(W-w)/2,portraitTop+(portraitSize-h)/2,w,h);
 }else{x.fillStyle="#e1e2e8";x.font="600 45px Arial";x.textAlign="center";x.fillText(c.name,540,420,900)}
 x.strokeStyle=b+"85";x.lineWidth=2;x.strokeRect(39,39,W-78,H-78);
 x.textAlign="center";x.fillStyle="#ffffff";x.font="700 30px Arial";x.fillText("KALO LO JADI KARAKTER MARVEL, LO JADI SIAPA?",540,98,940);
 if(player){
  x.fillStyle="#ffffff";let size=66;const display=player.toUpperCase();x.font="800 "+size+"px Arial";while(x.measureText(display).width>910&&size>30){size-=2;x.font="800 "+size+"px Arial"}x.fillText(display,540,178,910);
 }

 x.fillStyle="#d6d7db";x.font="600 28px Arial";x.fillText("KARAKTER MARVEL LO ADALAH",540,819);
 let name=c.name.toUpperCase(),fs=96;x.font="900 "+fs+"px Arial";while(x.measureText(name).width>956&&fs>46){fs-=2;x.font="900 "+fs+"px Arial"}x.fillStyle="#fff";x.fillText(name,540,909);
 x.fillStyle=b;x.font="700 48px Arial";x.fillText(c.title.toUpperCase(),540,995,940);
 x.strokeStyle=b+"86";x.lineWidth=2;x.beginPath();x.moveTo(120,1050);x.lineTo(960,1050);x.stroke();
 x.font="500 32px Arial";x.fillStyle="#e1e2e8";x.fillText(c.traits.join("  •  "),540,1110,940);
 x.font="700 30px Arial";x.fillStyle="#fff";x.fillText("TIO.APP",540,1228);
 if(publicLink()){x.font="400 22px Arial";x.fillStyle="#c3c4ce";let p=publicLink().replace(/^https?:\/\//,"");if(p.length<75)x.fillText(p,540,1270)}
 return canvas}
window.__quizTest={scoreAnswers,questions:QUESTIONS,characters:CHARACTERS};home();
