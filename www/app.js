const $=id=>document.getElementById(id);
const T={ar:{tImg:'الصور',tVid:'الفيديو',tPr:'البرومبت',cut:'إزالة الخلفية (AI)',up:'تكبير وتحسين ×2 (AI)',bg:'الخلفية:',clear:'بلا خلفية',undo:'تراجع',save:'حفظ / مشاركة',note:'المعالجة داخل هاتفك. أول استخدام يحتاج إنترنت لتنزيل النموذج. إزالة الخلفية مخصصة حالياً لصور الأشخاص. التكبير يصغّر الصورة إلى 512px أولاً.',vnote:'حركة سينمائية لصورة ثابتة (تقريب وتحريك). هذه ليست توليد فيديو بالذكاء الاصطناعي.',make:'إنشاء الفيديو',pnote:'كاتب برومبت بقوالب جاهزة. المساعد الذكي SIMO Assistant يأتي في مرحلة لاحقة.',write:'اكتب البرومبت',copy:'نسخ',idea:'صف فكرتك',load:'جارٍ تنزيل النموذج وتشغيله… قد يستغرق دقائق',done:'تم',err:'تعذّر التنفيذ: ',copied:'تم النسخ',rec:'جارٍ التسجيل…'},
en:{tImg:'Photos',tVid:'Video',tPr:'Prompt',cut:'Remove background (AI)',up:'Upscale ×2 (AI)',bg:'Background:',clear:'No background',undo:'Undo',save:'Save / share',note:'Runs on your phone. First use needs internet to download the model. Background removal currently suits photos of people. Upscaling first shrinks the image to 512px.',vnote:'Cinematic motion for a still photo (zoom and pan). This is not AI video generation.',make:'Create video',pnote:'Template prompt writer. SIMO Assistant comes in a later stage.',write:'Write prompt',copy:'Copy',idea:'Describe your idea',load:'Downloading and running the model… may take minutes',done:'Done',err:'Failed: ',copied:'Copied',rec:'Recording…'}};
let lang='ar',fg=null,bg=null,hist=[],vimg=null,vblob=null;const models={};const t=k=>T[lang][k];
function i18n(){document.documentElement.lang=lang;document.documentElement.dir=lang=='ar'?'rtl':'ltr';document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));$('lang').textContent=lang=='ar'?'EN':'ع';$('idea').placeholder=t('idea')}
$('lang').onclick=()=>{lang=lang=='ar'?'en':'ar';i18n()};
$('theme').onclick=()=>{$('theme').textContent=document.body.classList.toggle('light')?'🌙':'☀️'};
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('nav button,section').forEach(e=>e.classList.remove('on'));b.classList.add('on');$(b.dataset.s).classList.add('on')});
const load=f=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=URL.createObjectURL(f)});
function fit(img,max){const s=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c}
function cover(x,i,w,h,z=1,p=.5){const s=Math.max(w/i.width,h/i.height)*z;x.drawImage(i,(w-i.width*s)*p,(h-i.height*s)/2,i.width*s,i.height*s)}
let bgColor=null;
function draw(){const c=$('cv');c.width=fg.width;c.height=fg.height;const x=c.getContext('2d');if(bg)cover(x,bg,c.width,c.height);else if(bgColor){x.fillStyle=bgColor;x.fillRect(0,0,c.width,c.height)}x.drawImage(fg,0,0);c.hidden=false}
const enable=on=>document.querySelectorAll('.act').forEach(b=>b.disabled=!on||!fg||(b.id=='undo'&&!hist.length));
$('file').onchange=async e=>{if(!e.target.files[0])return;try{fg=fit(await load(e.target.files[0]),1600);hist=[];draw();enable(true);$('st').textContent=''}catch{$('st').textContent=t('err')+'image'}};
async function ai(task,model,max){enable(false);$('st').textContent=t('load');try{
 if(!models[task]){const m=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.5');models[task]=await m.pipeline(task,model)}
 const src=max?fit(fg,max):fg;let r=await models[task](src.toDataURL());if(Array.isArray(r))r=r[0];
 const n=await createImageBitmap(await r.toBlob());hist.push(fg);fg=fit(n,4096);draw();$('st').textContent=t('done')
}catch(e){$('st').textContent=t('err')+e.message}enable(true)}
$('cut').onclick=()=>ai('background-removal','Xenova/modnet');
$('up').onclick=()=>ai('image-to-image','Xenova/swin2SR-classical-sr-x2-64',512);
$('color').oninput=e=>{bgColor=e.target.value;bg=null;if(fg)draw()};
$('bgf').onchange=async e=>{if(e.target.files[0]){bg=await load(e.target.files[0]);if(fg)draw()}};
$('clear').onclick=()=>{bg=bgColor=null;$('bgf').value='';if(fg)draw()};
$('undo').onclick=()=>{if(hist.length){fg=hist.pop();draw();enable(true)}};
async function share(blob,name){const C=window.Capacitor;
 if(C&&C.isNativePlatform()){const data=await new Promise(ok=>{const r=new FileReader;r.onload=()=>ok(r.result.split(',')[1]);r.readAsDataURL(blob)});
  const {uri}=await C.Plugins.Filesystem.writeFile({path:name,data,directory:'CACHE'});await C.Plugins.Share.share({files:[uri]}).catch(()=>{})}
 else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click()}}
$('save').onclick=()=>$('cv').toBlob(b=>share(b,'simo.png'));
$('vfile').onchange=async e=>{if(e.target.files[0]){vimg=await load(e.target.files[0]);$('make').disabled=false}};
$('make').onclick=()=>{try{const [a,b]=$('ratio').value.split(':').map(Number),q=+$('q').value,c=$('vc');c.width=a>=b?q*a/b:q;c.height=a>=b?q:q*b/a;const x=c.getContext('2d'),ms=$('dur').value*1000;
 const type=['video/mp4','video/webm'].find(m=>MediaRecorder.isTypeSupported(m)),rec=new MediaRecorder(c.captureStream(30),{mimeType:type,videoBitsPerSecond:8e6}),parts=[];
 rec.ondataavailable=e=>parts.push(e.data);rec.onstop=()=>{vblob=new Blob(parts,{type});$('out').src=URL.createObjectURL(vblob);$('out').hidden=$('vsave').hidden=false;c.hidden=true;$('make').disabled=false;$('make').textContent=t('make')};
 c.hidden=false;$('out').hidden=$('vsave').hidden=true;$('make').disabled=true;$('make').textContent=t('rec');cover(x,vimg,c.width,c.height);rec.start();const s=performance.now();
 (function f(n){const k=Math.min(1,(n-s)/ms);cover(x,vimg,c.width,c.height,1+.18*k,.35+.3*k);k<1?requestAnimationFrame(f):rec.stop()})(s)}catch(e){alert(t('err')+e.message)}};
$('vsave').onclick=()=>share(vblob,vblob.type.includes('mp4')?'simo.mp4':'simo.webm');
$('write').onclick=()=>{const i=$('idea').value.trim();if(!i)return $('idea').focus();$('res').value=`${i}, ${$('style').value}, strong composition, sharp focus.\nNegative: blurry, distorted, extra fingers, watermark, text`};
$('copy').onclick=async()=>{const r=$('res');if(!r.value)return;try{await navigator.clipboard.writeText(r.value)}catch{r.select();document.execCommand('copy')}$('copy').textContent=t('copied');setTimeout(i18n,1200)};
i18n();
