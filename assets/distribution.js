const repo = "https://github.com/44kindustry/449dist/releases/download/";
const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const versionPattern = /^\d+\.\d+\.\d+$/;
export async function getJSON(path) {
  const response = await fetch(new URL(path, document.baseURI), {cache:"no-store"});
  if (!response.ok) throw new Error("HTTP "+response.status);
  return response.json();
}
export async function getCatalog(){
  const data=await getJSON("catalog.json");
  if(data.schemaVersion!==1 || !Array.isArray(data.products)) throw new Error("Invalid catalog");
  return data.products.filter(p=>idPattern.test(p.id));
}
export async function getVersion(id){
  if(!idPattern.test(id)) throw new Error("Invalid product ID");
  const v=await getJSON("programs/"+id+"/version.json");
  if(v.schemaVersion!==1 || v.productId!==id || v.channel!=="stable") throw new Error("Invalid manifest");
  return v;
}
export function getAsset(v,kind){
  if(!["installer","update"].includes(kind) || v.status!=="ready" || !versionPattern.test(v.version||"") || !idPattern.test(v.productId||"")) return null;
  const tag=v.productId+"-v"+v.version;
  const filename=v.productId+(kind==="installer"?"-setup.exe":"-update.zip");
  const a=v.assets?.[kind];
  if(v.releaseTag!==tag || !a || a.name!==filename || a.url!==repo+tag+"/"+filename || !/^[a-f0-9]{64}$/i.test(a.sha256||"") || !Number.isSafeInteger(a.sizeBytes) || a.sizeBytes<=0) return null;
  return a;
}
export function stableLink(id,kind){
  return "download.html?product="+encodeURIComponent(id)+"&asset="+encodeURIComponent(kind);
}
