const $=id=>document.getElementById(id);
let selectedFiles=[], connected=false;
const api='https://api.github.com';
function cfg(){return {owner:$('owner').value.trim(),repo:$('repo').value.trim(),token:$('token').value.trim()}}
function headers(token){return {'Accept':'application/vnd.github+json','Authorization':`Bearer ${token}`,'X-GitHub-Api-Version':'2022-11-28'}}
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),3200)}
function setConnection(msg,ok=false){$('connection').textContent=msg;$('connection').style.color=ok?'#52d6a7':'#93a4bb'}
$('connect').onclick=async()=>{
 const c=cfg(); if(!c.owner||!c.repo||!c.token)return toast('Preenche utilizador, repositório e token.');
 $('connect').disabled=true;setConnection('A verificar…');
 try{
  const r=await fetch(`${api}/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}`,{headers:headers(c.token)});
  if(!r.ok)throw new Error(r.status===401?'Token inválido ou sem autorização.':r.status===404?'Repositório não encontrado ou sem acesso.':`Erro GitHub: ${r.status}`);
  const d=await r.json();connected=true;setConnection(`Ligado: ${d.full_name}`,true);$('upload').disabled=false;toast('Repositório ligado com sucesso.');await loadFiles();
 }catch(e){connected=false;$('upload').disabled=true;setConnection(e.message);toast(e.message)}
 finally{$('connect').disabled=false}
};
$('fileInput').onchange=e=>{selectedFiles=[...e.target.files];showSelected()};
function showSelected(){$('selected').classList.toggle('hidden',!selectedFiles.length);$('selected').textContent=selectedFiles.length?selectedFiles.map(f=>`${f.name} (${(f.size/1048576).toFixed(2)} MB)`).join(' · '):''}
const dz=$('dropzone');['dragenter','dragover'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.add('drag')}));['dragleave','drop'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.remove('drag')}));dz.addEventListener('drop',e=>{selectedFiles=[...e.dataTransfer.files];showSelected()});
function safeName(name){return name.normalize('NFKD').replace(/[^\w.-]+/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'')}
function toBase64(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(file)})}
async function putFile(c,file){
 const base=await toBase64(file), stamp=new Date().toISOString().replace(/[:.]/g,'-'), path=`uploads/${stamp}-${safeName(file.name)||'ficheiro'}`;
 const url=`${api}/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}/contents/${path}`;
 const r=await fetch(url,{method:'PUT',headers:{...headers(c.token),'Content-Type':'application/json'},body:JSON.stringify({message:`Upload: ${file.name}`,content:base})});
 const data=await r.json();if(!r.ok)throw new Error(data.message||`Falha ao enviar ${file.name}`);
 const branch=data.commit?.sha;const repoResp=await fetch(`${api}/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}`,{headers:headers(c.token)});
 const repoData=await repoResp.json();const branchName=repoData.default_branch||'main';
 return {name:file.name,path,raw:`https://raw.githubusercontent.com/${c.owner}/${c.repo}/${branchName}/${path}`,pages:`https://${c.owner}.github.io/${c.repo}/${path}`,size:file.size,type:file.type};
}
$('upload').onclick=async()=>{
 const c=cfg();if(!connected)return toast('Liga primeiro o repositório.');if(!selectedFiles.length)return toast('Escolhe pelo menos um ficheiro.');
 const bad=selectedFiles.find(f=>f.size>20*1024*1024);if(bad)return toast(`${bad.name} ultrapassa 20 MB.`);
 $('upload').disabled=true;
 try{for(let i=0;i<selectedFiles.length;i++){const f=selectedFiles[i];$('uploadStatus').textContent=`A enviar ${i+1}/${selectedFiles.length}: ${f.name}`;const item=await putFile(c,f);addFile(item)}
 toast('Envio concluído!');selectedFiles=[];$('fileInput').value='';showSelected();$('uploadStatus').textContent='Todos os ficheiros foram enviados.';await loadFiles();
 }catch(e){toast(e.message);$('uploadStatus').textContent=e.message}
 finally{$('upload').disabled=false}
};
function addFile(item){const row=document.createElement('div');row.className='file-item';const img=document.createElement(item.type?.startsWith('video/')?'video':'img');img.className='preview';img.src=item.raw;if(img.tagName==='VIDEO'){img.muted=true;img.controls=true}else img.alt='Pré-visualização';const info=document.createElement('div');info.className='file-info';const name=document.createElement('strong');name.textContent=item.name;const small=document.createElement('small');small.textContent=`${item.path} · ${(item.size/1048576).toFixed(2)} MB`;info.append(name,small);const actions=document.createElement('div');actions.className='file-actions';for(const [label,url] of [['RAW',item.raw],['Pages',item.pages]]){const b=document.createElement('button');b.className='mini';b.textContent=label;b.onclick=()=>copy(url);actions.append(b)}row.append(img,info,actions);$('files').prepend(row)}
async function copy(s){try{await navigator.clipboard.writeText(s);toast('URL copiada.')}catch{prompt('Copia a URL:',s)}}
async function loadFiles(){
 const c=cfg();if(!c.owner||!c.repo||!c.token)return;
 $('files').innerHTML='<div class="empty">A carregar…</div>';
 try{
  const r=await fetch(`${api}/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}/contents/uploads`,{headers:headers(c.token)});
  if(r.status===404){$('files').innerHTML='<div class="empty">Ainda não existe a pasta uploads/. Envia o primeiro ficheiro para a criar.</div>';return}
  if(!r.ok)throw new Error('Não foi possível listar a pasta uploads.');
  const arr=await r.json();$('files').innerHTML='';
  if(!Array.isArray(arr)||!arr.length){$('files').innerHTML='<div class="empty">Nenhum ficheiro publicado.</div>';return}
  const repoR=await fetch(`${api}/repos/${c.owner}/${c.repo}`,{headers:headers(c.token)});const repo=await repoR.json();const branch=repo.default_branch||'main';
  arr.filter(x=>x.type==='file').sort((a,b)=>b.name.localeCompare(a.name)).forEach(x=>addFile({name:x.name,path:x.path,raw:`https://raw.githubusercontent.com/${c.owner}/${c.repo}/${branch}/${x.path}`,pages:`https://${c.owner}.github.io/${c.repo}/${x.path}`,size:x.size,type:''}));
 }catch(e){$('files').innerHTML=`<div class="empty">${e.message}</div>`}
}
$('refresh').onclick=loadFiles;
