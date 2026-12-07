const downloadRoot="https://github.com/44kindustry/449dist/releases/download/";
const idPattern=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const versionPattern=/^\d+\.\d+\.\d+$/;
export function validId(id){return typeof id==="string"&&idPattern.test(id);}
function versionFor(id,tag){
  if(typeof tag!=="string"||!validId(id))return null;
  const prefixes=[id+"-v"];
  if(id==="printbridge-server"||id==="printbridge-client")prefixes.push("printbridge-v");
  for(const prefix of prefixes)if(tag.startsWith(prefix)){
    const v=tag.slice(prefix.length);if(versionPattern.test(v))return v;
  }
  return null;
}
function namesFor(id,version,kind){
  const names=[id+(kind==="installer"?"-setup.exe":"-update.zip")];
  if(id==="printbridge-server")names.push(kind==="installer"?"PrintBridgeServer_Setup_v"+version+".exe":"PrintBridgeServer_Update_v"+version+".zip");
  if(id==="printbridge-client")names.push(kind==="installer"?"PrintBridgeClient_Setup_v"+version+".exe":"PrintBridgeClient_Update_v"+version+".zip");
  if(id==="printbridge-client"&&kind==="installer")names.push("449Industries_PrintBridge_Setup_v"+version.replace(/\./g,"_")+".exe");
  if(kind==="update"&&id==="printbridge-server")names.push("PrintBridge_server_Update_"+version+".zip");
  if(kind==="update"&&id==="printbridge-client")names.push("PrintBridge_client_Update_"+version+".zip");
  return names;
}
function validAsset(id,version,tag,kind,a){
  return !!(a&&namesFor(id,version,kind).includes(a.name)&&a.url===downloadRoot+tag+"/"+a.name&&/^[a-f0-9]{64}$/i.test(a.sha256||"")&&Number.isSafeInteger(a.sizeBytes)&&a.sizeBytes>0);
}
export function getAsset(v,kind){
  if(!v||!["installer","update"].includes(kind)||v.status!=="ready"||!validId(v.productId)||!versionPattern.test(v.version||"")||versionFor(v.productId,v.releaseTag)!==v.version)return null;
  const a=v.assets?.[kind];return validAsset(v.productId,v.version,v.releaseTag,kind,a)?a:null;
}
function normalizeAsset(id,version,release,kind){
  for(const name of namesFor(id,version,kind)){
    const x=(release.assets||[]).find(a=>a.name===name&&a.state==="uploaded");
    if(!x)continue;
    const a={name:x.name,url:x.browser_download_url,sha256:typeof x.digest==="string"&&x.digest.startsWith("sha256:")?x.digest.slice(7):null,sizeBytes:x.size};
    if(validAsset(id,version,release.tag_name,kind,a))return a;
  }
  return null;
}
function compare(a,b){const x=a.split(".").map(Number),y=b.split(".").map(Number);for(let i=0;i<3;i++){if(x[i]!==y[i])return x[i]-y[i];}return 0;}
export function resolveVersion(product,releases){
  const id=product.id;
  const empty={schemaVersion:1,productId:id,channel:"stable",status:"preparing",developmentVersion:product.developmentVersion||null,version:null,publishedAt:null,releaseTag:null,minimumUpdaterVersion:null,assets:{installer:null,update:null},releaseNotes:null};
  const candidates=[];
  for(const r of releases){
    if(r.draft!==false||r.prerelease!==false||!r.published_at)continue;
    const version=versionFor(id,r.tag_name);if(!version)continue;
    const assets={installer:normalizeAsset(id,version,r,"installer"),update:normalizeAsset(id,version,r,"update")};
    if(!assets.installer&&!assets.update)continue;
    candidates.push({...empty,status:"ready",version,publishedAt:r.published_at,releaseTag:r.tag_name,assets,releaseNotes:r.body||null});
  }
  candidates.sort((a,b)=>compare(b.version,a.version)||Number(b.releaseTag.startsWith(id+"-v"))-Number(a.releaseTag.startsWith(id+"-v"))||String(b.publishedAt).localeCompare(String(a.publishedAt)));
  return candidates[0]||empty;
}
export async function listReleases(fetcher=fetch,token=null){
  const all=[];for(let page=1;;page++){
    const headers={Accept:"application/vnd.github+json"};if(token)headers.Authorization="Bearer "+token;
    const response=await fetcher("https://api.github.com/repos/44kindustry/449dist/releases?per_page=100&page="+page,{headers,cache:"no-store"});
    if(!response.ok)throw new Error("GitHub Releases HTTP "+response.status);
    const items=await response.json();if(!Array.isArray(items))throw new Error("Invalid releases response");
    all.push(...items);if(items.length<100)return all;
  }
}
