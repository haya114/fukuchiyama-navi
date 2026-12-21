'use strict';
const Navi = (() => {
 const dateJP = d => new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo'}).format(d);
 const valid = s => typeof s==='string' && /^20\d\d-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);
 const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
 const str = s => typeof s==='string'?s.trim():'';
 function url(s){try{let u=new URL(s);if(u.protocol==='https:'&&!u.username&&!u.password)return u.href}catch{}return ''}
 function read(obj, today=dateJP(new Date())){
  const data=Array.isArray(obj)?obj:obj?.events;
  if(!Array.isArray(data)||data.length>500)throw Error('配列形式で500件までのJSONを指定してください');
  const seen=new Set(), events=[], errors=[];
  let skipped=0;
  const demo=obj.demo===true;
  if(demo&&valid(obj.referenceDate))today=obj.referenceDate;
  const {CATEGORIES,AREAS}=window.FUKUCHIYAMA_DATA;
  data.forEach((r,i)=>{
   try{
    const check=(ok,msg)=>{if(!ok)throw Error(msg)};
    check(r&&typeof r==='object','データ形式');
    if(['cancelled','canceled','draft','ended','中止','終了','下書き'].includes(r.status)){skipped++;return}
    check([undefined,'active','scheduled','published','ongoing','開催予定','開催中'].includes(r.status),'status');
    const id=String(r.id??'');
    check(/^[a-zA-Z0-9_-]{1,96}$/.test(id)&&!seen.has(id),'IDの形式または重複');
    check(str(r.title)&&str(r.title)!=='ここに入力'&&str(r.venue),'イベント名または会場名');
    for(const [k,dict] of [['area',AREAS],['category',CATEGORIES]]) check(typeof r[k]==='string'&&Object.hasOwn(dict,r[k])&&r[k]!=='all',k);
    const start=r.startDate??r.sortDate??r.date;
    const end=r.endDate??start;
    const dates=r.dates;
    if(dates!==undefined)check(Array.isArray(dates)&&dates.length&&dates.length<=100&&dates.every(valid)&&!r.endDate,'dates と endDate は併用不可、日付形式も確認');
    else check(valid(start)&&valid(end)&&end>=start,'開始日・終了日');
    if(!r.startDate&&!dates&&r.dateLabel){
     const m=str(r.dateLabel).match(/^(\d+)月(\d+)日(?:[（(][日月火水木金土][）)])?$/);
     check(m&&+m[1]===+start.slice(5,7)&&+m[2]===+start.slice(8),'表示日が矛盾、または複数日。startDate/endDate か dates を指定');
    }
    const list=dates?[...new Set(dates)].sort().filter(d=>d>=today):[start];
    const until=dates?list.at(-1):end;
    let time=str(r.time);
    if(r.startTime||r.endTime)time=str(r.startTime)+'〜'+str(r.endTime);
    const clock=time.match(/^(\d?\d:\d\d)\s*[〜～–-]\s*(\d?\d:\d\d)$/);
    const hours=clock?clock.slice(1).map(t=>t.padStart(5,'0')):null;
    if(time&&time!=='終日')check(hours&&hours.every(t=>/^([01]\d|2[0-3]):[0-5]\d$/.test(t))&&hours[0]<hours[1],'時刻は同日 HH:mm〜HH:mm');
    seen.add(id);
    if(!list.length||until<today){skipped++;return}
    const fmt=d=>d.replace(/-/g,'/');
    const label=dates?list.map(fmt).join('・'):fmt(start)+(end===start?'':'〜'+fmt(end));
    const raw={};
    for(const k of ['title','venue','address','organizer','excerpt','price','updatedAt'])raw[k]=str(r[k]);
    const coords=Number.isFinite(r.lat)&&Number.isFinite(r.lng)&&Math.abs(r.lat)<=90&&Math.abs(r.lng)<=180;
    const art={gourmet:'coffee_arcade',sports:'river_cycle',shopping:'winter_book_beer',festival:'castle_night',culture:'pottery_craft',onsen:'stargazing_camp'};
    const arr=k=>Array.isArray(r[k])?r[k].map(str).filter(Boolean):[];
    const img=url(r.image),source=url(r.sourceUrl);
    const e={id,raw,category:r.category,area:r.area,coords,lat:r.lat,lng:r.lng,hours,list,until,series:!!dates,dateLabel:label,sortDate:list[0]<today?today:list[0],time:hours?hours.join('〜'):time||'時刻未定',isPickup:r.isPickup===true,popularity:0,source:esc(source),image:esc(img),artKey:art[r.category],tags:arr('tags'),highlights:arr('highlights').map(esc)};
    for(const k in raw)e[k]=esc(raw[k]);
    e.price||='料金未記載';
    events.push(e);
   }catch(ex){errors.push((i+1)+'件目　'+ex.message)}
  });
  return {events,errors,skipped,demo,today};
 }
 function sample(items,n=3){
  const a=items.slice();
  for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a.slice(0,n);
 }
 function calendar(e){
  const clean=v=>v.replace(/\\/g,'\\\\').replace(/\r\n?|\n/g,'\\n').replace(/[,;]/g,'\\$&');
  const day=d=>d.replaceAll('-','');
  const after=d=>new Date(Date.parse(d)+86400000).toISOString().slice(0,10);
  const out=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Fukuchiyama Navi//JP','CALSCALE:GREGORIAN'];
  for(const d of e.list){
   const last=e.series?d:e.until;
   out.push('BEGIN:VEVENT','UID:'+e.id+'-'+day(d)+'@navi.local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z');
   if(e.hours){
    const utc=(d,t)=>new Date(d+'T'+t+':00+09:00').toISOString().split('.')[0].replace(/[-:]/g,'')+'Z';
    out.push('DTSTART:'+utc(d,e.hours[0]),'DTEND:'+utc(d,e.hours[1]));
    if(last>d)out.push('RRULE:FREQ=DAILY;COUNT='+(1+(Date.parse(last)-Date.parse(d))/86400000));
   }else out.push('DTSTART;VALUE=DATE:'+day(d),'DTEND;VALUE=DATE:'+day(after(last)));
   out.push('SUMMARY:'+clean(e.raw.title),'LOCATION:'+clean(e.raw.venue+' '+e.raw.address),'DESCRIPTION:'+clean(e.raw.excerpt+' '+e.time),'END:VEVENT');
  }
  out.push('END:VCALENDAR');
  return out.map(line=>{
   let result='',len=0;
   for(const ch of line){let n=new TextEncoder().encode(ch).length;if(len+n>75){result+='\r\n ';len=1}len+=n;result+=ch}
   return result;
  }).join('\r\n')+'\r\n';
 }
 return {read,sample,calendar,dateJP};
})();
