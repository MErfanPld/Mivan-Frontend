import Link from "next/link";
export function isInternalPageHref(href){
 return typeof href==="string"&&/^\/(?:en|ar|fr|ru)(?:\/|$)/.test(href)&&!href.startsWith("//");
}
export default function SiteLink({href,target,download,...props}){
 if(isInternalPageHref(href)&&(!target||target==="_self")&&download===undefined)return <Link href={href} target={target} prefetch={false} {...props}/>;
 return <a href={href} target={target} download={download} {...props}/>;
}
