// Hình thời tiết vẽ bằng SVG. Dùng số Open-Meteo mà app đang lấy sẵn theo tọa độ vườn.
// loại: clear | partly | cloud | fog | rain | storm
export const LOAI=['clear','partly','cloud','fog','rain','storm'];
// mã thời tiết WMO của Open-Meteo (weather_code)
export const loaiWMO=c=>c>=95?'storm':c>=51?'rain':c===45||c===48?'fog':c===3?'cloud':c===1||c===2?'partly':'clear';
// chưa có mã (bản lưu cũ trong máy) thì đoán theo mưa
export const loaiMua=(mm,pt)=>mm>=1||pt>=60?'rain':pt>=30?'cloud':'partly';
export const chuTroi=(l,dem)=>({storm:'có giông',rain:'có mưa',fog:'có sương mù',cloud:'nhiều mây',partly:dem?'ít mây':'nắng, có mây',clear:dem?'trời quang':'nắng'})[l];
const may=(x,y,k,c,o=1)=>`<g transform="translate(${x} ${y}) scale(${k})" fill="${c}" opacity="${o}"><circle cx="0" cy="0" r="22"/><circle cx="27" cy="-13" r="29"/><circle cx="60" cy="-2" r="23"/><rect x="-20" y="-3" width="102" height="25" rx="12.5"/></g>`;
export const icon=(l,dem)=>{const S=dem?'<path d="M22 21.500A10 10 0 1 1 15 4.500A8 8 0 0 0 22 21.500Z" fill="#d9b63f"/>':'<circle cx="16" cy="15" r="8.5" fill="#f5b81f"/><g stroke="#f5b81f" stroke-width="2.4" stroke-linecap="round"><path d="M16 2v2.5M16 25.5V28M3 15h2.500M26.500 15H29M6.800 5.800l1.800 1.800M23.400 22.400l1.800 1.800M25.200 5.800l-1.800 1.800M8.600 22.400l-1.800 1.800"/></g>',m=(c)=>may(13,24,.26,c);
 return'<svg viewBox="0 0 40 40" aria-hidden="true">'+({clear:'<g transform="translate(4 5)">'+S+'</g>',partly:S+may(16,28,.27,'#a9bcc6'),cloud:may(16,16,.24,'#c3d0d7')+may(11,26,.29,'#8fa5b1'),fog:m('#a9bcc6')+'<path d="M6 33h26M10 37h20" stroke="#8fa5b1" stroke-width="2.4" stroke-linecap="round"/>',
 rain:may(12,18,.29,'#8fa5b1')+'<path d="M12 28l-2.500 7M20 28l-2.500 7M28 28l-2.500 7" stroke="#2288d6" stroke-width="2.800" stroke-linecap="round"/>',storm:may(12,17,.29,'#667c8a')+'<path d="M21 23l-6 8h5l-3 8 9-11h-5l3-5z" fill="#f5b81f"/><path d="M10 28l-2 6M31 27l-2 6" stroke="#2288d6" stroke-width="2.600" stroke-linecap="round"/>'})[l]+'</svg>'};
export function canh(l,dem){
 let h='';const xam=l==='rain'||l==='storm';
 if(!xam&&l!=='cloud'&&l!=='fog')h+=dem?'<circle cx="560" cy="78" r="34" fill="#fbeebc"/><g fill="#fff" opacity=".8"><circle cx="250" cy="40" r="1.800"/><circle cx="330" cy="92" r="1.500"/><circle cx="430" cy="44" r="2"/><circle cx="480" cy="120" r="1.400"/><circle cx="620" cy="36" r="1.700"/><circle cx="380" cy="24" r="1.300"/></g>':'<circle cx="560" cy="82" r="62" fill="#ffe98a" opacity=".35"/><circle cx="560" cy="82" r="40" fill="#ffd23c"/>';
 if(l!=='clear'){const c=dem?'#6f8aa3':xam?'#b3c1ca':'#fff';h+='<g class="may">'+may(470,120,1.05,c,.94)+(l!=='partly'?may(300,86,1.25,c,.8)+may(600,70,1.15,c,.85):'')+'</g>'}
 // hàng dừa xa, sông, bờ vườn
 h+=`<g class="cay"><path d="M0 262C90 246 160 256 240 249S420 258 520 248 700 256 800 246V300H0Z" fill="#4f8f6a"/><rect y="272" width="800" height="100" fill="${dem?'#1d3f5e':xam?'#6d8b98':'#5fb0c9'}"/><g stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".5"><path d="M250 292h46M330 304h70M430 290h38M270 316h54"/></g>
 <path d="M0 330C120 306 250 332 400 326S660 304 800 316V400H0Z" fill="#3c7a34"/>`;
 // cây dừa
 h+='<path d="M216 330C222 280 214 240 232 196" stroke="#7b5a38" stroke-width="9" fill="none" stroke-linecap="round"/><g fill="none" stroke="#2f7d3c" stroke-width="8" stroke-linecap="round"><path d="M232 196C206 176 180 184 166 206M232 196C214 164 188 154 168 162M232 196C234 164 254 146 280 150M232 196C258 176 286 184 296 208M232 196C246 200 262 218 264 238M232 196C218 204 206 220 206 240"/></g><g fill="#8a6a2f"><circle cx="226" cy="205" r="6"/><circle cx="238" cy="206" r="6"/></g>';
 // cây sầu riêng: tán hình tháp, trái treo dưới cành
 h+='<rect x="553" y="280" width="14" height="66" rx="4" fill="#6a4a2c"/><g fill="#25602f"><ellipse cx="560" cy="292" rx="84" ry="24"/><ellipse cx="560" cy="258" rx="68" ry="26"/><ellipse cx="560" cy="224" rx="49" ry="25"/><ellipse cx="560" cy="194" rx="29" ry="24"/></g><g fill="#3b8a43"><ellipse cx="540" cy="285" rx="54" ry="14"/><ellipse cx="545" cy="251" rx="44" ry="15"/><ellipse cx="548" cy="217" rx="31" ry="14"/><ellipse cx="552" cy="188" rx="17" ry="13"/></g>';
 const trai=(x,y)=>{let p='';for(let i=0;i<18;i++){const a=i*Math.PI/9,b=a+Math.PI/18;p+=(i?'L':'M')+(x+15*Math.cos(a)).toFixed(1)+' '+(y+18*Math.sin(a)).toFixed(1)+'L'+(x+11.5*Math.cos(b)).toFixed(1)+' '+(y+14*Math.sin(b)).toFixed(1)}return`<path d="M${x} ${y-26}V${y-14}" stroke="#6a4a2c" stroke-width="3"/><path d="${p}Z" fill="#c3b03c" stroke="#8d7d22" stroke-width="1.500"/>`};
 h+=trai(508,322)+trai(598,326)+trai(536,328)+'</g>';
 if(xam){let q='';for(let i=0;i<46;i++){const x=(i*97)%820,y=(i*61)%300;q+=`M${x} ${y}l-7 23`}h+=`<path class="mua" d="${q}" stroke="#dcecf6" stroke-width="2.200" stroke-linecap="round" opacity=".75"/>`}
 if(l==='storm')h+='<path class="set" d="M400 96l-34 62h27l-20 60 58-80h-29l24-42z" fill="#ffe25a"/>';
 if(l==='fog')h+='<g fill="#fff" opacity=".4"><rect y="236" width="800" height="16" rx="8"/><rect x="60" y="268" width="800" height="14" rx="7"/></g>';
 return`<svg viewBox="0 0 800 370" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${h}</svg>`}
