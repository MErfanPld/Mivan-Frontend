'use client';
import SiteLink from "./SiteLink";
import {useEffect,useRef,useState} from 'react';
import {Language} from './interactions';
import {choose,media,url} from './data';
const group=(node,l)=>node?.title?.[l]||node?.title?.en||'';
export default function FinalNavigation({l,paths,light,siteNav}) {
  const {labels,brand,logo,tree=[]}=siteNav, L=labels[l], dialog=useRef(null), opener=useRef(null), backFocus=useRef(null);
  const [stack,setStack]=useState([]),[opened,setOpened]=useState(false);
  const depth=stack.length,current=stack.at(-1), root=stack[0], productMode=root?.path==='products';
  const close=()=>dialog.current?.close();
  useEffect(()=>{if(dialog.current?.open)dialog.current.close();},[paths,l]);
  const closeOnNavigate=e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&e.button===0)close();};
  function drill(node){backFocus.current=null;setStack(s=>[...s,node]);}
  function back(){backFocus.current=current?.path;setStack(s=>s.slice(0,-1));}
  useEffect(()=>{if(!opened)return;const d=dialog.current;if(!d?.open)return;d.scrollTop=0;const controls=[...d.querySelectorAll('.menu-levels a,.menu-levels button')];(controls.find(el=>el.dataset.path===backFocus.current)||controls[0]||d.querySelector('.close'))?.focus({preventScroll:true});backFocus.current=null;},[opened,stack]);
  const mark=(dark,cls)=><SiteLink className={cls} href={url(l)}><img alt={brand[l]} src={logo||media(dark?'mivan-crest.webp':'mivan-crest-light.webp')} width="82" height="82"/></SiteLink>;
  const link=(node,caption=group(node,l))=><SiteLink onClick={closeOnNavigate} key={node.path} data-path={node.path} href={url(l,node.path)} aria-current={paths===node.path?'page':undefined}>{caption}</SiteLink>;
  const overview=choose(l,'Explore Products','استكشف المنتجات','Explorer les produits','Посмотреть продукцию');
  const branch=(node)=><div className="catalog-mega-group" key={node.path}><SiteLink onClick={closeOnNavigate} href={url(l,node.path)} aria-current={paths===node.path?'page':undefined}>{group(node,l)}</SiteLink>{node.children?.length>0&&<ul>{node.children.map(child=><li key={child.path}>{child.children?.length?<button type="button" data-path={child.path} onClick={()=>drill(child)}>{group(child,l)}<i aria-hidden="true"/></button>:link(child)}</li>)}</ul>}</div>;
  return <>
    <header id="top" className={'nav '+(light?'on-light':'')}><button ref={opener} className="menu-open" onClick={()=>{setStack([]);dialog.current.showModal();setOpened(true);}} aria-haspopup="dialog" aria-controls="public-navigation" aria-expanded={opened}><i aria-hidden="true"/>{L.menu}</button>{mark(light,'nav-mark')}<Language l={l} paths={paths} localLabels={labels}/></header>
    <dialog id="public-navigation" className={'nav-panel refined-panel final-navigation '+(productMode?'catalog-mega':'')} ref={dialog} aria-label={L.menu} onClose={()=>{setOpened(false);opener.current?.focus({preventScroll:true});}} onClick={e=>{if(e.target!==dialog.current)return;const r=dialog.current.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}}>
      <div className="nav-sheet" data-depth={depth}><div className="panel-top">{depth?<button type="button" className="previous" aria-label={choose(l,'Back','رجوع','Retour','Назад')} onClick={back}><i aria-hidden="true"/></button>:<span aria-hidden="true"/>}{mark(true,'panel-mark')}<button className="close" onClick={close} aria-label={L.close}/></div>
      <nav className="menu-levels" aria-label={current?group(current,l):L.menu}>
        {!current?<div className="main-list active-level">{tree.map(node=>node.children?.length?<button key={node.path} data-path={node.path} onClick={()=>drill(node)}>{group(node,l)}<i aria-hidden="true"/></button>:link(node))}</div>:
          productMode&&depth===1?<div className="sub-list active-level"><strong>{group(current,l)}</strong>{link(current,overview)}<div className="catalog-mega-grid">{(current.children||[]).map(branch)}</div></div>:
          <div className="sub-list active-level" key={current.path}><strong>{group(current,l)}</strong>{productMode&&link(current,group(current,l))}{root?.path==='news'&&link(current,choose(l,'All news','جميع الأخبار','Toutes les actualités','Все новости'))}{(current.children||[]).map(node=>node.children?.length?<button data-path={node.path} key={node.path} onClick={()=>drill(node)}>{group(node,l)}<i aria-hidden="true"/></button>:link(node))}</div>}
      </nav><img className="menu-media" src={media(productMode?'mivan-citrus-editorial.webp':root?.path==='manufacturing-technology'?'film-trade.webp':'film-story.webp')} alt="" loading="lazy"/></div>
    </dialog>
  </>;
}
