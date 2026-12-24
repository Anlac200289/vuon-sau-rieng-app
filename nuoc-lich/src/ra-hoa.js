// Dự tính mốc ra hoa Ri6. Mỗi mốc là khoảng [sớm nhất, muộn nhất], tính bằng số ngày Julius.
import{TK}from'./lich-am.js';
// Số ngày thường gặp của Ri6. Muốn chỉnh theo vườn thì sửa ở đây.
export const NGAY={xiet:[[10,15],[30,35]],bong:[55,59],trai:[90,105]}; // xiet[0] mùa khô, xiet[1] mùa mưa có đậy mủ
export const MOC={xi:'Ngày bắt đầu xiết nước',mc:'Ngày nhú mắt cua',xn:'Ngày xổ nhụy',ca:'Ngày muốn cắt trái'};
export function tinhHoa(moc,n,vu){
 const X=NGAY.xiet[vu?1:0],B=NGAY.bong,T=NGAY.trai,toi=(a,d)=>[a[0]+d[0],a[1]+d[1]],lui=(a,d)=>[a[0]-d[1],a[1]-d[0]],D0=[n,n];let xi,mc,xn,ca;
 if(moc==='xi'){xi=D0;mc=toi(xi,X);xn=toi(mc,B);ca=toi(xn,T)}
 else if(moc==='mc'){mc=D0;xi=lui(mc,X);xn=toi(mc,B);ca=toi(xn,T)}
 else if(moc==='xn'){xn=D0;mc=lui(xn,B);xi=lui(mc,X);ca=toi(xn,T)}
 else{ca=D0;xn=lui(ca,T);mc=lui(xn,B);xi=lui(mc,X)}
 return{xi,mc,xn,ca}}
// Đoạn nào rơi vào tháng 2–3, cao điểm mặn ở miền Tây
export function dinhMan(k){
 const nam=x=>TK.tuJdn(x).y,man=[];for(let y=nam(k.xi[0]);y<=nam(k.ca[1]);y++)man.push([TK.jdn(1,2,y),TK.jdn(31,3,y)]);
 const co=(a,b)=>man.some(z=>a<=z[1]&&b>=z[0]);
 return{man,bong:co(k.mc[0],k.xn[1]),trai:co(k.xn[0],k.ca[1])}}
