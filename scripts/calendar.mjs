import {execFileSync} from "node:child_process";
import {writeFileSync} from "node:fs";
const run=(bin,args,data)=>execFileSync(bin,args,{encoding:'utf8',input:data,maxBuffer:6000000});
const html=run('curl',['-fsSL','--retry','2','--max-time','30','https://github.com/users/levomm/contributions']);
const days=new Map([...html.matchAll(/data-date="(\d{4}-\d\d-\d\d)"[^>]*data-level="([0-4])"/g)].map(m=>[m[1],+m[2]]));
const now=new Date(),date=t=>new Date(t).toISOString().slice(0,10),ms=86400000;
const start=now-(now.getUTCDay()+30*7)*ms;
if(days.size<350||!days.has(date(now-ms)))throw Error('Missing calendar data');
const colors=['#19191c','#4f1016','#871017','#b61019','#ef1820'];
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="863" height="187" viewBox="0 0 863 187"><title>GitHub activity · '+date(start)+' – '+date(now)+'</title><rect width="863" height="187" fill="#0b0b0e"/>';
for(let n=0;n<217;n++){
 const t=+start+n*ms;if(t>+now)break;
 const d=date(t),level=days.get(d);
 if(level===undefined)throw Error(d);
 svg+='<rect x="'+(25+Math.floor(n/7)*26.4).toFixed(1)+'" y="'+(6+n%7*25)+'" width="21" height="21" rx="3" fill="'+colors[level]+'"><title>'+d+' · '+level+'/4</title></rect>\n';
}
svg+='</svg>\n';
if(process.argv[2]!=='publish'){writeFileSync('assets/command/activity.svg',svg);console.log(date(start),date(now),days.size);process.exit();}
const url='repos/levomm/levomm/contents/assets/command/activity.svg';
const old=JSON.parse(run('gh',['api',url+'?ref=main']));
if(Buffer.from(old.content,'base64').toString()===svg){console.log('Up to date');process.exit();}
run('gh',['api','-X','PUT',url,'--input','-'],JSON.stringify({branch:'main',sha:old.sha,message:'Refresh public activity '+date(now),content:Buffer.from(svg).toString('base64')}));
