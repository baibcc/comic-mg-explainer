import {readFileSync, statSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const read=file=>readFileSync(file,'utf8')
assert.match(read('SKILL.md'),/^---\r?\nname: comic-mg-explainer\r?\n/)
for(const doc of ['README.md','README.en.md','CONTRIBUTING.md']){
 for(const [,path] of read(doc).matchAll(/\]\(([^)]+)\)/g)){
  if(!path.startsWith('https://')) assert(statSync(path).size>0,path)
 }
}
for(const file of ['render_3x4.mjs','engine_3x4_detective.js','scenes_3x4_detective.js'])
 execFileSync(process.execPath,['--check','code-templates/'+file])
const html=read('preview.html')
assert(statSync(html.match(/url\((resources[^)]+)\)/)[1]).size>0)
const nodes={}
const document={querySelector:key=>nodes[key]??={setAttribute(k,v){this[k]=v}}}
runInNewContext(html.split('<script>')[1].split('</script>')[0],{document},{timeout:1000})
const phases=new Set()
for(const n of [1,2,3,1]){
 assert.equal(nodes.output.textContent,n+' / 3')
 assert(nodes.p.textContent.length>0)
 phases.add(nodes['#lit'].d)
 nodes['#next'].onclick()
}
assert.equal(phases.size,3)
nodes['#prev'].onclick()
nodes['#prev'].onclick()
assert.equal(nodes.output.textContent,'3 / 3')
console.log('OK: skill name, local links, JS syntax, preview navigation')
