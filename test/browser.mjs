import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
export async function browser(){
 const opt={args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling'],headless:true};
 if(process.env.CHROME_PATH)opt.executablePath=process.env.CHROME_PATH;
 else if(!fs.existsSync(chromium.executablePath())&&fs.existsSync('/Applications/Google Chrome.app'))opt.channel='chrome';
 return chromium.launch(opt)
}
export const url=pathToFileURL(process.cwd()+'/index.html').href;
