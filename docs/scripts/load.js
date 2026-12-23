async function getCatalog(key){
 if(window.naviPreview)return window.naviPreview[key];
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
 try{
  const r=await fetch('./data/'+key+'.json',{cache:'no-store',signal:controller.signal});
  if(!r.ok)throw Error('HTTP '+r.status);
  const raw=await r.text();
  if(raw.length>2000000)throw Error('ファイルサイズ超過');
  return JSON.parse(raw.replace(/^\uFEFF/,''));
 }finally{clearTimeout(timer)}
}
async function boot(){
 const info=document.getElementById('notice');
 if(location.protocol==='file:'&&!window.naviPreview){
  info.textContent='直接開くときは、解凍したフォルダの Preview.html をご利用ください。';return;
 }
 document.querySelector('main').hidden=false;
 initOpening();
 Shops.load();
 let data;
 try{
  data=Navi.read(await getCatalog('events'));
  info.textContent=data.demo?'確認用 ｜ 店舗は調査時点の未確認情報です。イベントは架空です。基準日 '+data.today:'';
  if(data.errors.length)info.textContent+=' イベントの不備 '+data.errors.length+' 件を除外。';
 }catch{
  data=Navi.read({events:[]});
  info.textContent='イベントを読み込めません。data/events.json を確認してください。店舗検索は利用できます。';
 }
 document.getElementById('event-summary').textContent=data.events.length?'掲載中のイベント '+data.events.length+'件':'掲載中のイベントはありません。';
 startApp(data);
 if(!data.demo)setInterval(()=>{if(data.today!==Navi.dateJP(new Date()))info.textContent='日付が変わりました。ページを再読み込みしてください。'},60000);
}
document.addEventListener('error',e=>{
 if(e.target instanceof HTMLImageElement){e.target.hidden=true;e.target.parentElement.style.background='#f4eadf'}
},true);
boot();
