export const categories={
  ui:['사용자 인터페이스','User interface'],data:['데이터베이스','Database'],net:['네트워크','Network'],
  graphics:['그래픽','Graphics'],charts:['차트','Charts'],reports:['리포팅','Reporting'],
  files:['파일과 압축','Files & archives'],tools:['개발 도구','Developer tools'],other:['기타','Other']
};
export const types={
  component:['컴포넌트','Component'],library:['라이브러리','Library'],extension:['IDE 확장','IDE extension'],
  theme:['테마','Theme'],template:['템플릿','Template'],binding:['외부 API','Binding'],tool:['도구','Tool']
};
const slug=/^[a-z][a-z0-9-]{0,47}$/;
const version=/^(0|[1-9]\d{0,7})\.(0|[1-9]\d{0,7})\.(0|[1-9]\d{0,7})$/;
const plain=(s,n)=>typeof s==='string'&&s.trim()&&s.length<=n&&!/[\x00-\x1f]/.test(s);
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
export function validate(p){
  const check=(ok,key)=>{if(!ok)throw Error('Invalid package field: '+key)};
  check(object(p),'manifest');
  const keys='name version title type category description author license repository commit entry platforms requires dependencies example'.split(' ');
  check(Object.keys(p).every(k=>keys.includes(k)),'unknown');
  check(plain(p.name,48)&&slug.test(p.name)&&p.name!=='submit','name');
  check(plain(p.version,32)&&version.test(p.version),'version');
  check(plain(p.title,80)&&plain(p.author,80),'title/author');
  check(plain(p.type,20)&&Object.hasOwn(types,p.type)&&plain(p.category,20)&&Object.hasOwn(categories,p.category),'type/category');
  check(object(p.description)&&Object.keys(p.description).length===2&&['ko','en'].every(k=>plain(p.description[k],600)),'description');
  check(plain(p.license,80)&&/^[\w.+-]+$/.test(p.license),'license');
  check(plain(p.repository,160)&&/^https:\/\/github\.com\/[a-z\d-]+\/[a-z\d_-][a-z\d_.-]*$/i.test(p.repository),'repository');
  check(plain(p.commit,40)&&/^[a-f0-9]{40}$/.test(p.commit),'commit');
  check(plain(p.entry,200)&&p.entry.split('/').every(s=>/^[\w-][\w.-]*$/.test(s)),'entry');
  check(Array.isArray(p.platforms)&&p.platforms.length===1&&p.platforms[0]==='win64','platforms');
  check(object(p.requires)&&Object.keys(p.requires).length===1&&plain(p.requires.lumistudio,32)&&p.requires.lumistudio.startsWith('>=')&&version.test(p.requires.lumistudio.slice(2)),'requires');
  check(object(p.dependencies)&&Object.entries(p.dependencies).every(([k,v])=>slug.test(k)&&k!==p.name&&plain(v,32)&&version.test(v)),'dependencies');
  check(p.example===undefined||typeof p.example==='boolean','example');
  return p;
}
export function validateAll(list){
  if(!Array.isArray(list)||!list.length)throw Error('Empty registry');
  const seen=new Map(), repos=new Map();
  for(const p of list){
    validate(p);
    const id=p.name+'@'+p.version;
    if(seen.has(id)||repos.has(p.name)&&repos.get(p.name)!==p.repository)throw Error('Conflicting package '+id);
    seen.set(id,p);repos.set(p.name,p.repository);
  }
  const done=new Set(),active=new Set();
  function visit(id){
    if(done.has(id))return;
    if(!seen.has(id)||active.has(id))throw Error('Missing or cyclic dependency '+id);
    active.add(id);
    for(const [name,v] of Object.entries(seen.get(id).dependencies))visit(name+'@'+v);
    active.delete(id);done.add(id);
  }
  for(const id of seen.keys())visit(id);
  return list;
}
