"use client";
import {useContext} from "react";
import {ExternalLink, Plus, ArrowUpRight} from "lucide-react";
import {Locale,Icon,Table} from "./ui";
import {sitePage,systemPaths,pageModules,pageHref} from "./navigation.js";

export function PageWorkspace({path,records,loading,loadError,allowed,choose,canWrite,canCreate,create,open,contentLang}) {
  const {t}=useContext(Locale);
  const system=systemPaths.has(path);
  const main=records.find(r=>r.module==="Pages");
  const activeMain=main&&main.status!=="archived";
  const optionalEmpty=pageModules.filter(m=>!["Pages","Sections"].includes(m)&&allowed.includes(m)&&canCreate(m)&&!records.some(r=>r.module===m));
  return <div className="page-workspace">
    <section className="card page-overline">
      <div><strong>{t(sitePage(path)?.[1]||"Pages")}</strong><code dir="ltr">{pageHref(contentLang,path)}</code></div>
      <a className="secondary-action page-view" href={pageHref(contentLang,path)} target="_blank" rel="noreferrer"><ExternalLink size={16}/>{t("site")}</a>
    </section>
    {system?<section className="card content-empty"><Icon name="Settings" size={30}/><p>{t("systemPageNote")}</p></section>:<>
      <p className="page-hint">{t("pageScopeNote")}</p>
      {loading?<div className="card content-empty" role="status">{t("loading")}</div>:loadError?null:
        pageModules.filter(m=>allowed.includes(m)&&(["Pages","Sections"].includes(m)||records.some(r=>r.module===m))).map(module=>{
          const items=records.filter(r=>r.module===module);
          const mayAdd=canCreate(module)&&(module==="Pages"?!main:activeMain&&(module!=="SEO"||!items.length));
          return <section className="card scoped-card" key={module}>
            <div className="line"><h2><Icon name={module} size={20}/>{t(module)}</h2>
              {mayAdd&&<button className="link" onClick={()=>create(module,path,main?.id)}><Plus size={16}/>{t("add")}</button>}
            </div>
            {items.length?<Table items={items} choose={choose} write={canWrite(module)} compact/>:<p className="scoped-empty">{t(module==="Pages"?"noPageRecord":"nothing")}</p>}
          </section>;
        })}
      {!loading&&!loadError&&activeMain&&optionalEmpty.length>0&&<div className="card page-addons">
        <strong>{t("addRelated")}</strong>
        <div>{optionalEmpty.map(module=><button key={module} type="button" className="link" onClick={()=>create(module,path,main.id)}><Plus size={15}/>{t(module)}</button>)}</div>
      </div>}
    </>}
    {path==="quality-certifications"&&allowed.includes("Certificates")&&<button className="card scoped-jump" onClick={()=>open("Certificates")}><Icon name="Certificates"/>{t("Certificates")}<ArrowUpRight size={17}/></button>}
    {path==="manufacturing-technology"&&allowed.includes("Factory")&&<button className="card scoped-jump" onClick={()=>open("Factory")}><Icon name="Factory"/>{t("Factory")}<ArrowUpRight size={17}/></button>}
    {path==="catalogs"&&allowed.includes("Catalogs")&&<button className="card scoped-jump" onClick={()=>open("Catalogs")}><Icon name="Catalogs"/>{t("Catalogs")}<ArrowUpRight size={17}/></button>}
  </div>
}
