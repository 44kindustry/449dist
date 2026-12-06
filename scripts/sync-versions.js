import {readFile,writeFile,mkdir} from "node:fs/promises";
import {resolveVersion,listReleases} from "../assets/releases.js";
const catalog=JSON.parse(await readFile(new URL("../catalog.json",import.meta.url),"utf8"));
const releases=await listReleases(fetch,process.env.GITHUB_TOKEN||null);
for(const p of catalog.products){
  const v=resolveVersion(p,releases);
  const dir=new URL("../programs/"+p.id+"/",import.meta.url);
  await mkdir(dir,{recursive:true});
  await writeFile(new URL("version.json",dir),JSON.stringify(v,null,2)+"\n");
  console.log(p.id,v.version||"preparing");
}
