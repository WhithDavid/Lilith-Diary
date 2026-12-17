// Run from a clean main checkout. Without --publish this only builds and tests locally.
'use strict'
const {execFileSync}=require('node:child_process')
const fs=require('node:fs'),crypto=require('node:crypto')
process.chdir(__dirname)
const repo='WhithDavid/Lilith-Diary'
const [tag,flag,...extra]=process.argv.slice(2)
function check(ok,message){if(!ok)throw new Error(message)}
function run(file,...args){return execFileSync(file,args,{encoding:'utf8',stdio:['ignore','pipe','inherit']}).trim()}
function git(...args){return run('git',...args)}
function gh(...args){return run('gh',...args)}
function clean(){
 check(git('branch','--show-current')==='main','请在 main 发布')
 check(!git('status','--porcelain'),'请先检查并提交修改，再发布')
}
check(/^v\d+\.\d+\.\d+$/.test(tag||'')&&(!flag||flag==='--publish')&&!extra.length,'用法 node release.cjs v3.0.1 [--publish]')
if(flag)clean()
const head=git('rev-parse','HEAD')
const title=fs.readFileSync('game/scene.html','utf8').match(/<title>(.*?)<\/title>/)?.[1]
check(title,'未找到游戏标题')
const edition=tag.slice(1)
const shown=title.match(/\b\d+\.\d+(?:\.\d+)?\b/)?.[0]
check(shown===edition||shown+'.0'===edition,'请先让游戏标题与发布版本一致')
for(const file of ['game/tea-test.cjs','game/build.cjs'])execFileSync(process.execPath,[file],{stdio:'inherit'})
const filename='Lilith-Diary.html'
const digest=crypto.createHash('sha256').update(fs.readFileSync(filename)).digest('hex')
console.log(tag,title,'SHA-256',digest)
if(!flag){console.log('本次仅本地验证，未推送。');process.exit(0)}
clean()
check(head===git('rev-parse','HEAD'),'构建期间提交发生变化，请重新检查')
for(const url of git('remote','get-url','--push','--all','origin').split('\n')){
 check([`https://github.com/${repo}.git`,`git@github.com:${repo}.git`].includes(url),'请核对 origin 推送地址')
}
const target=JSON.parse(gh('repo','view',repo,'--json','nameWithOwner,isPrivate'))
check(target.nameWithOwner===repo&&target.isPrivate,'请核对仓库及可见性')
const ref='refs/tags/'+tag
if(git('tag','--list',tag))check(git('rev-parse',ref+'^{}')===head,'本地版本号已被使用')
else{
 check(!git('ls-remote','--tags','origin',ref),'远程标签已存在，请先拉取标签核对')
 git('tag','-a',tag,'-m',title)
}
git('push','--atomic','origin','main',ref)
const notes=`下载 Lilith-Diary.html 后用 Chrome 或 Edge 打开即可离线游玩。更新前请在游戏内导出存档。\n\n[开发手册与变更履历](https://github.com/${repo}/blob/${tag}/莉莉丝游戏开发手册.md)\n\nSHA-256  ${digest}`
console.log(gh('release','create',tag,filename,'--verify-tag','--repo',repo,'--title',title,'--notes',notes))
const assets=JSON.parse(gh('release','view',tag,'--repo',repo,'--json','assets')).assets
check(assets.some(a=>a.name===filename&&a.digest==='sha256:'+digest),'请核对 GitHub 上发布文件的 SHA-256')
console.log('已验证发布文件')
