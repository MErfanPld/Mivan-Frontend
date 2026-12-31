const plain=v=>String(v??"").replace(/[\x00-\x09\x0b-\x1f]/g," ").slice(0,360);
function lines(value,path=[]){
  if(Array.isArray(value))return value.flatMap(v=>lines(v,path));
  if(value&&typeof value==="object")return Object.entries(value).flatMap(([k,v])=>lines(v,[...path,k]));
  return [[path,plain(value)]];
}
// Common DRF/validation messages are localized; specific unknown rules retain
// the server's human-readable explanation rather than guess at a restriction.
function reason(value,t){
 const text=plain(value);
 if(/required|may not be blank|cannot be blank|must not be blank|empty value/i.test(text))return t("fieldRequired");
 if(/valid email|email address/i.test(text))return t("fieldEmail");
 if(/already exists|must be unique|unique constraint/i.test(text))return t("fieldDuplicate");
 if(/invalid choice|not a valid choice|unsupported (choice|value)/i.test(text))return t("fieldChoice");
 if(/valid URL/i.test(text))return t("fieldUrl");
 const max=text.match(/(?:no more than|at most|maximum(?: of)?)\s*(\d+)\s*characters?/i);
 if(max)return t("fieldMax").replace("{n}",max[1]);
 const min=text.match(/(?:at least|minimum(?: of)?)\s*(\d+)\s*characters?/i);
 if(min)return t("fieldMin").replace("{n}",min[1]);
 if(/valid number|valid integer|a number is required/i.test(text))return t("fieldNumber");
 return text;
}
export function studioError(error,t,context=""){
 const status=error?.status||0;
 if(context==="login"&&(status===401||status===403))return t("loginInvalid");
 if(status===401)return t("sessionExpired");
 if(status===403)return t("forbidden");
 if(status===404)return t("missingRecord");
 if(status===409)return t("conflictNotice");
 if(status===413)return t("invalidFile");
 if(status===429)return t("rateNotice");
 if(status>=500||!status)return t("serverUnavailable");
 const details=error?.fields?lines(error.fields).filter(([,v])=>v):[];
 if(details.length){
  return t("validationNotice")+"\n"+details.slice(0,12).map(([path,val])=>{
   const key=path.filter(k=>k!=="fields").at(-1)||"details";
   const label=key==="non_field_errors"||key==="body"?t("details"):t(key);
   return "• "+label+": "+reason(val,t);
  }).join("\n");
 }
 const message=plain(error?.message);
 if(message&&!/^(invalid data\.?|invalid fields\.?|bad request\.?|request failed\.?|request rejected\.?)$/i.test(message))return reason(message,t);
 return t("validationNotice");
}
