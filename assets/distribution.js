import {validId,resolveVersion,listReleases,getAsset} from "./releases.js";
export {getAsset};
export async function getJSON(path){
  const response=await fetch(new URL(path,document.baseURI),{cache:"no-store"});
  if(!response.ok)throw new Error("HTTP "+response.status);
  return response.json();
}
let catalogPromise, releasesPromise;
export async function getCatalog(){
  if(!catalogPromise)catalogPromise=getJSON("catalog.json").then(data=>{
    if(data.schemaVersion!==1||!Array.isArray(data.products))throw new Error("Invalid catalog");
    return data.products.filter(p=>validId(p.id));
  });
  return catalogPromise;
}
export async function getVersion(id){
  if(!validId(id))throw new Error("Invalid product ID");
  const product=(await getCatalog()).find(p=>p.id===id);
  if(!product)throw new Error("Unknown product");
  if(!releasesPromise)releasesPromise=listReleases();
  try{return resolveVersion(product,await releasesPromise);}
  catch(error){
    // A cached manifest is not proof that an asset still exists. Fail closed.
    throw error;
  }
}
export function stableLink(id,kind){return "download.html?product="+encodeURIComponent(id)+"&asset="+encodeURIComponent(kind);}
