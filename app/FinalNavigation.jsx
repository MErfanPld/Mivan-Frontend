'use client';
import SiteLink from "./SiteLink";
import {useCallback,useEffect,useRef,useState} from 'react';
import {Language} from './interactions';
import {choose,media,url} from './data';
const group=(node,l)=>node?.title?.[l]||node?.title?.en||'';
export default function FinalNavigation({l,paths,light,siteNav}) {
  const {labels,brand,logo,tree=[]}=siteNav, L=labels[l], dialog=useRef(null), opener=useRef(null), backFocus=useRef(null), closeTimer=useRef(null), closingRef=useRef(false), scrollHistory=useRef([]);
  const [stack,setStack]=useState([]),[opened,setOpened]=useState(false),[closing,setClosing]=useState(false),[motion,setMotion]=useState("forward");
  const depth=stack.length,current=stack.at(-1), root=stack[0], productMode=root?.path==='products';
  const finishClose=useCallback(()=>{
    clearTimeout(closeTimer.current);closeTimer.current=null;
    if(dialog.current?.open)dialog.current.close();
  },[]);
  const close=useCallback(()=>{
    if(!dialog.current?.open||closingRef.current)return;
    closingRef.current=true;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){finishClose();return;}
    setClosing(true);closeTimer.current=setTimeout(finishClose,300);
  },[finishClose]);
  useEffect(()=>{if(dialog.current?.open)close();},[paths,l,close]);
  useEffect(()=>()=>clearTimeout(closeTimer.current),[]);
  const closeOnNavigate=e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&e.button===0)close();};
  function open(){if(dialog.current?.open)return;closingRef.current=false;setClosing(false);backFocus.current=null;scrollHistory.current=[];setMotion("forward");setStack([]);dialog.current.showModal();setOpened(true);}
  function drill(node){if(closingRef.current)return;scrollHistory.current.push(dialog.current?.scrollTop||0);backFocus.current=null;setMotion("forward");setStack(s=>[...s,node]);}
  function back(){if(closingRef.current)return;backFocus.current={path:current?.path,scroll:scrollHistory.current.pop()||0};setMotion("backward");setStack(s=>s.slice(0,-1));}
  useEffect(()=>{if(!opened)return;const d=dialog.current;if(!d?.open||closingRef.current)return;const returnFocus=backFocus.current;d.scrollTop=returnFocus?.scroll||0;const controls=[...d.querySelectorAll('.menu-levels a,.menu-levels button')];(controls.find(el=>el.dataset.path===returnFocus?.path)||controls[0]||d.querySelector('.close'))?.focus({preventScroll:true});backFocus.current=null;},[opened,stack]);
  const mark=(dark,cls)=><SiteLink className={cls} href={url(l)}><img alt={brand[l]} src={logo||media(dark?'mivan-crest.webp':'mivan-crest-light.webp')} width="82" height="82"/></SiteLink>;
  const link=(node,caption=group(node,l))=><SiteLink onClick={closeOnNavigate} key={node.path} data-path={node.path} href={url(l,node.path)} aria-current={paths===node.path?'page':undefined}>{caption}</SiteLink>;
  const overview=choose(l,'Explore Products','استكشف المنتجات','Explorer les produits','Посмотреть продукцию');
  const branch=(node)=><div className="catalog-mega-group" key={node.path}><SiteLink onClick={closeOnNavigate} data-path={node.path} href={url(l,node.path)} aria-current={paths===node.path?'page':undefined}>{group(node,l)}</SiteLink>{node.children?.length>0&&<ul>{node.children.map(child=><li key={child.path}>{child.children?.length?<button type="button" data-path={child.path} onClick={()=>drill(child)}>{group(child,l)}<i aria-hidden="true"/></button>:link(child)}</li>)}</ul>}</div>;
  return <>
    <header id="top" className={'nav '+(light?'on-light':'')}><button ref={opener} className="menu-open" onClick={open} aria-haspopup="dialog" aria-controls="public-navigation" aria-expanded={opened}><i aria-hidden="true"/>{L.menu}</button>{mark(light,'nav-mark')}<Language l={l} paths={paths} localLabels={labels}/></header>
    <dialog id="public-navigation" className={'nav-panel refined-panel final-navigation '+(productMode?'catalog-mega':'')} ref={dialog} aria-label={L.menu} data-closing={closing?"true":undefined} onCancel={e=>{e.preventDefault();close();}} onAnimationEnd={e=>{if(e.target===dialog.current&&closingRef.current&&e.animationName.startsWith('nav-panel-exit'))finishClose();}} onClose={()=>{if(dialog.current?.open)return;clearTimeout(closeTimer.current);closeTimer.current=null;closingRef.current=false;setClosing(false);setOpened(false);setStack([]);setMotion("forward");opener.current?.focus({preventScroll:true});}} onClick={e=>{if(e.target!==dialog.current)return;const r=dialog.current.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}}>
      <div className="nav-sheet" data-depth={depth}><div className="panel-top">{depth?<button type="button" className="previous" aria-label={choose(l,'Back','رجوع','Retour','Назад')} onClick={back}><i aria-hidden="true"/></button>:<span aria-hidden="true"/>}{mark(true,'panel-mark')}<button className="close" onClick={close} aria-label={L.close}/></div>
      <nav className="menu-levels" data-motion={motion} aria-label={current?group(current,l):L.menu}>
        {!current?<div className="main-list active-level" key="root">{tree.map(node=>node.children?.length?<button key={node.path} data-path={node.path} onClick={()=>drill(node)}>{group(node,l)}<i aria-hidden="true"/></button>:link(node))}</div>:
          productMode&&depth===1?<div className="sub-list active-level" key={current.path}><strong>{group(current,l)}</strong>{link(current,overview)}<div className="catalog-mega-grid">{(current.children||[]).map(branch)}</div></div>:
          <div className="sub-list active-level" key={current.path}><strong>{group(current,l)}</strong>{productMode&&link(current,group(current,l))}{root?.path==='news'&&link(current,choose(l,'All news','جميع الأخبار','Toutes les actualités','Все новости'))}{(current.children||[]).map(node=>node.children?.length?<button data-path={node.path} key={node.path} onClick={()=>drill(node)}>{group(node,l)}<i aria-hidden="true"/></button>:link(node))}</div>}
      </nav><img className="menu-media" src={media(productMode?'mivan-citrus-editorial.webp':root?.path==='manufacturing-technology'?'film-trade.webp':'film-story.webp')} alt="" loading="lazy"/></div>
    </dialog>
  </>;
}
