// Mặn, thời tiết bằng hình, âm lịch, tiết khí, dự tính ra hoa cho app Vườn Sầu Riêng.
// Cách ghép: xem HUONG-DAN.md
import{TK}from'./lich-am.js';
import{tinhHoa,dinhMan,MOC,NGAY}from'./ra-hoa.js';
import{lop,LOI,hopLe,gop,timTram,hetHan}from'./man.js';
import{canh,icon,loaiWMO,loaiMua,chuTroi}from'./troi.js';
import dongGoi from'../du-lieu/man.json'with{type:'json'};
import tinGoi from'../du-lieu/tin.json'with{type:'json'};

const E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const vn=(v,d=1)=>Number(v).toLocaleString('vi-VN',{minimumFractionDigits:d,maximumFractionDigits:d});
const p2=x=>String(x).padStart(2,'0'),ngayVN=s=>s.split('-').reverse().join('/');
const THU=['Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy','Chủ nhật'];
const g=(x,y)=>{const z=TK.tuJdn(x);return p2(z.d)+'/'+p2(z.m)+(y?'/'+z.y:'')};
const thang=(m,nh)=>'tháng '+({1:'Giêng',12:'Chạp'}[m]||m)+(nh?' nhuận':'');
const soJ=s=>{const[y,m,d]=s.split('-').map(Number);return TK.jdn(d,m,y)};
const url=u=>/^https:\/\//.test(u||'')?u:'';

export function taoNuocLich({kho='Anlac200289/vuon-sau-rieng-app',mo,veLai=()=>{},luu=localStorage,bayGio=()=>new Date(),lay=(u,o)=>fetch(u,o)}={}){
 const goc=`https://raw.githubusercontent.com/${kho}/main/du-lieu/`;
 const doc=(k,m)=>{try{return JSON.parse(luu.getItem(k))??m}catch{return m}},ghi=(k,v)=>{try{luu.setItem(k,JSON.stringify(v))}catch{}};
 const homNay=()=>{const d=bayGio();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
 let man=doc('nl_man',null),tin=doc('nl_tin',null),tram=doc('nl_tram',''),sg=0;
 const dat=()=>{if(!hopLe(man)||man.banTin[0].phat<dongGoi.banTin[0].phat)man=dongGoi;if(!tin?.tin||String(tin.capNhat)<String(tinGoi.capNhat))tin=tinGoi;return gop(man.banTin[0],tin.so)};
 let D=dat();
 const tim=()=>timTram(D,tram);

 // Tải số mới từ kho GitHub của app. Mất mạng thì dùng bản lưu trong máy, chưa có nữa thì dùng bản đóng gói.
 async function tai(){
  const t=Math.floor(Date.now()/3e5),f=async n=>{try{const r=await lay(goc+n+'?t='+t,{cache:'no-store'});return r.ok?await r.json():null}catch{return null}};
  const[m,n]=await Promise.all([f('man.json'),f('tin.json')]);let co=false;
  if(hopLe(m)){man=m;ghi('nl_man',m);co=true}
  if(Array.isArray(n?.tin)){tin=n;ghi('nl_tin',n);co=true}
  if(co){D=dat();veLai()}
  return co}

 // ---- lịch ----
 function lich(){const n=soJ(homNay()),a=TK.am(n),t=TK.tiet(n),d0=TK.dau(n),n2=TK.sau(n);return{n,a,t,d0,n2,ten:TK.TEN[t][0],sau:TK.TEN[(t+1)%24][0]}}
 const trang=a=>{const p=(a.d-1)/29.53,k=Math.cos(2*Math.PI*p),rx=(38*Math.abs(k)).toFixed(1),ph=p<.5;
  return`<svg class="nl-trang" viewBox="0 0 96 96" role="img" aria-label="Hình trăng ngày ${a.d} âm lịch"><circle cx="48" cy="48" r="38" fill="#0e130b" stroke="#7d8a6e" stroke-width="2"/><path d="M48 10A38 38 0 0 ${ph?1:0} 48 86A${rx} 38 0 0 ${(k>0)===ph?0:1} 48 10Z" fill="#fbeebc"/></svg>`};
 const ramMung=(n,so)=>{const r=[];for(let x=n;r.length<so&&x<n+80;x++){const b=TK.am(x);if(b.d===1||b.d===15)r.push({x,ten:(b.d===1?'Mùng 1 ':'Rằm ')+thang(b.m,b.nhuan)})}return r};

 // ---- hai thẻ gọn cho mục Hôm nay ----
 function theMan(){
  const h=tim();
  if(!h)return`<div class="card"><p>Chọn trạm gần vườn để xem mặn dự báo so với ngưỡng 0,3‰ của sầu riêng.</p><button type="button" class="btn main" data-nl="mo:man">Chọn trạm</button></div>`;
  const cu=hetHan(D,h.t,homNay()),c=lop(h.t.db);
  return`<button type="button" class="card nl-the" data-nl="mo:man"><span class="nl-so n${cu?'x':c}">${vn(h.t.db)}‰</span><span><b>Dự báo tại ${E(h.t.ten)}</b><span class="soft">${E(h.s.ten)}, cao nhất kỳ ${E(D.moi&&h.t.moi?'bản tin '+ngayVN(D.moi.phat):D.kyDuBao)}</span></span></button>
  <div class="note ${cu?'warn':c===0?'':c===1?'warn':'bad'}">${cu?'Số này là của kỳ trước, đừng dựa vào để lấy nước. Đo tại cống trước.':LOI[c]}</div>`}
 function theLich(){
  const L=lich(),r=ramMung(L.n,1)[0],k=hoaLuu(),m=mocToi(k,L.n);
  return`<button type="button" class="card nl-the" data-nl="mo:lich">${trang(L.a)}<span><b>${L.a.d} ${thang(L.a.m,L.a.nhuan)} âm lịch</b><span class="soft">Tiết ${L.ten}, còn ${L.n2-L.n} ngày tới ${L.sau}</span><span class="soft">${r.x===L.n?'Hôm nay là '+r.ten.toLowerCase():r.ten+': '+g(r.x)}</span></span></button>
  <button type="button" class="card" data-nl="mo:hoa"><b>Dự tính ra hoa</b><span class="soft">${m||'Tính ngày xiết nước, mắt cua, xổ nhụy, cắt trái'}</span></button>`}

 // ---- thời tiết bằng hình, dùng dữ liệu FM của app (hours, days, có thêm code và day nếu đã xin) ----
 function theTroi(FM,ten=''){
  if(!FM?.hours?.length)return'';
  const d=bayGio(),h0=homNay(),gio=h0+'T'+p2(d.getHours())+':00',i=FM.hours.findIndex(h=>h.time===gio);if(i<0)return'';
  const dem=h=>h.day!=null?!h.day:+h.time.slice(11,13)<6||+h.time.slice(11,13)>=18,L=h=>h.code!=null?loaiWMO(h.code):loaiMua(h.rain,h.prob),N=FM.hours[i],l=L(N),dm=dem(N),hn=FM.days.find(x=>x.date===h0);
  return`<div class="nl-canh ${l}${dm?' dem':''}">${canh(l,dm)}<div class="nl-chu"><b>${Math.round(N.temp)}°</b><strong>${ten?E(ten)+', ':''}${chuTroi(l,dm)}</strong>${hn?`<span>Hôm nay ${Math.round(hn.tmin)}–${Math.round(hn.tmax)}°, khả năng mưa ${hn.prob}%</span>`:''}</div></div>
  <ol class="nl-gio">${FM.hours.slice(i,i+12).map(h=>`<li>${+h.time.slice(11,13)} giờ${icon(L(h),dem(h))}<b>${Math.round(h.temp)}°</b><span>${h.prob}%</span></li>`).join('')}</ol>`}
 function bayNgay(FM){
  const h0=homNay(),ds=(FM?.days||[]).filter(d=>d.date>=h0).slice(0,7);if(!ds.length)return'';
  const lo=Math.min(...ds.map(d=>d.tmin)),R=Math.max(...ds.map(d=>d.tmax))-lo||1;
  return`<ol class="nl-bay">${ds.map(d=>{const n=soJ(d.date),a=TK.am(n),x=(d.tmin-lo)/R*100,w=Math.max(6,(d.tmax-d.tmin)/R*100);
   return`<li><span><b>${d.date===h0?'Hôm nay':THU[n%7]}</b><small>${g(n)}</small><small>${a.d}/${a.m} âm</small></span>${icon(d.code!=null?loaiWMO(d.code):loaiMua(d.rain,d.prob))}<span class="u">${d.prob}%<small>${d.rain>0?vn(d.rain):0} mm</small></span><span class="t"><span>${Math.round(d.tmin)}°</span><i><u style="left:${x.toFixed(1)}%;width:${Math.min(w,100-x).toFixed(1)}%"></u></i><span>${Math.round(d.tmax)}°</span></span></li>`}).join('')}</ol>`}

 // ---- trang mặn ----
 const mt={'+':['u','Tăng','M11 19V4M5 10l6-6 6 6'],'-':['d','Giảm','M11 3v15M5 12l6 6 6-6'],'=':['','Ít đổi','M3 8h16M3 14h16']};
 const nBT=x=>{const[d,m]=x.split('/').map(Number),[y,pm]=D.phat.split('-').map(Number);return TK.jdn(d,m,m<pm?y+1:y)};
 const ngayDoc=s=>/\d\/\d/.test(s)?'cả kỳ':'ngày '+String(s).split(';').map(x=>x.split('-').map(n=>D.ngay.find(z=>z.startsWith(n+'/'))||n).join('–')).join(', ');
 function trangMan(){
  const h=tim(),s=D.song[sg]||D.song[0],n0=soJ(homNay()),cu=h&&hetHan(D,h.t,homNay()),c=h&&lop(h.t.db);
  const ds=[...s.tram.map(t=>({km:t.km,t})),...s.ranh.map(r=>({km:r.km,r}))].sort((a,b)=>b.km-a.km||(a.r?-1:1));
  return`<section><label>Trạm gần vườn<select data-nl-doi="tram"><option value="">Chọn trạm</option>${D.song.map(s=>`<optgroup label="${E(s.ten)}">${[...s.tram].sort((a,b)=>b.km-a.km).map(t=>{const k=s.ten+'|'+t.ten;return`<option value="${E(k)}"${k===tram?' selected':''}>${E(t.ten)} (${vn(t.db)}‰)</option>`}).join('')}</optgroup>`).join('')}</select></label>
  ${h?`<div class="nl-lon n${cu?'x':c}"><b>${vn(h.t.db)}‰</b><span>Cao nhất dự báo tại ${E(h.t.ten)}, ${E(h.s.ten)}${h.t.moi?'':h.t.cu?', số cũ':', '+E(ngayDoc(h.t.ngay))}</span></div><p>${cu?'Số này là của kỳ trước, đừng dựa vào để lấy nước. Đo tại cống trước.':LOI[c]}</p>`:''}
  ${D.moi?`<div class="note warn">Đang dùng số báo đăng theo bản tin ${ngayVN(D.moi.phat)}. ${D.moi.n} trạm có số mới, trạm còn lại vẫn là số cũ.</div>`:homNay()>D.tiep?`<div class="note warn">Bản tin này đã cũ. Bản mới dự kiến phát ngày ${ngayVN(D.tiep)}.</div>`:''}</section>
  <section><h2>Từng sông</h2><div class="chips" role="group" aria-label="Chọn sông">${D.song.map((r,i)=>`<button type="button" data-nl="song:${i}" aria-pressed="${r===s}">${E(r.ten)}</button>`).join('')}</div>
  ${s.xuThe?`<p class="soft">Xu thế từng ngày, so với ngày trước đó</p><div class="nl-xu">${s.xuThe.map((x,i)=>{const[k,t,p]=mt[x]||mt['='],n=nBT(D.ngay[i]),a=TK.am(n);return`<div class="${k}${n===n0?' h':''}"><svg viewBox="0 0 22 22" aria-hidden="true"><path d="${p}"/></svg><b>${E(D.ngay[i])}</b>${t}<small>${a.d}/${a.m} âm</small></div>`}).join('')}</div>`:''}
  <ol class="nl-song"><li class="dau">Thượng nguồn</li>${ds.map(d=>{if(d.r)return`<li class="r m${d.r.muc}"><span>${vn(d.r.km)} km</span><span><b>Ranh mặn ${d.r.muc}‰</b><small>${d.r.moi?'Số mới, báo đăng':E(d.r.noi)+'. Tuần qua sâu '+vn(d.r.kmTruoc)+' km'}</small></span></li>`;
   const t=d.t;return`<li${s.ten+'|'+t.ten===tram?' class="me"':''}><span>${vn(t.km,t.km%1?1:0)} km</span><span><b>${E(t.ten)}</b><small>${t.moi?'Số mới, báo đăng':t.cu?'Số cũ, bản tin '+ngayVN(D.phat).slice(0,5):'Cao nhất '+E(ngayDoc(t.ngay))}${t.do==null?'':'. Tuần qua đo '+vn(t.do)+'‰'}</small></span><span class="nl-so n${lop(t.db)}">${vn(t.db)}‰</span></li>`}).join('')}<li class="dau">Cửa sông, biển Đông</li></ol></section>
  ${(D.banDo||[]).length?`<section><h2>Bản đồ dự báo</h2>${D.banDo.map(b=>/^[\w.-]+$/.test(b.file)?`<figure class="nl-ban"><figcaption>${E(b.ten)}</figcaption><button type="button" data-nl="phong" aria-label="Phóng to hoặc thu nhỏ bản đồ"><img src="${E(goc+b.file)}" alt="${E(b.ten)}" loading="lazy"></button></figure>`:'').join('')}<p class="soft">Chạm vào bản đồ để phóng to.</p></section>`:''}
  ${tin.tin.length?`<section><h2>Tin mặn mới</h2>${tin.tin.slice(0,6).map(t=>`<div class="card"><b>${E(t.tieuDe)}</b><span>${E(t.tomTat)}</span><span class="soft">${/^\d{4}-\d\d-\d\d$/.test(t.ngay)?ngayVN(t.ngay)+', ':''}${E(t.nguon)}</span>${url(t.url)?`<a class="link" href="${E(t.url)}" target="_blank" rel="noopener noreferrer">Mở nguồn</a>`:''}</div>`).join('')}</section>`:''}
  <p class="soft">Nguồn: Đài Khí tượng Thủy văn tỉnh Vĩnh Long, bản tin ${E(D.so)}, phát ${ngayVN(D.phat)}. Số ở mỗi trạm là mức cao nhất trong cả kỳ, trên sông chính. Km tính từ cửa sông. Nước trong mương vườn có thể khác, nên đo tại cống trước khi lấy nước.</p>`}

 // ---- trang lịch ----
 function trangLich(){
  const{n,a,t,d0,n2}=lich();let x=d0;for(let j=(t+3)%24%6;j>0;j--)x=TK.dau(x-1);
  const m0=Math.floor((t+3)%24/6);let h='';
  for(let q=0;q<4;q++){h+=`<h3>${['Mùa xuân','Mùa hạ','Mùa thu','Mùa đông'][(m0+q)%4]}</h3><ol class="nl-tiet">`;for(let j=0;j<6;j++){const y=TK.sau(x),e=TK.TEN[TK.tiet(x)];h+=`<li${x<=n&&y>n?' class="nay" aria-current="date"':y<=n?' class="qua"':''}><b>${e[0]}</b><span>${g(x,1)}</span><small>${e[1]}</small></li>`;x=y}h+='</ol>'}
  return`<section class="card nl-hn">${trang(a)}<div><b class="to">${a.d} ${thang(a.m,a.nhuan)}</b><span>${THU[n%7]}, ${g(n,1)}</span><span class="soft">Ngày ${TK.ccNgay(n)}, tháng ${TK.ccThang(a.m,a.y)}, năm ${TK.ccNam(a.y)}</span></div></section>
  <section class="note"><b>Tiết ${TK.TEN[t][0]}, ${g(d0)} đến ${g(n2-1)}</b><span>${TK.TEN[t][1]}. Còn ${n2-n} ngày tới ${TK.TEN[(t+1)%24][0]} (${g(n2)}).</span></section>
  <section><h2>Rằm và mùng 1 sắp tới</h2><p class="soft">Nước lớn thường rơi vào khoảng rằm, mùng 1 và vài ngày sau đó. Mặn hay vào sâu hơn trong những ngày này.</p><ul class="nl-ram">${ramMung(n,4).map(r=>`<li><b>${r.ten}</b><small>${r.x===n?'Hôm nay':THU[r.x%7]+', '+g(r.x)}</small></li>`).join('')}</ul></section>
  <section><h2>24 tiết khí</h2>${h}<p class="soft">Tên tiết khí đặt theo thời tiết phương Bắc. Miền Tây chỉ có mùa mưa và mùa khô, nên lấy tiết khí để canh ngày, còn mặn thì theo bản tin.</p></section>`}

 // ---- trang ra hoa ----
 const hoaLuu=()=>{const x=doc('nl_hoa',null);return Array.isArray(x)&&MOC[x[0]]&&/^20[234]\d-\d\d-\d\d$/.test(x[1])?{moc:x[0],ngay:x[1],vu:x[2]?1:0}:null};
 const TENMOC=[['xi','Bắt đầu xiết nước'],['mc','Nhú mắt cua'],['xn','Xổ nhụy'],['ca','Cắt trái']];
 const kh=([a,b])=>{const y=x=>TK.tuJdn(x).y;return a===b?g(a,1):y(a)===y(b)?g(a)+'–'+g(b,1):g(a,1)+' – '+g(b,1)};
 function mocToi(k,n){if(!k)return'';const r=tinhHoa(k.moc,soJ(k.ngay),k.vu),m=TENMOC.find(([i])=>r[i][1]>=n);return m?`Mốc tới: ${m[1].toLowerCase()}, ${kh(r[m[0]])}`:''}
 let f=null;
 function trangHoa(){
  f=f||hoaLuu()||{moc:'mc',ngay:homNay(),vu:0};
  const k=tinhHoa(f.moc,soJ(f.ngay),f.vu),{man:M,bong,trai}=dinhMan(k);
  const al=([a,b])=>{const z=x=>{const q=TK.am(x);return q.d+'/'+q.m+(q.nhuan?' nhuận':'')};return a===b?z(a):z(a)+' đến '+z(b)},ti=([a,b])=>{const p=TK.TEN[TK.tiet(a)][0],q=TK.TEN[TK.tiet(b)][0];return p===q?p:p+' đến '+q};
  const A0=TK.tuJdn(k.xi[0]),Z0=TK.tuJdn(k.ca[1]),A=TK.jdn(1,A0.m,A0.y),Z=TK.jdn(1,Z0.m%12+1,Z0.m===12?Z0.y+1:Z0.y),pc=x=>100*(x-A)/(Z-A),kc=(a,b)=>`left:${pc(a).toFixed(2)}%;width:${(pc(b)-pc(a)).toFixed(2)}%`;
  let bd='';for(let x=A,m=A0.m,y=A0.y;x<Z;){const q=TK.jdn(1,m%12+1,m===12?y+1:y);bd+=`<div class="m" style="${kc(x,q)}">T${m}</div>`;x=q;m===12?(m=1,y++):m++}
  for(const z of M){const p=Math.max(z[0],A),q=Math.min(z[1]+1,Z);if(q>p)bd+=`<div class="s" style="${kc(p,q)}"></div>`}
  const th=(t,a,b,c)=>`<div class="b"><i style="${kc(a,b)};background:${c}"></i><span style="${pc(a)>55?`right:${(100-pc(b)).toFixed(1)}%;text-align:right`:`left:${pc(a).toFixed(1)}%`}">${t}</span></div>`;
  const nx=NGAY.xiet[f.vu].join('–'),ct={xi:`Giữ khô liên tục ${nx} ngày. Chỉ làm khi cây đủ 2 cơi đọt già, lá khỏe.`,mc:'Nhấp nước lại từ từ, phải là nước ngọt.',xn:'Dễ rụng bông, rụng trái non nếu thiếu nước hoặc nước mặn.',ca:'Theo dõi độ già trái, đừng chỉ tính ngày.'};
  return`<section><p class="soft">Nhập mốc đã biết, app tính ra các mốc còn lại cho Ri6.</p><div class="nl-form"><label>Mốc đã biết<select data-nl-doi="moc">${Object.entries(MOC).map(([i,t])=>`<option value="${i}"${i===f.moc?' selected':''}>${t}</option>`).join('')}</select></label>
  <label>Ngày dương lịch<input type="date" data-nl-doi="ngay" min="2025-01-01" max="2044-12-31" value="${f.ngay}"></label>
  <label>Cách làm khô<select data-nl-doi="vu"><option value="0"${f.vu?'':' selected'}>Mùa khô, xiết ${NGAY.xiet[0].join('–')} ngày</option><option value="1"${f.vu?' selected':''}>Mùa mưa, đậy mủ ${NGAY.xiet[1].join('–')} ngày</option></select></label></div></section>
  <div class="note ${bong||trai?'bad':''}" role="status">${bong||trai?(bong&&trai?'Nuôi bông và nuôi trái':bong?'Nuôi bông':'Nuôi trái')+' rơi vào tháng 2–3, cao điểm mặn. Chỉ để bông khi chắc đủ nước ngọt tới lúc cắt trái.':'Từ lúc nhú mắt cua tới lúc cắt trái đều nằm ngoài tháng 2–3, cao điểm mặn.'}</div>
  <section><div class="nl-bieu" aria-hidden="true">${bd}${th('Xiết nước',k.xi[0],k.mc[1],'#8a5a2b')}${th('Nuôi bông',k.mc[0],k.xn[1],'#6f9a2b')}${th('Nuôi trái',k.xn[0],k.ca[1],'#2f7d3c')}</div><p class="soft"><i class="nl-cg"></i>Tháng 2 và 3, cao điểm mặn</p>
  ${TENMOC.map(([i,t])=>`<div class="card"><h3>${t}</h3><b class="nl-ngay">${kh(k[i])}</b><span>Tiết ${ti(k[i])}</span><span class="soft">Âm lịch ${al(k[i])}</span><span class="soft">${ct[i]}</span></div>`).join('')}
  <p class="soft">Số ngày là mức thường gặp của Ri6, lệch theo sức cây và thời tiết: mắt cua tới xổ nhụy ${NGAY.bong.join('–')} ngày, xổ nhụy tới cắt trái ${NGAY.trai.join('–')} ngày.</p></section>`}

 const TRANG={man:['Mặn trên sông',trangMan],lich:['Âm lịch, tiết khí',trangLich],hoa:['Dự tính ra hoa',trangHoa]};
 const trangHTML=t=>`<div class="nl" data-nl-trang="${t}">${TRANG[t][1]()}</div>`;
 const veTrang=(goc,doi)=>{const w=goc.closest('[data-nl-trang]');if(!w)return;const c=w.querySelector('.chips')?.scrollLeft;w.innerHTML=TRANG[w.dataset.nlTrang][1]();const m=w.querySelector('.chips');if(m&&c)m.scrollLeft=c;w.querySelector(doi)?.focus({preventScroll:true})};
 function moTrang(t){if(!TRANG[t])return;if(t==='man'){const h=tim();if(h)sg=h.i}mo(TRANG[t][0],trangHTML(t))}
 // Gắn một lần duy nhất khi app khởi động
 function nghe(root=document){
  root.addEventListener('click',e=>{const b=e.target.closest?.('[data-nl]');if(!b)return;const[v,x]=b.dataset.nl.split(':');
   if(v==='mo')moTrang(x);else if(v==='song'){sg=+x;veTrang(b,`[data-nl="song:${sg}"]`)}else if(v==='phong')b.parentElement.classList.toggle('to')});
  root.addEventListener('change',e=>{const k=e.target.dataset?.nlDoi,v=e.target.value;if(!k)return;
   if(k==='tram'){tram=timTram(D,v)?v:'';ghi('nl_tram',tram);const h=tim();if(h)sg=h.i}
   else{if(k==='ngay'&&!(v>='2025-01-01'&&v<='2044-12-31'))return;f={...f,[k]:k==='vu'?+v:v};ghi('nl_hoa',[f.moc,f.ngay,f.vu])}
   veTrang(e.target,`[data-nl-doi="${k}"]`);veLai()});
  root.addEventListener('error',e=>{if(e.target.matches?.('.nl-ban img'))e.target.closest('figure').hidden=true},true)}
 // Vài dòng cho phần dữ liệu vườn gửi AI, để AI biết mặn dự báo, tiết khí, mốc ra hoa
 function choAI(){const L=lich(),h=tim(),k=hoaLuu(),r=k&&tinhHoa(k.moc,soJ(k.ngay),k.vu);
  return{amLich:`${L.a.d}/${L.a.m}${L.a.nhuan?' nhuận':''}`,tietKhi:L.ten,manDuBao:h?`${vn(h.t.db)}‰ cao nhất tại ${h.t.ten} (${h.s.ten}), bản tin ${D.moi&&h.t.moi?D.moi.phat:D.phat}${hetHan(D,h.t,homNay())?', đã cũ':''}`:null,raHoa:r?Object.fromEntries(TENMOC.map(([i,t])=>[t,kh(r[i])])):null}}
 return{tai,nghe,moTrang,trangHTML,theMan,theLich,theTroi,bayNgay,choAI,get banTin(){return D}}}
