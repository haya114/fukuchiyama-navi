async function boot(){
 const info=document.getElementById('notice');
 if(location.protocol==='file:'){
  info.textContent='直接開く場合は Preview.html を使用してください。外部JSONはWebサーバー経由で読み込みます。';return;
 }
 const control=new AbortController();
 const timer=setTimeout(()=>control.abort(),20000);
 try{
  const response=await fetch('./data/events.json',{cache:'no-store',signal:control.signal});
  if(!response.ok)throw Error('HTTP '+response.status);
  const content=await response.text();
  if(typeof content!=='string'||content.length>2000000)throw Error();
  const data=Navi.read(JSON.parse(content.replace(/^\uFEFF/,'')));
  const notices=[];
  if(data.demo)notices.push('ゼミ用デモ ｜ 架空の情報です。基準日 '+data.today);
  if(!data.events.length)notices.push('掲載中のイベントはありません');
  if(data.errors.length)notices.push('データ不備 '+data.errors.length+' 件を除外。'+data.errors.slice(0,3).join(' / '));
  info.textContent=notices.join('　');
  document.querySelector('main').hidden=false;
  startApp(data);
  if(!data.demo)setInterval(()=>{if(data.today!==Navi.dateJP(new Date())){info.textContent='日付が変わりました。最新情報を確認するにはページを再読み込みしてください。'}},60000);
 }catch(error){
  document.querySelector('main').hidden=true;
  console.error(error);
  info.textContent='イベントを表示できません。data/events.json の配置と内容をご確認ください。';
  const retry=document.createElement('button');retry.textContent='再試行';retry.onclick=()=>location.reload();info.append(retry);
 }finally{clearTimeout(timer)}
}
document.addEventListener('error',e=>{
 if(e.target instanceof HTMLImageElement){e.target.hidden=true;e.target.parentElement.style.background='#f4eadf'}
},true);
boot();
