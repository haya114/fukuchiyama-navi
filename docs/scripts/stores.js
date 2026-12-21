'use strict';
const Shops=(()=>{
 const by=id=>document.getElementById(id);
 const clean=x=>typeof x==='string'?x.trim():'';
 const norm=x=>clean(x).normalize('NFKC').toLowerCase().replace(/\s+/g,'');
 function parse(data){
  const rows=Array.isArray(data)?data:data?.stores;
  if(!Array.isArray(rows))throw Error('stores 配列が必要です');
  const unique=new Map();
  let errors=0;
  for(const row of rows){
   const id=clean(row?.storeId),name=clean(row?.name),address=clean(row?.address);
   const old=unique.get(id);
   if(!name||!id||(old&&(old.name!==name||old.address!==address))){errors++;continue}
   const entry=old||{name,address,labels:new Set(),website:''};
   for(const label of [clean(row.group),clean(row.subcategory)])if(label)entry.labels.add(label);
   try{
    const url=new URL(clean(row.website));
    if(!entry.website&&['https:','http:'].includes(url.protocol)&&!url.username&&!url.password)entry.website=url.href;
   }catch{}
   unique.set(id,entry);
  }
  const items=[...unique.values()].sort((a,b)=>a.name.localeCompare(b.name,'ja'));
  for(const item of items)item.key=norm([item.name,item.address,...item.labels].join(' '));
  return {items,errors};
 }
 const field=by('store-query'),group=by('store-group'),list=by('store-list'),more=by('store-more');
 const hero=by('search-input'),scope=by('search-scope');
 let items=[],errors=0,limit=9,message='店舗を読み込んでいます…';
 function node(tag,text){const el=document.createElement(tag);el.textContent=text;return el}
 function card(item){
  const el=node('article',''),links=node('div','');
  el.append(node('small',[...item.labels].join(' ・ ')),node('h3',item.name),node('p',item.address||'住所未登録'));
  function link(text,url){
   const a=node('a',text+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';links.append(a);
  }
  if(item.address)link('地図を見る','https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(item.address));
  if(item.website)link('掲載元',item.website);
  el.append(links);return el;
 }
 function draw(){
  const words=field.value.trim().split(/\s+/).map(norm);
  const result=items.filter(x=>(!group.value||x.labels.has(group.value))&&words.every(w=>x.key.includes(w)));
  const shown=result.slice(0,limit);
  by('store-result').textContent=(message||('全'+items.length+'件中 '+result.length+'件が該当　'+shown.length+'件表示'))+(errors?'　不備のある'+errors+'行を除外':'');
  list.replaceChildren(...shown.map(card));
  more.hidden=shown.length>=result.length;
 }
 function reset(){limit=9;draw()}
 field.oninput=()=>{if(scope.value==='stores')hero.value=field.value;reset()};
 group.onchange=reset;
 by('store-clear').onclick=()=>{field.value=group.value='';field.oninput();field.focus()};
 more.onclick=()=>{limit+=9;draw()};
 scope.onchange=()=>{hero.value=hero.placeholder='';hero.placeholder=scope.value==='stores'?'店名・住所・業種で検索':'イベント名・会場名で検索';hero.dispatchEvent(new Event('input'))};
 hero.addEventListener('input',()=>{if(scope.value==='stores'){field.value=hero.value;reset()}});
 by('hero-search-form').addEventListener('submit',e=>{
  if(scope.value==='stores'){
   e.preventDefault();field.value=hero.value;group.value='';reset();by('stores').scrollIntoView();
  }
 });
 async function load(){
  try{
   const data=parse(await getCatalog('stores'));
   items=data.items;errors=data.errors;
   message=items.length?'':'掲載中の店舗・施設はありません。';
   const labels=new Set(items.flatMap(x=>[...x.labels]));
   for(const label of labels)group.add(new Option(label,label));
   by('store-count').textContent=items.length;
  }catch{
   message='店舗情報を読み込めません。data/stores.json を確認してください。';
   by('store-count').textContent='—';
  }
  draw();
 }
 return {load,parse};
})();
