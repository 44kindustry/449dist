import {getCatalog,getVersion,getAsset} from "./distribution.js";
async function run(){
  const h=document.querySelector("#heading"),m=document.querySelector("#message"),a=document.querySelector("#download"),s=document.querySelector("#checksum");
  try{
    const q=new URLSearchParams(location.search),id=q.get("product"),kind=q.get("asset");
    const p=(await getCatalog()).find(p=>p.id===id);
    if(!p||!["installer","update"].includes(kind)) throw new Error("Invalid download");
    const v=await getVersion(id),asset=getAsset(v,kind);
    h.textContent=p.name;
    if(!asset){m.textContent="준비 중입니다. 등록된 다운로드 파일이 없습니다.";return;}
    m.textContent="v"+v.version+" · "+asset.name+" · "+(asset.sizeBytes/1048576).toFixed(2)+" MB";
    s.textContent="SHA-256: "+asset.sha256;
    a.href=asset.url;a.hidden=false;location.assign(asset.url);
  }catch{h.textContent="다운로드 확인 불가";m.textContent="배포 정보를 확인할 수 없습니다. 배포센터에서 다시 시도해 주세요.";}
}
run();
