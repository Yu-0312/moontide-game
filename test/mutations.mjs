import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'moonharbor-mutation-'))
const rules=fs.readFileSync('src/game.js','utf8')
const edits=[
 ['入庫只清空提袋，沒有存進倉庫','v+this.pack[i]','v'],
 ['敲鈴說成功，實際沒有換日','this.finish();return true','return true'],
 ['連擊只讓第一刀扣血','m.hp-=power','if(p.combo===1)m.hp-=power'],
 ['裝上提燈後無法卸下','[s.tools[1],i]','[s.tools[1],i].sort()'],
 ['重試保留上一晚的戰利品','this.s=structuredClone(this.nightStart);this.beginNight()','this.beginNight()']
]
try{
 fs.mkdirSync(path.join(tmp,'src'));fs.mkdirSync(path.join(tmp,'test'))
 fs.writeFileSync(path.join(tmp,'package.json'),'{"type":"module"}')
 fs.copyFileSync('test/rules.test.js',path.join(tmp,'test/rules.test.js'))
 for(const [name,from,to] of [['正常基準','',''],...edits]){
  assert.ok(rules.includes(from))
  fs.writeFileSync(path.join(tmp,'src/game.js'),rules.replace(from,()=>to))
  const p=spawnSync(process.execPath,['--test','--test-reporter=spec','test/rules.test.js'],{cwd:tmp,encoding:'utf8',timeout:20000})
  if(p.error)throw p.error
  const failed=p.stdout.match(/fail (\d+)/)?.[1]
  if(!from){assert.equal(p.status,0);console.log(name,'全數通過');continue}
  assert.equal(p.status,1);assert.ok(Number(failed)>0,p.stdout+p.stderr)
  console.log('攔截成功',name,'／',failed,'項測試失敗')
 }
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
