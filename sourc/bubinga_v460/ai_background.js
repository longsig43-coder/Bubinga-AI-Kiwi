'use strict';
let newsCache=null,newsFlight=null;
async function economic(){
 if(newsCache&&Date.now()-newsCache.at<300000)return newsCache;
 if(newsFlight)return newsFlight;
 newsFlight=(async()=>{
  const st=await new Promise(r=>chrome.storage.local.get(['bai_te_key'],r));
  if(!st.bai_te_key)throw Error('APIキー未設定');
  const today=new Date(Date.now()-86400000).toISOString().slice(0,10),end=new Date(Date.now()+86400000).toISOString().slice(0,10);
  const get=async path=>{const ac=new AbortController(),t=setTimeout(()=>ac.abort(),15000);try{
   const u='https://api.tradingeconomics.com/'+path+(path.includes('?')?'&':'?')+'c='+encodeURIComponent(st.bai_te_key)+'&f=json';
   const r=await fetch(u,{signal:ac.signal,credentials:'omit',redirect:'error'});if(!r.ok)throw Error('経済情報 HTTP '+r.status);const body=await r.text();if(body.length>5000000)throw Error('応答が大きすぎます');const a=JSON.parse(body);if(!Array.isArray(a))throw Error('経済情報の形式が不正');return a;
  }finally{clearTimeout(t)}};
  const [events,news]=await Promise.all([get('calendar/country/All/'+today+'/'+end),get('news')]);
  if(events.length>=1000||events.some(e=>!e.Date||!Number.isFinite(Date.parse(/(Z|[+-]\d\d:\d\d)$/.test(e.Date)?e.Date:e.Date+'Z'))||![1,2,3].includes(Number(e.Importance))))throw Error('経済カレンダーが不完全または形式不正');
  newsCache={ok:true,at:Date.now(),events,news:news.slice(0,100)};return newsCache;
 })();try{return await newsFlight}finally{newsFlight=null}
}
chrome.runtime.onMessage.addListener((m,sender,reply)=>{
 if(!m||!['BAI_KEY','BAI_NEWS'].includes(m.type))return false;
 if(sender.id!==chrome.runtime.id)return false;
 if(m.type==='BAI_KEY'){
  const key=String(m.key||'').trim();if(key.length>500){reply({ok:false,error:'キーが長すぎます'});return false;}
  chrome.storage.local.set({bai_te_key:key},()=>{newsCache=null;reply({ok:!chrome.runtime.lastError});});return true;
 }
 economic().then(reply).catch(e=>reply({ok:false,error:e.name==='AbortError'?'経済情報タイムアウト':String(e.message||'取得失敗')}));return true;
});
