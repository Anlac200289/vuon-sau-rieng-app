// Chạy: node test/kiem-tra.mjs
import assert from'node:assert/strict';import{readFileSync}from'node:fs';
import{TK}from'../src/lich-am.js';import{tinhHoa,dinhMan}from'../src/ra-hoa.js';import{lop,hopLe,gop,timTram,hetHan}from'../src/man.js';import{loaiWMO}from'../src/troi.js';import{taoNuocLich}from'../src/nuoc-lich.js';
const j=(d,m,y)=>TK.jdn(d,m,y),am=(...x)=>{const a=TK.am(j(...x));return[a.d,a.m,a.y,a.nhuan]},ten=(...x)=>TK.TEN[TK.tiet(j(...x))][0];
// Tết và tháng nhuận đã biết
assert.deepEqual(am(29,1,2025),[1,1,2025,false]);assert.deepEqual(am(17,2,2026),[1,1,2026,false]);assert.deepEqual(am(6,2,2027),[1,1,2027,false]);assert.deepEqual(am(25,7,2025),[1,6,2025,true]);
assert.equal(ten(22,12,2026),'Đông chí');assert.equal(ten(4,2,2027),'Lập xuân');
// ra hoa: tính xuôi rồi tính ngược phải bao nhau
const k=tinhHoa('mc',j(22,12,2026),0);assert.deepEqual(k.xn.map(x=>x-j(22,12,2026)),[55,59]);assert.ok(dinhMan(k).bong&&dinhMan(k).trai);
const q=tinhHoa('ca',k.ca[0],0);assert.ok(q.mc[0]<=j(22,12,2026)&&q.mc[1]>=j(22,12,2026));
// mặn
assert.deepEqual([.29,.3,.5,1,4].map(lop),[0,1,2,3,4]);
const m=JSON.parse(readFileSync(new URL('../du-lieu/man.json',import.meta.url)));assert.ok(hopLe(m));const D=m.banTin[0];assert.equal(D.song.reduce((n,s)=>n+s.tram.length,0),42);
const G=gop(D,{phat:'2026-12-31',tram:{'Cổ Chiên|Bến Trại':12.5}});assert.equal(timTram(G,'Cổ Chiên|Bến Trại').t.db,12.5);assert.ok(timTram(G,'Cổ Chiên|Trà Vinh').t.cu);assert.equal(timTram(D,'Cổ Chiên|Bến Trại').t.db,16.1);
assert.equal(gop(D,{phat:D.phat,tram:{'Cổ Chiên|Bến Trại':1}}).moi,undefined);
assert.equal(hetHan(D,timTram(D,'Cổ Chiên|Bến Trại').t,'2026-12-31'),false);assert.equal(hetHan(D,timTram(D,'Cổ Chiên|Bến Trại').t,'2027-01-01'),true);
assert.equal(loaiWMO(95),'storm');assert.equal(loaiWMO(61),'rain');assert.equal(loaiWMO(0),'clear');
// dữ liệu hỏng hoặc mất mạng thì giữ bản đóng gói; chữ lạ trong tin phải bị vô hiệu
const kho={};const luu={getItem:k=>kho[k]??null,setItem:(k,v)=>{kho[k]=v}},bg=()=>new Date(2026,11,24,21,30);
let n=taoNuocLich({luu,bayGio:bg,lay:async()=>{throw 0}});assert.equal(await n.tai(),false);assert.equal(n.banTin.phat,D.phat);
n=taoNuocLich({luu,bayGio:bg,lay:async u=>({ok:true,json:async()=>u.includes('man.json')?{banTin:[{}]}:{capNhat:'2027-01-01T00:00:00+07:00',so:null,tin:[{ngay:'x',tieuDe:'<img src=x onerror=alert(1)>',tomTat:'"',nguon:'',url:'javascript:alert(1)'}]}})});
await n.tai();assert.equal(n.banTin.phat,D.phat);const h=n.trangHTML('man');assert.ok(!h.includes('<img src=x')&&!h.includes('javascript:'));
for(const t of['lich','hoa'])assert.ok(n.trangHTML(t).length>1000);console.log('Đạt hết');
