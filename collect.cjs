const keys={"thailotto":35,"gsblotto":28,"baaclotto":13,"laoslotto":46,"hanoylottospecial":40,"hanoylotto":42,"hanoylottovip":44,"malaylotto":41,"stocknikkei1":6,"stocknikkei2":24,"stockthai4":37,"stockchina1":10,"stockchina2":27,"stockhangseng1":14,"stockhangseng2":31,"stocktaiwan":18,"stockkorea":25,"stocksingapore":36,"stockindia":38,"stockegypt":43,"stockgerman":63,"stockengland":64,"stockdowjones":70}, supplement={"4":"นิคเคอิพิเศษเช้า","5":"นิคเคอิVIPเช้า","7":"จีนพิเศษเช้า","8":"จีนVIPเช้า","11":"ฮั่งเส็งพิเศษเช้า","12":"ฮั่งเส็งVIPเช้า","16":"ไต้หวันVIP","17":"ไต้หวันพิเศษ","20":"เกาหลีพิเศษ","21":"เกาหลีVIP","22":"นิคเคอิพิเศษบ่าย","23":"นิคเคอิVIPบ่าย","29":"จีนพิเศษบ่าย","30":"จีนVIPบ่าย","32":"ฮั่งเส็งพิเศษบ่าย","33":"ฮั่งเส็งVIPบ่าย","34":"สิงคโปร์พิเศษ","38":"อินเดีย","39":"สิงคโปร์VIP","47":"ลาวสามัคคี","54":"อังกฤษVIP","56":"รัสเซียพิเศษ","59":"เยอรมันVIP","60":"เยอรมันพิเศษ","61":"อังกฤษพิเศษ","65":"ดาวโจนส์พิเศษ","68":"รัสเซียVIP"};
function parseThai(json,date){
 if(!json.ok||json.date!==date||!json.categories)throw Error('date')
 let out={}
 for(let cat of Object.values(json.categories))for(let x of cat.items||[]){
 let i=keys[x.key]
 if(!Number.isInteger(i)||x.status!=='success'||x.drawDate?.slice(0,10)!==date)continue
 if(/^\d{3}$/.test(x.top3)&&/^\d{2}$/.test(x.bottom2))out[i]=[String(x.top3),String(x.bottom2)]
 }
 return out
}
function strip(s){return s.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,'').replace(/<[^>]+>|&nbsp;|[\s\u200b]/g,'')}
function parseTable(html,date){
 let [y,m,d]=date.split('-').map(Number),month='มกราคม กุมภาพันธ์ มีนาคม เมษายน พฤษภาคม มิถุนายน กรกฎาคม สิงหาคม กันยายน ตุลาคม พฤศจิกายน ธันวาคม'.split(' ')[m-1]
 let title=strip(html.match(/<title[^>]*>(.*?)<\/title>/is)?.[1]||'')
 if(!title.includes('วันนี้'+d+month+(y+543))&&!title.includes('วันนี้0'+d+month+(y+543)))throw Error('date')
 let out={}
 for(let [row] of html.matchAll(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi)){
 let cells=[...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(m=>strip(m[1]))
 if(cells.length!==3||!/^\d{3}$/.test(cells[1])||!/^\d{2}$/.test(cells[2]))continue
 let name=cells[0].replace(/^\d\d:\d\d/,'').replace(/^หุ้น/,'').replace('นิเคอิ','นิคเคอิ')
 let id=Object.keys(supplement).find(i=>supplement[i]===name)
 if(id)out[id]=cells.slice(1)
 }
 return out
}
function parseArchive(html,date){
 let [y,m,d]=date.split('-').map(Number),month='มค กพ มีค เมย พค มิย กค สค กย ตค พย ธค'.split(' ')[m-1]
 let h=strip(html.match(/<h1[^>]*>(.*?)<\/h1>/is)?.[1]||'').replaceAll('.','')
 if(h!=='ผลหวย'+d+month+String(y+543).slice(-2)&&h!=='ผลหวย0'+d+month+String(y+543).slice(-2))throw Error('date')
 let out={}
 for(let [link] of html.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/gi)){
 let a=strip(link).match(/^(.+?)ออก(\d\d):\d\dน\.3ตัวบน(\d{3})2ตัวล่าง(\d{2})$/)
 if(!a)continue
 let [,name,t,top,low]=a,id={'นิเคอิVIP':t<'12'?5:23,'นิเคอิเช้า':6,'จีนVIP':t<'12'?8:30,'จีนเช้า':10,'ฮั่งเส็งVIP':t<'12'?12:33,'ฮั่งเส็งเช้า':14,'ไต้หวันVIP':16,'ไต้หวัน':18,'เกาหลีVIP':21,'นิเคอิบ่าย':24,'จีนบ่าย':27,'ฮั่งเส็งบ่าย':31,'ฮานอยพิเศษ':40,'ฮานอยปกติ':42,'ฮานอยVIP':44,'ลาวพัฒนา':46,'ลาวสามัคคี':47,'ลาวกาชาด':66}[name]
 if(id)out[id]=[top,low]
 }
 return out
}
function parseExp(html,date){
 let [y,m,d]=date.split('-').map(Number),month='มกราคม กุมภาพันธ์ มีนาคม เมษายน พฤษภาคม มิถุนายน กรกฎาคม สิงหาคม กันยายน ตุลาคม พฤศจิกายน ธันวาคม'.split(' ')[m-1]
 let heading=strip(html.match(/<h1[^>]*>(.*?)<\/h1>/is)?.[1]||'')
 if(heading!=='รวมผลหวยล่าสุดวันที่'+d+month+(y+543)&&heading!=='รวมผลหวยล่าสุดวันที่0'+d+month+(y+543))throw Error('date')
 let out={}
 for(let [link] of html.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/gi)){
 let match=strip(link).match(/^(.+?)(\d\d:\d\d)(\d{3})(\d{2})$/)
 if(!match)continue
 let [,name,time,top,low]=match
 name=name.replace(/^หุ้น/,'').replace('นิเคอิ','นิคเคอิ')
 let id=Object.keys(supplement).find(i=>supplement[i]===name)||({'ฮานอยเช้า':2,'นิคเคอิเช้า':6,'จีนเช้า':10,'ฮั่งเส็งเช้า':14,'นิคเคอิบ่าย':24,'จีนบ่าย':27,'ฮั่งเส็งบ่าย':31})[name]
 if(id)out[id]=[top,low]
 }
 return out
}
const fs=require('node:fs')
const feeds={
 thai:['https://thailottoapi.com/api/results?date=',parseThai],
 table:['https://allhuay.vip/result',parseTable],
 exp:['https://exphuay.com/result',parseExp],
 archive:['https://lunlek.com/other/date/',parseArchive]
}
async function read(url){
 let r=await fetch(url,{signal:AbortSignal.timeout(13000)})
 if(!r.ok)throw Error('HTTP '+r.status)
 return r
}
async function main(){
 let db={},dates=Array.from({length:31},(_,n)=>new Date(Date.now()+25200000-n*86400000).toISOString().slice(0,10))
 if(process.env.PAGE_URL)try{
 const base=process.env.PAGE_URL.replace(/\/$/,'')+'/'
 const prev=await(await read(base+'results.json')).json()
 for(let d of dates)if(prev[d])db[d]=prev[d]
 }catch{console.log('No previous public snapshot available')}
 let hits=0
 for(let d of dates.slice(0,3)){
 await Promise.all(Object.entries(feeds).map(async ([key,[base,parse]])=>{
 if(d===dates[2]&&['table','exp'].includes(key))return
 try{
 const r=await read(base+(['table','exp'].includes(key)?'':d+(key==='archive'?'/':'')))
 const pairs=parse(key==='thai'?await r.json():await r.text(),d)
 const count=Object.keys(pairs).length
 console.log(key,d,count)
 if(count){const group=db[d]??={};group[key]={date:d,updated:new Date().toISOString(),pairs:{...group[key]?.pairs,...pairs}};hits+=count}
 }catch(e){console.warn(key,d,e.message)}
 }))
 }
 if(!hits)console.warn('::warning::No new results. Check providers.')
 if(!hits&&!Object.keys(db).length&&process.env.GITHUB_EVENT_NAME==='schedule')throw Error('Preserving prior deployment')
 fs.writeFileSync('public/results.json',JSON.stringify(db))
}
main()
