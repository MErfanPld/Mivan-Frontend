"use client";
import {useEffect,useId,useRef} from "react";
import {choose} from "./data";
import "./inquiry-result.css";

export default function InquiryResult({l,result,onClose}){
 const t=(...v)=>choose(l,...v), dialog=useRef(null), id=useId();
 const success=result?.kind==="success";
 useEffect(()=>{
   const element=dialog.current;
   if(result&&element&&!element.open)element.showModal();
 },[result]);
 if(!result)return null;
 const close=()=>dialog.current?.close();
 const title=success?t("Message sent","تم إرسال الرسالة","Message envoyé","Сообщение отправлено"):
   t("Message not confirmed","لم يتم تأكيد الإرسال","Envoi non confirmé","Отправка не подтверждена");
 const body=success?t(
   "Thank you for contacting MIVAN. We have received your message.",
   "شكرًا لتواصلك مع ميوان. لقد استلمنا رسالتك.",
   "Merci d’avoir contacté MIVAN. Nous avons bien reçu votre message.",
   "Благодарим за обращение в MIVAN. Мы получили ваше сообщение."):
   result.rateLimited?t("Too many requests. Please try again later.","تم إرسال طلبات كثيرة. يرجى المحاولة لاحقًا.","Trop de demandes. Réessayez plus tard.","Слишком много запросов. Повторите попытку позже."):
   t("We couldn’t confirm that your message was received. Please check your details and try again.","تعذّر تأكيد استلام رسالتك. تحقق من بياناتك وحاول مرة أخرى.","Nous n’avons pas pu confirmer la réception de votre message. Vérifiez vos informations et réessayez.","Не удалось подтвердить получение сообщения. Проверьте данные и повторите попытку.");
 return <dialog ref={dialog} className="inquiry-result" dir={l==="ar"?"rtl":"ltr"} lang={l}
   aria-labelledby={id+"-title"} aria-describedby={id+"-body"}
   onCancel={event=>{event.preventDefault();close();}} onClose={onClose}
   onClick={event=>{if(event.target===dialog.current)close();}}>
   <div className="inquiry-result-card">
     <button type="button" className="inquiry-result-close" onClick={close} aria-label={t("Close","إغلاق","Fermer","Закрыть")}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
     <div className={"inquiry-result-icon "+(success?"success":"error")} aria-hidden="true">
       <svg viewBox="0 0 48 48" width="38" height="38" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">{success?<path d="m12 24 8 8 16-16"/>:<path d="m15 15 18 18m0-18L15 33"/>}</svg>
     </div>
     <p className="inquiry-result-brand">MIVAN</p>
     <h2 id={id+"-title"}>{title}</h2>
     <p id={id+"-body"} className="inquiry-result-copy">{body}</p>
     <button autoFocus type="button" className="inquiry-result-action" onClick={close}>{success?t("Done","تم","Terminé","Готово"):t("Back to form","العودة إلى النموذج","Revenir au formulaire","Вернуться к форме")}</button>
   </div>
 </dialog>;
}
