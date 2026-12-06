import {getCatalog,getVersion,getAsset,stableLink} from "./distribution.js";
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
function action(p,v,kind,failed){
  const a=getAsset(v,kind), label=kind==="installer"?"설치 EXE":"업데이트 ZIP";
  if(a){const link=el("a","action "+(kind==="installer"?"primary":""),label+" 다운로드 ↓");link.href=stableLink(p.id,kind);link.title=a.name;return link;}
  const button=el("button","action",label+(failed?" · 확인 불가":" · 준비 중"));button.type="button";button.disabled=true;return button;
}
function card(p,v,failed){
  const ready=!!(getAsset(v,"installer")||getAsset(v,"update"));
  const root=el("article","product");
  const top=el("div","product-top");top.append(el("span","glyph",p.icon),el("span","status"+(ready?" ready":""),failed?"확인 불가":ready?"배포 중":"준비 중"));
  const heading=el("div");heading.append(el("div","eyebrow",p.category),el("h3","",p.name));
  const version=el("div","version");version.append(el("small","","현재 배포 버전"),el("strong","",failed?"확인 불가":ready?"v"+v.version:"미배포"));
  if(v.developmentVersion&&v.developmentVersion!==v.version)version.append(el("small","","개발 버전 v"+v.developmentVersion));
  const actions=el("div","actions");actions.append(action(p,v,"installer",failed),action(p,v,"update",failed));
  root.append(top,heading,el("p","",p.description),version,actions);return root;
}
async function init(){
  const featured=document.querySelector("#featured"),other=document.querySelector("#other");
  try{
    const products=await getCatalog();
    const result=await Promise.all(products.map(async p=>{try{return card(p,await getVersion(p.id),false);}catch{return card(p,{},true);}}));
    featured.replaceChildren();other.replaceChildren();
    products.forEach((p,i)=>(p.group==="PrintBridge"?featured:other).append(result[i]));
  }catch{featured.replaceChildren(el("p","","배포 정보를 불러오지 못했습니다. 새로고침 후 다시 확인해 주세요."));}
}
init();
