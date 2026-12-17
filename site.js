'use strict'
const q=s=>document.querySelector(s), dialog=q('dialog'), body=q('#body')
const releases='https://github.com/XeiH1125/XeiH1125.github.io/releases'
const publicKey='MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAs8IiEQXlzjuatYPKgM4pHQc3xyTfY0qkztqzWtDxk5ST/cb/dEdwKozJMiq0xBgN/EMjabpnU+R1QvLilaiBvKixsEtQxX8uTheBU9lsgXboigHnTevUNeXuO/45mqwm5PLyOpWWZJuwFc8hHorni05vKed7W6WQpsYfue4K9gBQLQuF1ZZJOH8tsMwtpFAmniN2JWDeeJDgpK+VNIbFeqB8zgUouR9FiYpsp01DODZVYnlTOmK9C2JzNkhQhJPLBZDrLT5nhT4BowkSgG4qF3L0NfFxyfZQKURCCpyZCbnryFrY+cGxQTmB9QFrtcaFKf9HKSLqIF9SOsxseyn/JQIDAQAB'
const decode=t=>Uint8Array.from(atob(t),v=>v.charCodeAt(0))
function el(tag,text,cls){
 const item=document.createElement(tag)
 if(text)item.textContent=text
 if(cls)item.className=cls
 return item
}
function openPanel(title){
 q('#dialogTitle').textContent=title
 body.replaceChildren()
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
q('.close').onclick=()=>dialog.close()
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
function picture(i){
 const imgs=[['lobby.png','大厅'],['schedule.png','日程表']]
 openPanel('夏莱手帐 · '+imgs[i][1])
 const img=el('img'), next=el('button','查看'+imgs[1-i][1]+'　→','secondary'), row=el('div','','cta')
 img.src=imgs[i][0];img.alt=imgs[i][1]
 next.onclick=()=>picture(1-i)
 row.append(next);body.append(img,row)
}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>picture(Number(b.dataset.view)))
let current
function details(){
 if(!current){location.href=releases;return}
 openPanel('夏莱手帐 '+current.version+' · 更新记录')
 const history=el('a','所有版本 ↗'), link=el('a','下载 APK','primary'),row=el('div','','cta')
 history.href=releases;link.href=q('#download').href
 row.append(link,history)
 body.append(el('p',current.date+'　·　Android 8.0 及以上'),el('p',current.notes),el('p','升级前建议导出备份。下载后打开 APK 并确认覆盖安装，无需卸载旧版本。'),el('b','SHA-256'),el('code',current.sha256),row)
}
q('#notes').onclick=details
function render(){
 const box=q('#posts'), filter=q('#filter').value
 box.replaceChildren()
 let articles=posts.slice()
 if(current)articles.unshift({category:'版本发布',date:current.date,title:'夏莱手帐 '+current.version+' 更新记录',summary:current.notes.split(/\r?\n/)[0],release:true})
 for(const post of articles){
 if(filter!=='全部内容'&&post.category!==filter)continue
 const btn=el('button','', 'log '+({'使用指南':'guide','开发笔记':'dev'}[post.category]||''))
 const row=el('div')
 row.append(el('b',post.category),el('time',post.date.replaceAll('-','.')))
 btn.append(row,el('h3',post.title),el('p',post.summary),el('span','阅读全文　→'))
 btn.onclick=post.release?details:()=>{openPanel(post.title);body.append(el('p',post.date+'　·　'+post.category),...post.text.map(t=>el('p',t)))}
 box.append(btn)
 }
 if(!box.children.length)box.append(el('p','暂时没有可显示的日志。'))
}
q('#filter').onchange=render
function active(){
 const y=scrollY+innerHeight, bottom=y>=document.documentElement.scrollHeight-4
 let focus=bottom&&location.hash==='#about'?'#about':(bottom||q('#journal').getBoundingClientRect().top<=105)?'#journal':'#home'
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash===focus))
}
window.addEventListener('scroll',active,{passive:true})
window.addEventListener('hashchange',active)
active();render()
async function latest(){
 const res=await fetch('./latest.json',{cache:'no-store',credentials:'omit'})
 if(!res.ok)throw Error()
 const env=await res.json(), data=decode(env.payload)
 const key=await crypto.subtle.importKey('spki',decode(publicKey),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify'])
 if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode(env.signature),data))throw Error()
 const x=JSON.parse(new TextDecoder().decode(data))
 if(x.package!=='cn.xeih.schale'||x.format!=='xeih.schale.v1'||!/^\d+(\.\d+){1,2}$/.test(x.version))throw Error()
 current=x
 q('#meta').textContent='v'+x.version+'　·　'+(x.size/1e6).toFixed(1)+' MB　·　Android 8.0 及以上'
 q('#download').href=releases+'/download/v'+x.version+'/Schale-'+x.version+'.apk'
 render()
}
latest().catch(()=>{q('#download').lastChild.textContent='前往 GitHub 下载';q('#notes').textContent='所有版本 ↗'})

