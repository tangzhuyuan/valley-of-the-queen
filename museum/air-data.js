/* Maekawa, Art and Eternity, pp. 114–119. Read the solid RH #2 traces
   on the bundled scan day.png (1260 x 1200). Each y is a pixel, NOT a
   sensor reading. The x origins are the exit peaks in figs 13 and 14.
   No interpolation across visits, across days, or into the missing raw logs. */
const AirData=(()=>{
 const first=-90,last=180,step=5,pxPerMinute=771/480;
 const visits=[
  {month:'八月',date:'1991 年 8 月 7 日',people:37,minutes:30,fig:13,
   origin:817,top:48,bottom:510,min:40,max:55,
   y:[416,417,413,403,382,385,380,387,394,401,407,398,376,313,260,230,154,151,
      94,109,129,166,186,187,208,221,235,248,256,271,278,286,294,298,302,298,
      290,291,288,270,273,299,317,321,321,327,333,333,333,335,336,336,337,339,339],
   remaining:{day:3,percent:47,toFive:12,upperBound:false},airflow:24},
  {month:'一月',date:'1992 年 1 月 5 日',people:21,minutes:60,fig:14,
   origin:746,top:647,bottom:1110,min:20,max:32,
   y:[1069,1069,1069,1070,1066,1060,1045,986,902,874,844,798,779,785,765,772,766,737,
      723,771,846,911,926,943,957,961,961,964,966,968,968,969,971,972,972,973,
      975,975,976,976,979,981,978,981,981,981,981,981,982,982,983,986,986,986,986],
   remaining:{day:1,percent:30,toFive:2.5,upperBound:true},airflow:338}
 ];
 const snap=m=>Math.min(last,Math.max(first,Math.round(m/step)*step))||0;
 const pixel=(v,m)=>[v.origin+snap(m)*pxPerMinute,v.y[(snap(m)-first)/step]];
 const read=(v,m)=>v.min+(v.bottom-pixel(v,m)[1])/(v.bottom-v.top)*(v.max-v.min);
 const rounded=(v,m)=>Math.round(read(v,m)*2)/2;
 return Object.freeze({visits,first,last,step,pixel,read,rounded,snap,pxPerMinute,
   page:n=>'https://media.getty.edu/Text/30fd5de7-8dab-5773-b708-889f30c4a1a9.pdf#page='+(n+11)});
})();
