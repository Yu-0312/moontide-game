import {build} from 'esbuild'
import fs from 'node:fs'
const result=await build({entryPoints:['src/main.js'],bundle:true,format:'iife',write:false,minify:true,legalComments:'inline',target:'es2021'})
const js=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
const html=fs.readFileSync('src/index.html','utf8').replace('/*css*/',()=>fs.readFileSync('src/style.css','utf8')).replace('/*app*/',()=>js);
fs.writeFileSync('index.html',html+'\n<!-- '+fs.readFileSync('THIRD-PARTY-LICENSE.txt','utf8')+' -->\n')
