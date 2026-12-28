"use client";
import {useEffect,useState,useContext} from 'react';
import {Download,LockKeyhole,RefreshCw} from 'lucide-react';
import {Locale} from './ui';
import {restrictedRows} from './restrictedCatalog';
const words={
 fa:['اسناد اختصاصی همکاران','فقط اسناد تأییدشده برای حساب شما نمایش داده می‌شوند.','در حال دریافت اسناد…','سند اختصاصی موجود نیست.','نشست منقضی شده. دوباره وارد شوید.','دسترسی به اسناد مجاز نیست.','دریافت اسناد ناموفق بود.','تلاش دوباره','دریافت سند','شناسه بسته‌بندی'],
 en:['Partner documents','Only approved documents available to your account are listed.','Loading documents…','No restricted documents available.','Your session expired. Sign in again.','You do not have access to these documents.','Could not load documents.','Retry','Download document','SKU identifier'],
 ar:['وثائق الشركاء','تظهر فقط الوثائق المعتمدة المتاحة لحسابك.','جار تحميل الوثائق…','لا توجد وثائق مقيّدة متاحة.','انتهت الجلسة. سجّل الدخول مجدداً.','ليس لديك صلاحية الوصول إلى هذه الوثائق.','تعذّر تحميل الوثائق.','إعادة المحاولة','تنزيل الوثيقة','معرّف العبوة'],
};
export default function RestrictedCatalog({lang:language,permissions}){
 const ctx=useContext(Locale);
 const lang=language||ctx?.lang||'en', t=words[lang]||words.en;
 const allowed=Array.isArray(permissions)&&permissions.includes('catalog.restricted');
 const [state,setState]=useState({status:'loading',rows:[]}), [retry,setRetry]=useState(0);
 useEffect(()=>{
  const controller=new AbortController();
  setState({status:allowed?'loading':'denied',rows:[]});
  if(!allowed)return ()=>controller.abort();
  (async()=>{
    try{
     const response=await fetch('/api/v1/catalog/restricted-documents/',{credentials:'same-origin',cache:'no-store',redirect:'error',headers:{Accept:'application/json'},signal:controller.signal});
     if(controller.signal.aborted)return;
     if(response.status===401||response.status===403){setState({status:response.status===401?'expired':'denied',rows:[]});return;}
     if(!response.ok)throw new Error('Could not load');
     const rows=restrictedRows(await response.json());
     if(!controller.signal.aborted)setState({status:'ready',rows});
    }catch{if(!controller.signal.aborted)setState({status:'failed',rows:[]});}
  })();
  return ()=>controller.abort();
 },[allowed,retry]);
 if(!allowed)return null;
 const {status,rows}=state;
 return <section className="card" aria-labelledby="partner-documents-title">
 <div className="line"><h2 id="partner-documents-title"><LockKeyhole size={19} aria-hidden="true"/> {t[0]}</h2>
 <button className="icon" type="button" title={t[7]} aria-label={t[7]} onClick={()=>setRetry(v=>v+1)}><RefreshCw size={17}/></button></div>
 <p>{t[1]}</p>
 {status!=='ready'?<p role="status">{t[({loading:2,expired:4,denied:5,failed:6})[status]||6]}</p>:!rows.length?<p role="status">{t[3]}</p>:<ul style={{listStyle:'none',padding:0,margin:0,display:'grid',gap:'0.75rem'}}>{rows.map(row=><li key={row.id} style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) auto',alignItems:'center',gap:'1rem',borderBlockEnd:'1px solid currentColor',paddingBlock:'1rem'}}><div style={{minWidth:0,overflowWrap:'anywhere'}}><strong>{row[lang]||row.en||row.ar||row.fr||row.ru}</strong><br/><small>{t[9]}: <bdi>{row.skuCode||row.sku}</bdi></small></div><a href={row.url} download rel="noopener" aria-label={`${t[8]} ${row[lang]||row.en||''}`}><Download size={18}/><span className="srOnly">{t[8]}</span></a></li>)}</ul>}
 </section>;
}
