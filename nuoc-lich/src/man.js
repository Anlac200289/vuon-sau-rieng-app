// Độ mặn: phân mức, ghép số báo đăng, kiểm bản tin cũ. Không đụng tới giao diện.
const hop=(v,a,b)=>typeof v==='number'&&v>=a&&v<=b,NGAY=/^\d{4}-\d\d-\d\d$/;
// 0,3 và 0,5‰ trùng ngưỡng app đang dùng (hàm phân mức tưới); 1 và 4‰ là ranh mặn trong bản tin
export const lop=v=>v<.3?0:v<.5?1:v<1?2:v<4?3:4;
export const LOI=['Dưới ngưỡng 0,3‰ của sầu riêng trong cả kỳ dự báo. Vẫn nên đo lại tại cống trước khi lấy nước.',
 'Đã chạm ngưỡng 0,3‰ của sầu riêng. Đo tại cống trước mỗi lần lấy nước.',
 'Từ 0,5‰ không tưới cho sầu riêng. Đo tại cống trước mỗi lần lấy nước.',
 'Vượt xa ngưỡng 0,3‰ của sầu riêng. Lúc mặn cao nhất, nước sông ở đây không hợp để tưới.',
 'Mặn nặng, trên 4‰. Nước sông ở đây không hợp để tưới sầu riêng.'];
export const hopLe=j=>!!j?.banTin?.[0]&&NGAY.test(j.banTin[0].phat)&&NGAY.test(j.banTin[0].tiep)&&Array.isArray(j.banTin[0].song)&&j.banTin[0].song.every(s=>s.ten&&Array.isArray(s.tram)&&Array.isArray(s.ranh)&&s.tram.every(t=>t.ten&&hop(t.db,0,40)&&hop(t.km,0,150)));
// Ghép số báo đăng (tin.json phần "so") đè lên bản tin đầy đủ khi mới hơn. Trả bản sao, không sửa dữ liệu gốc.
export function gop(goc,m){
 const D=structuredClone(goc);if(!m||!NGAY.test(m.phat)||m.phat<=D.phat)return D;
 let n=0;for(const s of D.song){for(const t of s.tram){const x=m.tram?.[s.ten+'|'+t.ten];if(hop(x,0,40)){t.do=null;t.db=x;t.moi=1;n++}else t.cu=1}
  for(const r of s.ranh){const x=m.ranh?.[s.ten]?.[r.muc];if(hop(x,0,120)){r.km=x;r.moi=1}}s.xuThe=null}
 if(!n)return structuredClone(goc);
 D.moi={phat:m.phat,n};D.tieuDe=m.tieuDe||'Đã có số mới theo bản tin '+m.phat.split('-').reverse().join('/');return D}
export const timTram=(D,ma)=>{for(const[i,s]of D.song.entries()){const t=s.tram.find(t=>s.ten+'|'+t.ten===ma);if(t)return{i,s,t}}return null};
// Số của trạm này còn dùng được không. homNay dạng YYYY-MM-DD
export function hetHan(D,t,homNay){
 if(t.cu)return true;if(!t.moi)return homNay>D.tiep;
 const x=new Date(D.moi.phat+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+7);return homNay>x.toISOString().slice(0,10)}
