import {checkWebsite} from '../lib/website-health.mjs';
import {appendFileSync} from 'node:fs';
const checks=await checkWebsite();console.log(JSON.stringify(checks,null,2));if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,'## Live website health\n\n'+checks.map(x=>'- '+x.name+': '+(x.ok?'PASS':'FAIL')+' ('+(x.status??'unavailable')+', '+x.ms+' ms)').join('\n')+'\n');if(checks.some(x=>!x.ok))process.exitCode=1;
