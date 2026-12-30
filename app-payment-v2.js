"use strict";
const F=n=>new Intl.NumberFormat('mn-MN').format(n), M=n=>F(n)+'₮', deadline=new Date('2027-01-11T00:00:00+08:00');
const P={
 facebook:{name:'Facebook',icon:'f',css:'fb',services:['combo','followers','likes']},
 instagram:{name:'Instagram',icon:'◎',css:'ig',services:['combo','followers','likes']},
 tiktok:{name:'TikTok',icon:'♪',css:'tt',services:['likes','views','followers','shares']},
 youtube:{name:'YouTube',icon:'▶',css:'yt',services:['views','likes','comments']}
};
const S={combo:'Хосолсон багц',followers:'Дагагч',likes:'Лайк',views:'Үзэлт',shares:'Хуваалцалт',comments:'Сэтгэгдэл',subscribers:'Сувгийн захиалагч'};
const packageData={
 'facebook:combo':[[30000,{followers:5000,likes:2000}],[55000,{followers:10000,likes:10000}],[80000,{followers:15000,likes:15000}]],
 'instagram:combo':[[30000,{followers:5000,likes:1000}],[55000,{followers:10000,likes:10000}],[80000,{followers:15000,likes:15000}]],
 'facebook:followers':[[30000,8000],[55000,15000],[80000,24000]],'facebook:likes':[[30000,8000],[55000,15000],[80000,24000]],
 'instagram:followers':[[30000,5000],[55000,10000],[80000,15000]],'instagram:likes':[[30000,8000],[55000,15000],[80000,24000]],
 'tiktok:followers':[[30000,5000],[55000,10000],[80000,15000]],'tiktok:likes':[[30000,8000],[55000,15000],[80000,24000]],'tiktok:views':[[30000,40000],[55000,75000],[80000,115000]],'tiktok:shares':[[30000,2000],[55000,4000],[80000,6000]],
 'youtube:views':[[30000,6500],[55000,13000],[80000,20000]],'youtube:likes':[[30000,5000],[55000,10000],[80000,15000]],'youtube:comments':[[30000,400],[55000,800],[80000,1200]]
};
const unitRates={facebook:{followers:5,likes:5},instagram:{followers:8,likes:5},tiktok:{followers:8,likes:5,views:1,shares:20},youtube:{views:6,likes:8,comments:100}};
const quantityLimits={followers:[100,50000,1000],likes:[100,100000,1000],views:[100,200000,10000],shares:[100,10000,1000],comments:[10,2000,100]};
const $=s=>document.querySelector(s), esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let platform='facebook',service='combo',index=0,promo=Date.now()<deadline.getTime(),values={},validations={},mode='package',quantities={},packageAdjustment=null;
const names=['Эхлэл','Өсөлт','Том багц'];
const MIN_ORDER=20000, PAYMENT_WINDOW=5*60*1000, BANK_IBAN='MN480005005305716976';
const icon=(p,cl='platform-icon')=>'<span class="'+cl+' '+P[p].css+'">'+P[p].icon+'</span>';
const current=()=>packageData[platform+':'+service].map(([price,items])=>({price:promo?price:price*2,base:price,items:typeof items==='number'?{[service]:items}:items}));
const allowedServices=()=>P[platform].services.filter(s=>mode==='package'||s!=='combo');
const qtyKey=()=>platform+':'+service;
const quantity=()=>quantities[qtyKey()]??quantityLimits[service]?.[2]??1000;
const unitPrice=()=>unitRates[platform][service]*(promo?1:2);
const packageKey=()=>platform+':'+service+':'+index;
function adjustedPackage(original,items,rates,discountActive){
 const full=Object.entries(original.items).reduce((sum,[k,n])=>sum+n*rates[k],0);
 const chosen=Object.entries(items).reduce((sum,[k,n])=>sum+n*rates[k],0);
 const base=Math.round(original.base*chosen/full);
 return {price:discountActive?base:base*2,base,items:{...items}};
}
const bonusForOrder=()=>mode==='package'?{kind:platform==='youtube'?'subscribers':'followers',quantity:300}:null;
const currentPack=()=>{
 if(mode==='custom')return {base:quantity()*unitRates[platform][service],price:quantity()*unitPrice(),items:{[service]:quantity()}};
 const original=current()[index];
 return packageAdjustment?.key===packageKey()?adjustedPackage(original,packageAdjustment.items,unitRates[platform],promo):original;
};
function renderPackageSizing(){
 const el=$('#package-sizing');
 el.hidden=mode!=='package';
 if(mode!=='package'){el.innerHTML='';return;}
 const original=current()[index],items=currentPack().items;
 el.innerHTML='<div class="sizing-heading"><strong>Тоо хэмжээгээ тохируул</strong><p>Багцын дээд хэмжээнээс хэтрэхгүй.</p></div>'+Object.entries(original.items).map(([k,max])=>{
   const min=Math.min(quantityLimits[k][0],max),q=items[k],fraction=max===min?100:(q-min)/(max-min)*100;
   return '<div class="package-size-control"><div class="package-size-top"><label for="package-number-'+k+'">'+S[k]+'</label><div class="package-qty-box"><button type="button" data-pack-step="'+k+'" data-direction="-1" aria-label="'+S[k]+'ийн тоог багасгах">−</button><input id="package-number-'+k+'" data-pack-number="'+k+'" type="number" min="'+min+'" max="'+max+'" step="1" value="'+q+'" inputmode="numeric" aria-label="'+S[k]+'ийн тоо хэмжээ"><button type="button" data-pack-step="'+k+'" data-direction="1" aria-label="'+S[k]+'ийн тоог нэмэх">+</button></div></div><input class="package-range" data-pack-range="'+k+'" id="package-range-'+k+'" type="range" min="'+min+'" max="'+max+'" step="1" value="'+q+'" aria-label="'+S[k]+'ийн тоо хэмжээ сонгох" style="--fill:'+fraction+'%"><div class="package-range-labels"><span>'+F(min)+'</span><span>Дээд: '+F(max)+'</span></div></div>';
 }).join('');
}
function setPackageQuantity(k,raw,source){
 if(mode!=='package'||packageAdjustment?.key!==packageKey())return;
 const max=current()[index].items[k];if(!Number.isFinite(max))return;
 const min=Math.min(quantityLimits[k][0],max);let n=Math.floor(Number(raw));if(!Number.isFinite(n))n=min;n=Math.max(min,Math.min(max,n));packageAdjustment.items[k]=n;
 const num=$('#package-number-'+k),range=$('#package-range-'+k);if(source!=='number')num.value=String(n);
 range.value=String(n);range.style.setProperty('--fill',(max===min?100:(n-min)/(max-min)*100)+'%');
 updateSummary();
}

function modes(){for(const m of ['package','custom']){const el=$('#mode-'+m);el.classList.toggle('selected',mode===m);el.setAttribute('aria-pressed',String(mode===m));}}
function setMode(next){if(mode===next)return;mode=next;if(mode==='custom'&&service==='combo')service=P[platform].services.find(s=>s!=='combo');if(mode==='package'&&P[platform].services.includes('combo'))service='combo';index=0;packageAdjustment=null;render();}
function calculator(){
 const el=$('#calculator');el.hidden=mode!=='custom';if(mode!=='custom')return;
 const [min,max]=quantityLimits[service],q=quantity(),unit=unitPrice();
 el.innerHTML='<div class="calc-top"><div><span class="calc-caption">ТОО ШИРХЭГ</span><strong>'+S[service]+' · Хэмжээгээ тохируул</strong></div><div class="unit-pill">1 '+S[service].toLowerCase()+' = '+M(unit)+'</div></div><div class="calc-control"><div class="quantity-box"><button type="button" id="qty-minus" aria-label="Тоо багасгах">−</button><input id="qty-number" type="number" aria-label="Тоо ширхэг" min="'+min+'" max="'+max+'" step="1" inputmode="numeric" value="'+q+'"><button type="button" id="qty-plus" aria-label="Тоо нэмэх">+</button></div><div class="calc-price"><small>Тооцоолсон үнэ</small><strong id="calc-total">'+M(q*unit)+'</strong>'+(promo?'<small id="calc-old" class="calc-old">'+M(q*unit*2)+'</small>':'')+'</div></div><input type="range" id="qty-range" aria-label="Тоо ширхэг сонгох" min="'+min+'" max="'+max+'" step="1" value="'+q+'" style="--fill:'+((q-min)/(max-min)*100)+'%"><div class="range-labels"><span>'+F(min)+'</span><span>'+F(max)+'</span></div><div class="quick-qty">'+[min,quantityLimits[service][2],Math.min(max,quantityLimits[service][2]*5),max].filter((x,i,a)=>a.indexOf(x)===i).map(n=>'<button type="button" data-qty="'+n+'" class="'+(q===n?'active':'')+'">'+F(n)+'</button>').join('')+'</div><p class="minimum-note" id="calc-minimum" aria-live="polite"></p><button type="button" id="custom-order" class="primary calc-order">Захиалах <span>✦</span></button>';
 updateMinimum();
}
function setQuantity(raw,source){if(mode!=='custom')return;const [min,max]=quantityLimits[service];let n=Math.floor(Number(raw));if(!Number.isFinite(n))n=min;n=Math.max(min,Math.min(max,n));quantities[qtyKey()]=n;const input=$('#qty-number'),range=$('#qty-range');if(source!=='number')input.value=String(n);range.value=String(n);range.style.setProperty('--fill',((n-min)/(max-min)*100)+'%');$('#calc-total').textContent=M(n*unitPrice());if($('#calc-old'))$('#calc-old').textContent=M(n*unitPrice()*2);document.querySelectorAll('[data-qty]').forEach(b=>b.classList.toggle('active',Number(b.dataset.qty)===n));updateSummary();}

function platforms(){ $('#platforms').innerHTML=Object.entries(P).map(([k,p])=>'<button class="platform '+(platform===k?'selected':'')+'" data-platform="'+k+'" aria-pressed="'+(platform===k)+'">'+icon(k)+'<span><span class="platform-name">'+p.name+'</span><span class="platform-desc">'+p.services.filter(s=>s!=='combo').length+' үйлчилгээ</span></span><span class="check">✓</span></button>').join('');}
function tabs(){ $('#service-tabs').innerHTML=allowedServices().map(s=>'<button class="service-tab '+(s===service?'selected':'')+'" data-service="'+s+'" aria-pressed="'+(s===service)+'">'+S[s]+'</button>').join('');}
function packages(){ $('#package-title').textContent=P[platform].name+' · '+S[service]; $('#package-bonus').hidden=mode!=='package';$('#bonus-title').textContent=platform==='youtube'?'Бэлэн багц бүрт +300 сувгийн захиалагч':'Бэлэн багц бүрт +300 дагагч'; $('#packages').hidden=mode!=='package';if(mode!=='package'){calculator();return;}$('#calculator').hidden=true; $('#packages').innerHTML=current().map((p,i)=>{let [key,qty]=Object.entries(p.items)[0];return '<button class="package '+(i===index?'selected':'')+'" data-package="'+i+'" aria-pressed="'+(i===index)+'"><div class="package-top"><strong>'+names[i]+'</strong><span>'+ (i===1?'<span class="recommend">Санал болгох</span>':'')+'<span class="radio" style="display:inline-grid;vertical-align:middle"></span></span></div><div class="pack-count">'+F(qty)+'<span>'+S[key]+'</span></div><div class="features">'+Object.entries(p.items).map(([k,n])=>'<div><b>✓</b> '+F(n)+' '+S[k].toLowerCase()+'</div>').join('')+'</div><div class="price-area"><span class="price">'+M(p.price)+'</span>'+(promo?'<span class="old">'+M(p.base*2)+'</span><span class="discount">-50%</span>':'')+'</div><span class="package-cta">Захиалах</span></button>'}).join('');}
function updateMinimum(){
 const price=currentPack().price, short=Math.max(0,MIN_ORDER-price);
 const message=short?'Захиалгын доод дүн '+M(MIN_ORDER)+'. '+M(short)+'-өөр нэмэгдүүлнэ үү.':'Захиалгын доод дүн '+M(MIN_ORDER)+'.';
 const calc=$('#calc-minimum'), order=$('#order-minimum'), custom=$('#custom-order'), submit=$('#order-submit');
 if(calc){calc.textContent=message;calc.classList.toggle('minimum-short',short>0);}
 if(order){order.textContent=message;order.classList.toggle('minimum-short',short>0);}
 if(custom)custom.disabled=mode==='custom'&&short>0;
 if(submit)submit.disabled=short>0;
}
function updateSummary(){const p=currentPack();
 $('#summary-head').innerHTML='<h3>Захиалгын дүн</h3><p>'+(mode==='custom'?'Өөрөө тохируулсан тоо хэмжээ':'Сонгосон багцын мэдээлэл')+'</p><div class="summary-platform">'+icon(platform)+'<div><strong>'+P[platform].name+'</strong><small>'+S[service]+' · '+(mode==='custom'?'Тоо ширхэгээр':names[index])+'</small></div></div>';
 $('#summary-totals').innerHTML=Object.entries(p.items).map(([k,n])=>'<div class="line-item"><span>'+S[k]+'</span><strong>'+F(n)+'</strong></div>').join('')+(bonusForOrder()?'<div class="summary-bonus"><span>🎁 '+S[bonusForOrder().kind]+'ийн урамшуулал</span><strong>+300 · 0₮</strong></div>':'')+(mode==='custom'?'<div class="line-item"><span>Нэгжийн үнэ</span><strong>'+M(unitPrice())+'</strong></div>':'')+(promo?'<div class="line-item"><span>Үндсэн үнэ</span><span style="text-decoration:line-through">'+M(p.base*2)+'</span></div><div class="line-item saving"><span>Хэмнэлт (50%)</span><strong style="color:#caff40">−'+M(p.base)+'</strong></div>':'')+'<div class="total"><small>Нийт дүн</small><strong aria-live="polite">'+M(p.price)+'</strong></div><p style="margin-top:16px">Хүсэлт хадгалсны дараа төлбөрийн мэдээлэл харагдана.</p>';
 updateMinimum();
}
function target(k){return k==='followers'?'profile':k==='subscribers'?'channel':'content'}
function requiredTargets(){const types=Object.keys(currentPack().items).map(target);const b=bonusForOrder();if(b)types.push(target(b.kind));return [...new Set(types)];}
function renderPlatformNotice(){
 const types=requiredTargets(),profile=types.includes('profile'),content=types.includes('content'),channel=types.includes('channel'),isComment=Object.hasOwn(currentPack().items,'comments');
 let notes=[];
 if(platform==='instagram'){
   if(profile)notes.push('Instagram профайлаа нийтэд нээлттэй (Public) байлгаарай. Дээд талын хэрэглэгчийн нэрийг @ тэмдэггүй хуулж оруулж болно.');
   if(content)notes.push('Лайк авах нийтлэл эсвэл Reels-ийн шууд холбоосыг хуулж оруулна уу. Нийтлэл нийтэд харагдах ёстой.');
   notes.push('Хянан шалгах болон аюулгүй байдлын тохиргоог унтраах шаардлагагүй.');
 }else if(platform==='facebook'){
   if(profile)notes.push('Дагагч авах хуудас эсвэл профайл нь нийтэд харагдах боломжтой эсэхийг шалгаарай. Шууд холбоосоо хуулна уу.');
   if(content)notes.push('Үйлчилгээ авах нийтлэлийн харагдах байдлыг «Нийтэд нээлттэй» (Public) болгож, тухайн нийтлэлийн шууд холбоосыг ашиглаарай.');
 }else if(platform==='tiktok'){
   if(profile)notes.push('TikTok профайл нийтэд нээлттэй (Public) байх шаардлагатай. Профайлын холбоос эсвэл хэрэглэгчийн нэрээ оруулна уу.');
   if(content)notes.push('Тухайн бичлэгийг нийтэд (Everyone) харагдахаар нийтэлсэн эсэхийг шалгаад, бичлэгийн шууд холбоосоо хуулна уу.');
 }else if(platform==='youtube'){
   if(content)notes.push('YouTube бичлэгийн харагдах байдал «Нийтэд нээлттэй» (Public) байх ёстой. Бичлэгийн шууд холбоосыг хуулж оруулна уу.');
   if(isComment)notes.push('Сэтгэгдэл авах бичлэг дээр сэтгэгдэл үлдээх боломж нээлттэй эсэхийг шалгаарай.');
   if(channel)notes.push('300 сувгийн захиалагчийн урамшуулал авахын тулд сувгийн холбоос эсвэл @хэрэглэгчийн нэрээ оруулна уу.');
 }
 $('#platform-notice').innerHTML='<div class="notice-head"><span class="notice-icon" aria-hidden="true">!</span><strong>'+P[platform].name+' · Анхаарах зүйлс</strong></div><ul>'+notes.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul>';
}

function fieldInfo(k){const n=P[platform].name;if(k==='channel')return {label:'300 сувгийн захиалагчийн урамшуулал − YouTube сувгийн холбоос',placeholder:'https://www.youtube.com/@username',hint:'Сувгийн шууд холбоос эсвэл @хэрэглэгчийн нэр оруулна.'};if(k==='profile') return {label:(bonusForOrder()&&!currentPack().items.followers?'300 дагагчийн урамшуулал авах − ':'Дагагч авах − ')+n+' '+(platform==='facebook'?'хуудас эсвэл профайлын':'профайлын')+' холбоос',placeholder:platform==='facebook'?'https://www.facebook.com/username':platform==='instagram'?'https://www.instagram.com/username/':'https://www.tiktok.com/@username',hint:'Нийтэд нээлттэй профайлын холбоос эсвэл хэрэглэгчийн нэр оруулна.'}; const youtube=platform==='youtube';return {label:(service==='combo'?'Лайк':S[service])+' авах − '+n+' '+(youtube?'бичлэгийн':platform==='tiktok'?'бичлэгийн':'нийтлэлийн')+' холбоос',placeholder:youtube?'https://www.youtube.com/watch?v=...':platform==='instagram'?'https://www.instagram.com/p/.../':platform==='tiktok'?'https://www.tiktok.com/@username/video/...':'https://www.facebook.com/.../posts/...',hint:'Үйлчилгээ авах '+(youtube||platform==='tiktok'?'бичлэгийн':'нийтлэлийн')+' шууд холбоосыг хуулж оруулна.'};}
function fields(){const types=requiredTargets();$('#fields').innerHTML=types.map(k=>{let d=fieldInfo(k);return '<div class="target-field"><label for="target-'+k+'">'+d.label+'</label><div class="input-wrap"><span>↗</span><input id="target-'+k+'" data-target="'+k+'" value="'+esc(values[k]||'')+'" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="'+d.placeholder+'" required></div><div class="hint" id="hint-'+k+'">'+d.hint+'</div><div id="preview-'+k+'"></div></div>'}).join('');validations={};types.forEach(k=>{if(values[k])verify(k,values[k]);});}
function invalid(message){return{ok:false,message};}
function validate(p,type,raw){let text=raw.trim();if(!text)return invalid('Холбоос оруулна уу.');if(['profile','channel'].includes(type)&&/^@?[\w.-]+$/.test(text)&&!text.includes('://')){const handle=text.replace(/^@/,'');text='https://www.'+(p==='facebook'?'facebook.com/':p==='instagram'?'instagram.com/':p==='youtube'?'youtube.com/@':'tiktok.com/@')+handle;}
if(!/^https?:\/\//i.test(text))text='https://'+text;let u;try{u=new URL(text)}catch{return invalid('Холбоосын бүтэц буруу байна.');}
if(!['https:','http:'].includes(u.protocol)||u.username||u.password||u.port)return invalid('Зөвхөн сошиал сувгийн шууд холбоос оруулна уу.');
let host=u.hostname.toLowerCase().replace(/^www\./,'').replace(/\.$/,''); let path=u.pathname.split('/').filter(Boolean), first=path[0]||'', f=first.toLowerCase(), isProfile=false,isContent=false,isChannel=false, label='', videoId='', embed='';
const hosts={facebook:['facebook.com','m.facebook.com','web.facebook.com'],instagram:['instagram.com'],tiktok:['tiktok.com','m.tiktok.com'],youtube:['youtube.com','m.youtube.com','youtu.be']};if(!hosts[p].includes(host))return invalid(P[p].name+'-ийн холбоос оруулна уу. Богиносгосон холбоос биш, шууд холбоос ашиглаарай.');
if(p==='instagram'){isContent=['p','reel','reels','tv'].includes(f)&&/^[\w-]+$/.test(path[1]||'');isProfile=path.length===1&&!['p','reel','reels','tv','stories','explore','accounts','direct'].includes(f)&&/^[\w.]+$/.test(first);label=isProfile?'@'+first:isContent?'Нийтлэл · '+path[1]:'';}
if(p==='facebook'){isContent=path.some(x=>['posts','videos','reel','reels','permalink.php','story.php','photo.php','photos','watch','video.php'].includes(x.toLowerCase()))||(f==='share'&&['p','v','r'].includes(path[1]||''))||(f==='share.php'&&u.searchParams.has('u'));isProfile=!isContent&&((f==='profile.php'&&!!u.searchParams.get('id'))||(['pages','people'].includes(f)&&path.length>=2)||(f!=='share'&&path.length===1&&!['home.php','login','help','settings','groups','marketplace','watch','events','stories','notifications','me','search'].includes(f)&&/^[\w.]+$/.test(first)));label=isProfile?(f==='profile.php'?'Профайл · '+u.searchParams.get('id'):first==='pages'||first==='people'?decodeSafe(path[1]):decodeSafe(first)):isContent?'Facebook нийтлэл':'';}
if(p==='tiktok'){isProfile=path.length===1&&/^@[\w.]+$/.test(first);isContent=/^@[\w.]+$/.test(first)&&['video','photo'].includes(path[1])&&/^\d+$/.test(path[2]||'');label=isProfile?first:isContent?first+' · Бичлэг':'';if(isContent&&path[1]==='video')embed='https://www.tiktok.com/player/v1/'+path[2];}
if(p==='youtube'){videoId=host==='youtu.be'?first:f==='watch'?u.searchParams.get('v')||'':['shorts','live','embed'].includes(f)?path[1]||'':'';isContent=/^[\w-]{11}$/.test(videoId);isChannel=host!=='youtu.be'&&((first.startsWith('@')&&first.length>1&&path.length===1)||(['channel','c','user'].includes(f)&&path.length===2&&Boolean(path[1])));label=isChannel?(first.startsWith('@')?decodeSafe(first):'Суваг · '+decodeSafe(path[1])):'Бичлэг · '+videoId;}
if(type==='profile'&&!isProfile)return invalid('Энэ нь профайл эсвэл хуудасны шууд холбоос биш байна. Дагагч авах хаягаа оруулна уу.');
if(type==='channel'&&!isChannel)return invalid('YouTube сувгийн шууд холбоос эсвэл @хэрэглэгчийн нэрийг оруулна уу.');
if(type==='content'&&!isContent)return invalid('Тухайн нийтлэл эсвэл бичлэгийн шууд холбоосыг оруулна уу.');
u.protocol='https:';u.hash='';const url=u.href;return{ok:true,url,label,thumbnail:p==='youtube'&&isContent?'https://i.ytimg.com/vi/'+videoId+'/hqdefault.jpg':'',embed};}
function decodeSafe(v){try{return decodeURIComponent(v)}catch{return v}}
function verify(type,value){values[type]=value;const r=validate(platform,type,value);validations[type]=r;const hint=$('#hint-'+type),prev=$('#preview-'+type);if(!value.trim()){hint.className='hint';hint.textContent=fieldInfo(type).hint;prev.innerHTML='';return false;}hint.className='hint '+(r.ok?'':'error');hint.textContent=r.ok?'Холбоосын бүтэц тохирч байна. Нийтэд нээлттэй эсэхийг нягтлаарай.':r.message;
prev.innerHTML=r.ok?'<div class="preview">'+(r.thumbnail?'<img src="'+esc(r.thumbnail)+'" alt="YouTube бичлэгийн нүүр зураг" referrerpolicy="no-referrer" loading="lazy">':icon(platform))+'<div class="preview-info"><strong>'+esc(r.label)+'</strong><small>'+(r.thumbnail?'Бичлэгийн нүүр зураг':'Хаягийн мэдээлэл · зураг баталгаажаагүй')+'</small></div><a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">Нээж шалгах</a></div>':'';
const img=prev.querySelector('img');if(img)img.addEventListener('error',()=>{img.outerHTML=icon(platform);prev.querySelector('small').textContent='Нүүр зураг ачаалагдсангүй';},{once:true});return r.ok;}
function render(){platforms();modes();tabs();packages();fields();updateSummary();}
function changeSelection(p,s){if(p!==platform){values={};validations={};}platform=p;service=s;index=0;packageAdjustment=null;render();}
$('#platforms').addEventListener('click',e=>{const b=e.target.closest('[data-platform]');if(b){const p=b.dataset.platform;if(p!==platform)changeSelection(p,(mode==='custom'?P[p].services.filter(s=>s!=='combo'):P[p].services)[0]);}});
$('#service-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-service]');if(b&&b.dataset.service!==service)changeSelection(platform,b.dataset.service);});
$('#packages').addEventListener('click',e=>{const b=e.target.closest('[data-package]');if(b){index=Number(b.dataset.package);packages();openOrder('[data-package="'+index+'"]');}});
$('#mode-package').addEventListener('click',()=>setMode('package'));
$('#mode-custom').addEventListener('click',()=>setMode('custom'));
$('#calculator').addEventListener('input',e=>{if(e.target.id==='qty-range')setQuantity(e.target.value,'range');if(e.target.id==='qty-number'&&e.target.value!=='')setQuantity(e.target.value,'number');});
$('#calculator').addEventListener('change',e=>{if(e.target.id==='qty-number')setQuantity(e.target.value,'commit');});
$('#calculator').addEventListener('click',e=>{const b=e.target.closest('[data-qty]');if(b)setQuantity(b.dataset.qty,'quick');if(e.target.id==='qty-minus')setQuantity(quantity()-Math.max(1,quantityLimits[service][0]),'button');if(e.target.id==='qty-plus')setQuantity(quantity()+Math.max(1,quantityLimits[service][0]),'button');if(e.target.closest('#custom-order'))openOrder('#custom-order');});
$('#package-sizing').addEventListener('input',e=>{const t=e.target;if(t.matches('[data-pack-range]'))setPackageQuantity(t.dataset.packRange,t.value,'range');if(t.matches('[data-pack-number]')&&t.value!=='')setPackageQuantity(t.dataset.packNumber,t.value,'number');});
$('#package-sizing').addEventListener('change',e=>{const t=e.target;if(t.matches('[data-pack-number]'))setPackageQuantity(t.dataset.packNumber,t.value,'commit');});
$('#package-sizing').addEventListener('click',e=>{const b=e.target.closest('[data-pack-step]');if(!b)return;const k=b.dataset.packStep,step=quantityLimits[k][0];setPackageQuantity(k,currentPack().items[k]+Number(b.dataset.direction)*step,'button');});
const orderDialog=$('#order-dialog');
let returnFocusTo=null;
function openOrder(selector){if(mode==='custom'&&currentPack().price<MIN_ORDER){toast('Захиалгын доод дүн '+M(MIN_ORDER)+' байна.');return;}returnFocusTo=selector;packageAdjustment=mode==='package'?{key:packageKey(),items:{...current()[index].items}}:null;fields();renderPlatformNotice();renderPackageSizing();updateSummary();$('#order-modal-subtitle').textContent=P[platform].name+' · '+S[service]+' · '+(mode==='custom'?'Тоо ширхэгээр':names[index]);document.body.classList.add('modal-open');orderDialog.showModal();}
$('#close-order').addEventListener('click',()=>orderDialog.close());
orderDialog.addEventListener('click',e=>{if(e.target===orderDialog)orderDialog.close();});
orderDialog.addEventListener('close',()=>{document.body.classList.remove('modal-open');if(!$('#dialog').open&&returnFocusTo)document.querySelector(returnFocusTo)?.focus({preventScroll:true});});
$('#fields').addEventListener('input' ,e=>{if(e.target.matches('[data-target]'))verify(e.target.dataset.target,e.target.value);});
const key='dagaltsya-drafts-v1';
function getDrafts(){try{const r=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(r)?r:[]}catch{return[]}}
function saveDrafts(r){try{localStorage.setItem(key,JSON.stringify(r));return true}catch{return false}}
const dialog=$('#dialog');
let activePayment=null;
function openDialog(title,html){
 activePayment=null;$('#dialog-title').textContent=title;$('#dialog-body').innerHTML=html;
 dialog.classList.toggle('payment-dialog',false);
 if(!dialog.open)dialog.showModal();
}
$('#close-dialog').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
dialog.addEventListener('close',()=>{if(!dialog.open)activePayment=null;});
function makeOrderId(drafts){
 const used=new Set(drafts.map(d=>String(d.id).slice(-4)));
 let n;do{n=String(crypto.getRandomValues(new Uint32Array(1))[0]%100000000).padStart(8,'0');}while(used.has(n.slice(-4)));
 return 'DG-'+n;
}
function hasPayment(d){return Number.isFinite(d.paymentExpiresAt)&&/^\d{4}$/.test(d.paymentReference||'');}
function paymentRemaining(d,now=Date.now()){return Math.max(0,Math.ceil((d.paymentExpiresAt-now)/1000));}
function paymentStatus(d){return !hasPayment(d)?'Хадгалсан хүсэлт':paymentRemaining(d)>0?'Төлбөр хүлээгдэж байна':'Төлбөрийн хугацаа дууссан';}
function draftHTML(d,options={}){
 const showPay=hasPayment(d)&&!options.hidePayment;
 const legacyPay=!hasPayment(d)&&d.price>=MIN_ORDER&&!options.hidePayment;
 return '<div class="draft"><strong>'+esc(d.id)+' · '+esc(d.platform)+' '+esc(d.service)+'</strong><p>'+esc(d.created)+' · '+M(d.price)+'</p>'+
 (hasPayment(d)?'<div class="draft-payment-status" data-payment-expiry="'+d.paymentExpiresAt+'">'+esc(paymentStatus(d))+'</div>':'')+
 Object.entries(d.items).map(([k,v])=>'<p>'+esc(S[k])+' — '+F(v)+'</p>').join('')+
 (d.bonus?'<p>🎁 '+esc(S[d.bonus.kind])+'ийн урамшуулал — '+F(d.bonus.quantity)+' (0₮)</p>':'')+
 Object.entries(d.links).map(([k,v])=>'<p><a style="color:#6049d9;text-decoration:underline" href="'+esc(v)+'" rel="noopener noreferrer" target="_blank">'+esc(v)+'</a></p>').join('')+
 '<div class="draft-actions">'+(showPay?'<button data-pay-order="'+esc(d.id)+'">Төлбөрийн мэдээлэл</button>':legacyPay?'<button data-pay-order="'+esc(d.id)+'">Төлбөрийн мэдээлэл үүсгэх</button>':'')+
 '<button data-copy="'+esc(d.id)+'">Мэдээлэл хуулах</button><button class="delete" data-delete="'+esc(d.id)+'">Устгах</button></div></div>';
}
function paymentHTML(d){
 return '<section class="payment-card" aria-label="Төлбөрийн мэдээлэл">'+
 '<div class="payment-top"><div class="payment-status"><i aria-hidden="true"></i><span id="payment-status-text">Төлбөр хүлээгдэж байна</span></div><span class="payment-order-id">'+esc(d.id)+'</span></div>'+
 '<div class="payment-clock"><div><small>Төлбөрийн үлдсэн хугацаа</small><strong id="payment-countdown" aria-label="Төлбөрийн үлдсэн хугацаа">05:00</strong></div><div class="payment-clock-icon" aria-hidden="true">◷</div></div>'+
 '<div class="payment-progress"><div id="payment-progress-fill"></div></div>'+
 '<div class="payment-bank-details" id="payment-bank-details"><div class="bank-heading"><img src="khan-bank-logo.png" alt="ХААН Банкны лого" width="64" height="64"><div><strong>KHAN BANK</strong><small>Дансны мэдээлэл</small></div></div>'+
 '<div class="payment-detail"><div><small>Дансны дугаар (IBAN)</small><strong class="bank-account">MN48000500 5305716976</strong></div><button class="payment-copy" data-payment-copy="account" type="button">Хуулах</button></div>'+
 '<div class="payment-detail ref-detail"><div><small>Гүйлгээний утга</small><strong class="payment-reference">'+esc(d.paymentReference)+'</strong></div><button class="payment-copy" data-payment-copy="reference" type="button">Хуулах</button></div>'+
 '<div class="payment-detail payment-amount"><div><small>Шилжүүлэх дүн</small><strong>'+M(d.price)+'</strong></div><button class="payment-copy" data-payment-copy="amount" type="button">Хуулах</button></div>'+
 '<p class="payment-instruction">Гүйлгээний утга хэсэгт захиалгын дугаарын сүүлийн 4 цифрийг яг хэвээр нь бичнэ.</p></div>'+
 '<p class="payment-expired-message" id="payment-expired-message" hidden>Төлбөрийн хугацаа дууссан. Гүйлгээ хийгээгүй бол шинэ хүсэлт үүсгээрэй. Өмнө нь гүйлгээ хийсэн бол дахин шилжүүлэх хэрэггүй.</p>'+
 '</section>';
}
function showPayment(d,title='Хүсэлт хадгалагдлаа',saved=true){
 openDialog(title,paymentHTML(d)+'<p class="dialog-note payment-limit-note">'+(saved?'Хүсэлт энэ төхөөрөмжид хадгалагдсан.':'Энэ төхөөрөмжид хүсэлтийг хадгалж чадсангүй. Цонхыг хаавал мэдээлэл алдагдаж болзошгүй.')+' Банкны төлбөр баталгаажуулах болон гүйцэтгэлийн систем хараахан холбогдоогүй тул бодит гүйлгээ хийхгүй байгаарай.</p>'+
 '<details class="payment-order-details"><summary>Захиалгын дэлгэрэнгүй</summary>'+draftHTML(d,{hidePayment:true})+'</details>');
 dialog.classList.add('payment-dialog');activePayment=d;tickPayment();
}
function tickPayment(){
 document.querySelectorAll('[data-payment-expiry]').forEach(el=>{
  el.textContent=Number(el.dataset.paymentExpiry)>Date.now()?'Төлбөр хүлээгдэж байна':'Төлбөрийн хугацаа дууссан';
 });
 if(!activePayment||!dialog.open)return;
 const seconds=paymentRemaining(activePayment),expired=seconds===0;
 const t=$('#payment-countdown');if(!t)return;
 t.textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
 $('#payment-progress-fill').style.width=(seconds/300*100)+'%';
 $('#payment-status-text').textContent=expired?'Төлбөрийн хугацаа дууссан':'Төлбөр хүлээгдэж байна';
 $('.payment-card').classList.toggle('payment-expired',expired);
 $('#payment-bank-details').hidden=false;$('#payment-expired-message').hidden=!expired;
 document.querySelectorAll('[data-payment-copy]').forEach(button=>{button.disabled=expired;});
 const instruction=$('.payment-instruction');if(instruction)instruction.hidden=expired;
}
function showHistory(){
 const drafts=getDrafts();openDialog('Миний захиалга','<p class="dialog-note">Эдгээр нь тухайн төхөөрөмжид хадгалсан хүсэлтүүд. Төлбөр, гүйцэтгэл хараахан баталгаажаагүй.</p>'+(drafts.length?drafts.map(d=>draftHTML(d)).join(''):'<p>Хадгалсан захиалгын хүсэлт байхгүй байна.</p>'));
}
$('#history-btn').addEventListener('click',showHistory);$('#footer-history').addEventListener('click',showHistory);
$('#order-form').addEventListener('submit',e=>{
 e.preventDefault();const pack=currentPack();if(pack.price<MIN_ORDER){updateMinimum();toast('Захиалгын доод дүн '+M(MIN_ORDER)+' байна.');return;}
 const types=requiredTargets(),links={};for(const t of types){const el=$('#target-'+t);if(!verify(t,el.value)){el.focus();return;}links[t]=validations[t].url;}
 const drafts=getDrafts(),id=makeOrderId(drafts),now=Date.now();
 const draft={id,created:new Date(now).toLocaleDateString('mn-MN'),createdAt:now,mode,platform:P[platform].name,service:S[service],items:pack.items,bonus:bonusForOrder(),links,price:pack.price,paymentReference:id.slice(-4),paymentExpiresAt:now+PAYMENT_WINDOW};
 const saved=saveDrafts([draft,...drafts].slice(0,100));orderDialog.close();
 showPayment(draft,saved?'Хүсэлт хадгалагдлаа':'Хүсэлт бэлэн',saved);
});
$('#dialog-body').addEventListener('click',async e=>{
 const paymentCopy=e.target.closest('[data-payment-copy]'),pay=e.target.closest('[data-pay-order]'),copy=e.target.closest('[data-copy]'),del=e.target.closest('[data-delete]');
 if(paymentCopy&&activePayment&&paymentRemaining(activePayment)>0){
  const vals={account:BANK_IBAN,reference:activePayment.paymentReference,amount:String(activePayment.price)};
  try{await navigator.clipboard.writeText(vals[paymentCopy.dataset.paymentCopy]);paymentCopy.textContent='Хуулсан';setTimeout(()=>{paymentCopy.textContent='Хуулах'},1800);}catch{toast('Автоматаар хуулах боломжгүй байна.');}
  return;
 }
 if(pay){
  const drafts=getDrafts(),d=drafts.find(d=>d.id===pay.dataset.payOrder);if(!d)return;
  if(hasPayment(d)){showPayment(d,'Төлбөрийн мэдээлэл');return;}
  if(d.price<MIN_ORDER){toast('Захиалгын доод дүн '+M(MIN_ORDER)+' байна.');return;}
  const id=makeOrderId(drafts),updated={...d,id,previousId:d.id,paymentReference:id.slice(-4),paymentExpiresAt:Date.now()+PAYMENT_WINDOW};
  const saved=saveDrafts(drafts.map(item=>item.id===d.id?updated:item));showPayment(updated,'Төлбөрийн мэдээлэл',saved);return;
 }
 if(del){saveDrafts(getDrafts().filter(d=>d.id!==del.dataset.delete));showHistory();return;}
 if(copy){
  const d=getDrafts().find(d=>d.id===copy.dataset.copy);if(!d){toast('Хуулах хүсэлт хадгалагдаагүй байна.');return;}
  let txt=d.id+' — '+d.platform+' '+d.service+'\n'+Object.entries(d.items).map(([k,n])=>S[k]+': '+F(n)).join('\n')+(d.bonus?'\nУрамшуулал: +'+F(d.bonus.quantity)+' '+S[d.bonus.kind]:'')+'\n'+Object.values(d.links).join('\n')+'\nНийт: '+M(d.price)+(hasPayment(d)?'\nГүйлгээний утга: '+d.paymentReference:'');
  try{await navigator.clipboard.writeText(txt);toast('Мэдээлэл хуулагдлаа.')}catch{toast('Автоматаар хуулах боломжгүй байна.')}
 }
});
let toastTimer;function toast(t){const n=$('#toast');n.textContent=t;n.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>n.classList.remove('show'),2400);}
function tick(){let ms=Math.max(0,deadline-Date.now()),d=Math.floor(ms/86400000),h=Math.floor(ms/3600000)%24,m=Math.floor(ms/60000)%60,s=Math.floor(ms/1000)%60;$('#timer').textContent=ms?d+' өдөр '+[h,m,s].map(n=>String(n).padStart(2,'0')).join(':'):'';if(!ms){$('#offer-text').textContent='Сошиал өсөлтийн үйлчилгээ';$('.offerdate').hidden=true;$('.sale-chip').hidden=true;$('.art-status').textContent='Багц';if(promo){promo=false;packages();updateSummary();}}}
// Integration hook: call with an actual, verified unique-customer count for today.
function paintCount(n){const e=$('#activity-count');if(e.textContent===String(n))return;e.textContent=String(n);e.classList.remove('pulse');void e.offsetWidth;e.classList.add('pulse');}
window.dagaltsyaSetOrderCount=(count)=>{
  if(count===null){paintCount('—');$('.activity-unit').hidden=true;$('.activity-indicator').hidden=true;return true;}
  if(!Number.isSafeInteger(count)||count<0)return false;
  paintCount(F(count));$('.activity-unit').hidden=false;$('.activity-indicator').hidden=false;return true;
};
render();tick();setInterval(()=>{tick();tickPayment();},1000);
