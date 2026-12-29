import {readdirSync,readFileSync,writeFileSync,lstatSync} from 'node:fs';
import {validateAll} from './package-format.js';

const list=[];
for(const dir of readdirSync('packages').sort()){
  const base='packages/'+dir;
  if(!lstatSync(base).isDirectory())throw Error(base);
  for(const file of readdirSync(base).sort()){
    const path=base+'/'+file;
    const stat=lstatSync(path);
    if(!stat.isFile()||stat.size>8192)throw Error(path);
    const p=JSON.parse(readFileSync(path,'utf8'));
    if(p.name!==dir||file!==p.version+'.json')throw Error(path);
    list.push(p);
  }
}
validateAll(list);
const releases={};
for(const p of list){
  const repo=p.repository.slice('https://github.com/'.length);
  const raw='https://raw.githubusercontent.com/'+repo+'/'+p.commit+'/'+p.entry;
  const res=await fetch(raw,{method:'HEAD',redirect:'error',signal:AbortSignal.timeout(15000)});
  if(!res.ok)throw Error(raw+' '+res.status);
  if(Object.hasOwn(releases,repo))continue;
  const headers={'User-Agent':'lumiRegistry'};
  if(process.env.GITHUB_TOKEN)headers.Authorization='Bearer '+process.env.GITHUB_TOKEN;
  const response=await fetch('https://api.github.com/repos/'+repo+'/releases?per_page=20',{headers,redirect:'error',signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error('Release lookup '+response.status);
  const rows=(await response.json()).filter(r=>!r.draft&&!r.prerelease).slice(0,10);
  releases[repo]=rows.map(r=>({tag:r.tag_name,date:r.published_at,downloads:r.assets.reduce((sum,a)=>sum+a.download_count,0)}));
}
const json=JSON.stringify({schema:1,packages:list,releases},null,2)+'\n';
if(Buffer.byteLength(json)>900000)throw Error('Index needs pagination');
if(process.argv.includes('--write'))writeFileSync('registry.json',json);
console.log(list.length+' validated package versions');
