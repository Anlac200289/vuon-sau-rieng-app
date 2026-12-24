// Âm lịch và 24 tiết khí, giờ Việt Nam (UTC+7), tính ngay trên máy, không cần mạng.
// n = số ngày Julius: TK.jdn(ngày, tháng, năm) <-> TK.tuJdn(n)
export const TK=(()=>{
const R=Math.PI/180,S=x=>Math.sin(x*R),m360=x=>((x%360)+360)%360,F=Math.floor;
const jdn=(d,m,y)=>{const a=F((14-m)/12),b=y+4800-a,c=m+12*a-3;return d+F((153*c+2)/5)+365*b+F(b/4)-F(b/100)+F(b/400)-32045};
const tuJdn=j=>{const a=j+32044,b=F((4*a+3)/146097),c=a-F(146097*b/4),d=F((4*c+3)/1461),e=c-F(1461*d/4),m=F((5*e+2)/153);return{d:e-F((153*m+2)/5)+1,m:m+3-12*F(m/10),y:100*b+d-4800+F(m/10)}};
// kinh độ mặt trời biểu kiến
const kd=j=>{const T=(j+.0008-2451545)/36525,M=357.52911+35999.05029*T-.0001537*T*T;
 return m360(280.46646+36000.76983*T+.0003032*T*T+(1.914602-.004817*T)*S(M)+(.019993-.000101*T)*S(2*M)+.000289*S(3*M)-.00569-.00478*S(125.04-1934.136*T))};
const kdNgay=n=>kd(n-.5-7/24); // 0 giờ VN của ngày n
// trăng mới thứ k kể từ 1/1/1900
const soc=k=>{const T=k/1236.85,t=T*T,M=359.2242+29.10535608*k-.0000333*t,P=306.0253+385.81691806*k+.0107306*t,f=21.2964+390.67050646*k-.0016528*t;
 const c=(.1734-.000393*T)*S(M)+.0021*S(2*M)-.4068*S(P)+.0161*S(2*P)-.0004*S(3*P)+.0104*S(2*f)-.0051*S(M+P)-.0074*S(M-P)+.0004*S(2*f+M)-.0004*S(2*f-M)-.0006*S(2*f+P)+.001*S(2*f-P)+.0005*S(2*P+M);
 return F(2415020.75933+29.53058868*k+.0001178*t+.00033*S(166.56+132.87*T)+c-(-.000278+.000265*T+.000262*t)+.5+7/24)};
const cung=n=>F(kdNgay(n)/30);
const t11=y=>{const k=F((jdn(31,12,y)-2415021)/29.530588853),n=soc(k);return cung(n)>=9?soc(k-1):n};
const nhuan=a=>{const k=F((a-2415021.076998695)/29.530588853+.5);let i=1,c=cung(soc(k+1)),l;do{l=c;i++;c=cung(soc(k+i))}while(c!==l&&i<14);return i-1};
const am=n=>{const{y}=tuJdn(n),k=F((n-2415021.076998695)/29.530588853);let s=soc(k+1);if(s>n)s=soc(k);
 let a=t11(y),b,Y;if(a>=s){Y=y;b=a;a=t11(y-1)}else{Y=y+1;b=t11(y+1)}
 const x=F((s-a)/29);let m=x+11,nh=false;if(b-a>365){const l=nhuan(a);if(x>=l){m=x+10;nh=x===l}}
 if(m>12)m-=12;if(m>=11&&x<4)Y--;return{d:n-s+1,m,y:Y,nhuan:nh}};
const CAN='Giáp Ất Bính Đinh Mậu Kỷ Canh Tân Nhâm Quý'.split(' '),CHI='Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi'.split(' ');
const ccNam=y=>CAN[(y+6)%10]+' '+CHI[(y+8)%12],ccNgay=n=>CAN[(n+9)%10]+' '+CHI[(n+1)%12],ccThang=(m,y)=>CAN[(y*12+m+3)%10]+' '+CHI[(m+1)%12];
// thứ tự từ Xuân phân = 0 độ, mỗi tiết 15 độ
const TEN=[['Xuân phân','Giữa xuân, ngày đêm bằng nhau'],['Thanh minh','Trời trong sáng'],['Cốc vũ','Mưa rào'],['Lập hạ','Bắt đầu mùa hạ'],['Tiểu mãn','Lúa bắt đầu ngậm hạt'],['Mang chủng','Mùa gieo cấy'],['Hạ chí','Ngày dài nhất năm'],['Tiểu thử','Nóng nhẹ'],['Đại thử','Nóng gắt'],['Lập thu','Bắt đầu mùa thu'],['Xử thử','Nóng dịu dần'],['Bạch lộ','Sương trắng'],['Thu phân','Giữa thu, ngày đêm bằng nhau'],['Hàn lộ','Sương lạnh'],['Sương giáng','Sương xuống nhiều'],['Lập đông','Bắt đầu mùa đông'],['Tiểu tuyết','Tuyết nhẹ'],['Đại tuyết','Tuyết dày'],['Đông chí','Đêm dài nhất năm'],['Tiểu hàn','Rét nhẹ'],['Đại hàn','Rét đậm'],['Lập xuân','Bắt đầu mùa xuân'],['Vũ thủy','Mưa ẩm'],['Kinh trập','Sâu bọ thức dậy']];
const tiet=n=>F(kdNgay(n+1)/15)%24; // tiết của ngày n: tính tới cuối ngày
const dau=n=>{const t=tiet(n);while(tiet(n-1)===t)n--;return n}; // ngày bắt đầu tiết
const sau=n=>{const t=tiet(n);while(tiet(n)===t)n++;return n};
return{jdn,tuJdn,am,ccNam,ccNgay,ccThang,TEN,tiet,dau,sau}})();
