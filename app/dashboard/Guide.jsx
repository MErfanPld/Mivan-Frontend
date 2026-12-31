"use client";
import {useContext} from "react";
import {Locale} from "./ui";
import {roleLabel} from "./access";

export default function Guide({session}){
  const {t}=useContext(Locale);
  const roles=[["Super Admin","guideSuper"],["Site Manager","guideManager"],["Employee","guideEmployee"]];
  const current=roleLabel(session);
  return <div className="studio-guide">
    <p className="note">{t("guideIntro")}</p>
    <h3>{t("accessGuide")}</h3>
    <div className="guide-role-grid">{roles.map(([name,desc])=><section className={"guide-role"+(current===name?" current":"")} key={name}><strong>{t(name)}</strong><p>{t(desc)}</p></section>)}</div>
    <div className="guide-steps">{["guidePages","guideCatalog","guideArticles","guideSave","guideMessages","guideSEO","guideAccounts","guideSafety","guideMedia","guideAppearance"].map(key=><p key={key}>{t(key)}</p>)}</div>
  </div>;
}
