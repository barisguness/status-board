(function(){var app=document.getElementById('app'),RAW=null,AWAY=0,MON=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
var NOKEY='Anahtar bu telefonda yok. Ana ekrandaki simgeden açtıysan: simgeyi sil, bilgisayardaki QR\'ı Safari\'de aç ve başka yere dokunmadan Paylaş > Ana Ekrana Ekle.',
NONET='Sayfa indirilemedi: internet bağlantını kontrol et ve biraz sonra yeniden aç.',
BADKEY='Anahtar bu sayfaya uymuyor. Bilgisayarda QR\'ı yeniden göster ve tara; ana ekrandaki simgeyi silip yeniden ekle.',
OFF='İnternet yok; gösterilen sayfa bu telefondaki son kopya.',
BOARD='Bu sayfa artık sadece Board uygulamasının Stock sekmesinde açılıyor. Bu simgeyi silebilirsin.';
function get(n){try{return localStorage.getItem(n);}catch(e){return null;}}
function put(n,v){try{localStorage.setItem(n,v);}catch(e){}}
function b64(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}
function hashKey(){var m=location.hash.match(/(?:^#|&)k=([A-Za-z0-9_-]{43})/);return m?m[1]:null;}
function key(){var k=hashKey();if(k){put('sbk',k);return k;}return get('sbk');}
function say(t){app.textContent='';var p=document.createElement('p');p.style.cssText='padding:40px 16px;margin:0';p.textContent=t;app.appendChild(p);}
function fetchRaw(){return fetch('data.enc',{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('http '+r.status);return r.text();}).then(function(t){return t.trim();});}
function unlock(raw,k){return crypto.subtle.importKey('raw',b64(k),'AES-GCM',false,['decrypt']).then(function(ck){var u=b64(raw);
return crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},ck,u.slice(12));}).then(function(p){return new TextDecoder().decode(p);});}
function kref(v){var u;try{u=new URL(v,location.href);}catch(e){return true;}return /(?:^#|&)k=/.test(u.hash);}
function clean(h){var t=document.createElement('template');t.innerHTML=h;var f=t.content;
f.querySelectorAll('script,meta,base,form,iframe,frame,object,embed,link,svg,math').forEach(function(e){e.remove();});
f.querySelectorAll('*').forEach(function(e){for(var i=e.attributes.length-1;i>=0;i--){var a=e.attributes[i],n=a.name.toLowerCase(),h=n==='href'||n==='xlink:href';
if(n.slice(0,2)==='on'||n==='srcset'||n==='ping'||((h||n==='src'||n==='action'||n==='formaction')&&!/^(https?:|#)/i.test(a.value.trim()))||(h&&kref(a.value)))e.removeAttribute(a.name);}
if(e.tagName==='A'&&e.getAttribute('target'))e.setAttribute('rel','noopener noreferrer');});return f;}
function built(){var e=app.querySelector('[data-built]'),t=e?Date.parse(e.getAttribute('data-built')):NaN;if(!isNaN(t))return t;
var m=(app.textContent||'').match(/Güncellendi (\d{1,2}) (\S+) (\d{4}), (\d\d):(\d\d)/),i=m?MON.indexOf(m[2]):-1;
return i<0?null:new Date(+m[3],i,+m[1],+m[4],+m[5]).getTime();}
function two(n){return(n<10?'0':'')+n;}
function age(note){var o=document.getElementById('sb-age');if(o)o.remove();var t=built(),h=t?(Date.now()-t)/3600000:0,txt='',red=t&&h>20;
if(red)txt='Bu sayfa '+(h<48?Math.floor(h)+' saattir':Math.floor(h/24)+' gündür')+' güncellenmedi (son: '+new Date(t).getDate()+' '+MON[new Date(t).getMonth()]+' '+two(new Date(t).getHours())+':'+two(new Date(t).getMinutes())+'). Bilgisayar kapalı ya da sistem durmuş olabilir; kartlara ve Kontrol sekmesindeki yeşil işaretlere güvenme.';
if(note)txt=note+(txt?' '+txt:'');if(!txt)return;var b=document.createElement('div');b.id='sb-age';b.setAttribute('role','alert');
b.style.cssText='background:'+(red?'#b3261e':'#8a5a00')+';color:#fff;padding:10px 14px;margin:0 0 8px;font-weight:600;line-height:1.35';b.textContent=txt;
var m=app.querySelector('main')||app;m.insertBefore(b,m.firstChild);}
function show(h,note){var y=window.scrollY||0,tab=null;try{tab=sessionStorage.getItem('tab');}catch(e){}
app.textContent='';app.appendChild(clean(h));var t=tab&&document.getElementById(tab);if(t)t.checked=true;age(note);window.scrollTo(0,y);}
function load(k){var net=true;return fetchRaw().catch(function(){net=false;return get('sbd');}).then(function(raw){
if(!raw){say(NONET);return;}return unlock(raw,k).then(function(h){RAW=raw;if(net)put('sbd',raw);show(h,net?'':OFF);},function(){say(BADKEY);});});}
function soft(k){fetchRaw().then(function(raw){if(raw===RAW){age();return;}return unlock(raw,k).then(function(h){RAW=raw;put('sbd',raw);show(h);},function(){say(BADKEY);});},function(){age(OFF);});}
app.addEventListener('change',function(e){if(e.target&&e.target.name==='t')try{sessionStorage.setItem('tab',e.target.id);}catch(x){}});
app.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('a[href^="#"]'):null;if(!a)return;var id=a.getAttribute('href').slice(1);
if(!id||/(^|&)k=/.test(id))return;var t=document.getElementById(id);if(!t)return;e.preventDefault();if(t.tagName==='DETAILS')t.open=true;t.scrollIntoView({behavior:'smooth',block:'start'});});
window.addEventListener('hashchange',function(){var h=hashKey();if(h&&h!==RAWKEY){RAWKEY=h;put('sbk',h);load(h);}});
document.addEventListener('visibilitychange',function(){if(document.hidden){AWAY=Date.now();return;}var k=key();
if(k&&AWAY&&Date.now()-AWAY>300000){if(RAW)soft(k);else load(k);}else if(RAW)age();});
if(window.top===window.self){say(BOARD);return;}
var RAWKEY=key();if(!RAWKEY){say(NOKEY);return;}load(RAWKEY);})();
