"use client";
import {useEffect,useRef} from "react";
import {api} from "./api";
// Client effect counts a genuinely displayed page, not Next.js prefetch or
// API/media requests. No fingerprint, visit cookie or browser ID is created.
export default function PublicPageView({lang,path}){
  const last=useRef(null);
  useEffect(()=>{
    const key=lang+"/"+path;
    const record=()=>{
      if(document.visibilityState!=="visible"||last.current===key)return;
      last.current=key;
      api.pageview(path,lang).catch(()=>{});
    };
    record();document.addEventListener("visibilitychange",record);
    return()=>document.removeEventListener("visibilitychange",record);
  },[lang,path]);
  return null;
}
