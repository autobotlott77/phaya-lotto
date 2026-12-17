const $=s=>document.querySelector(s),icon=(i,fill=false)=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+[
'M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 15h7v6h-7z','M12 2l3.1 6.6 7.1 1-5.1 5 1.2 7-6.3-3.4-6.3 3.4 1.2-7-5.1-5 7.1-1z','M3 5h18v16H3zM3 10h18M8 3v4M16 3v4','M12 2a10 10 0 1 0 .1 0M12 6v6l4 2','M15 6l-6 6 6 6','M9 6l6 6-6 6','M10 3a7 7 0 1 0 .01 0M15 15l6 6','M20 10a8 8 0 0 0-14-4L3 9m0-6v6h6M4 14a8 8 0 0 0 14 4l3-3m0 6v-6h-6'][i]+'"/></svg>'
const local=k=>JSON.parse(localStorage.getItem(k)||'{}'),fav=local('favorites'),manual=local('numbers'),remote=local('api'),dateInput=$('input[type=date]'),statusFilter=$('select'),dialog=$('dialog'),article=$('article')
const now=()=>new Date(Date.now()+25200000).toISOString(),day=()=>now().slice(0,10),fmt=d=>new Date(d+'T12:00Z').toLocaleDateString('th-TH',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Bangkok'})
const api={2:'hanoi-morning',28:'gsb-lottery',35:'thai-government',40:'hanoi-special',42:'hanoi-normal',44:'hanoi-vip',46:'lao-lottery',49:'lao-asean',51:'lao-rungreung',52:'lao-vip',53:'lao-union-vip',55:'lao-star-vip',57:'hanoi-late',58:'hanoi-extra',66:'lao-redcross'}
let date=day(),page=0,cat=0
const tabs=['ผลหวย','รายการโปรด','ตารางออกผล'],cats=['ทั้งหมด','หวยไทย','หวยลาว','หวยฮานอย','หวยหุ้น','หุ้น VIP','ดาวโจนส์','หวยมาเลย์','ยี่กี']
const group=([i,n])=>[13,28,35].includes(i)?1:n.includes('ลาว')?2:n.includes('ฮานอย')?3:n.includes('ดาวโจนส์')?6:i==41?7:i>70?8:n.includes('VIP')?5:4
function flag(n){
let [bg,mark]=n.includes('ลาว')?['linear-gradient(#d91c30 25%,#14377d 25% 75%,#d91c30 75%)','<i style="background:white;width:40%;height:40%;border-radius:100%"></i>']:n.includes('ฮานอย')?['#e02225','<i style="color:#ffdf31;font-style:normal;font-size:.8em">★</i>']:n.includes('นิเคอิ')?['radial-gradient(#cb0032 42%,white 43%)','']:n.includes('จีน')?['#eb2024','<i style="color:gold;font-style:normal;font-size:.65em;transform:translate(-18%,-14%)">★</i>']:n.includes('ฮั่งเส็ง')?['#df1524','✿']:['white',Object.entries({'เกาหลี':'🇰🇷','ไต้หวัน':'🇹🇼','สิงคโปร์':'🇸🇬','เยอรมัน':'🇩🇪','อังกฤษ':'🇬🇧','อียิปต์':'🇪🇬','อินเดีย':'🇮🇳','ดาวโจนส์':'🇺🇸','รัสเซีย':'🇷🇺','แคนาดา':'🇨🇦','มาเลย์':'🇲🇾','ยี่กี':'🎱'}).find(([k])=>n.includes(k))?.[1]||'🇹🇭']
return '<span class="flag" style="color:white;background:'+bg+'">'+mark+'</span>'}
function scheduled(d){let x=new Date(date),w=x.getUTCDay(),m=x.getUTCDate();return {'ทุกวัน':true,'จ.-ศ.':w>0&&w<6,'อ.-ส.':w>=2,'อา.-พฤ.':w<5,'อา. พ. ส.':[0,3,6].includes(w),'ส.-อา.':w==0||w==6,'วันที่ 16':m==16,'วันที่ 1 และ 16':m==1||m==16}[d]}
const sources=local('phayaFeeds'),seen={},loaded={},pending=new Set()
function result([i,n,d,t],dt=date){
let user=manual[dt]?.[i],online=remote[dt]?.[i],saved=historyData[dt]?.[i]
let choices={}
if(saved)choices[dt=='2026-12-16'?'AllHuay':'ลุ้นเลข']=saved
if(online?.pair)choices['ผลหวย.com']=online.pair
for(let [key,values] of Object.entries({...initialThai[dt],...sources[dt]}))if(values[i])choices[key]=values[i]
if(user)choices['นำเข้าในเครื่อง']=user
let conflict=new Set(Object.values(choices).map(a=>a.join('/'))).size>1
let pair=conflict?null:user||Object.values(choices)[0],source=Object.keys(choices).join(' · ')||(online?'ผลหวย.com':'')
return {pair,choices,prizes:user?null:online?.prizes,source,s:conflict?5:pair||online?1:!scheduled(d)?4:dt>day()||dt==day()&&t>now().slice(11,16)&&i<71?2:3}}
function buttons(el,labels,active,fn){$(el).innerHTML=labels.map((t,i)=>'<button class="'+(i==active?'active':'')+'">'+(el=='nav'?icon(i):'')+t+'</button>').join('');[...$(el).children].forEach((btn,i)=>btn.onclick=()=>fn(i))}
function menu(){
buttons('nav',tabs,page,i=>{page=i;cat=0;statusFilter.selectedIndex=0;$('input[type=search]').value='';menu();render()})
buttons('#cats',cats,cat,i=>{cat=i;menu();render()})}
function render(){
if(page!==2&&seen.date!==date){seen.date=date;clearTimeout(seen.timer);seen.timer=setTimeout(()=>update(true),350)}
let available=rows.filter(r=>result(r).s===1).length,conflicts=rows.filter(r=>result(r).s===5).length
$('#notice').textContent=page===2?'':(pending.has(date)?'กำลังตรวจสอบผล…':loaded[date]||'กำลังตรวจสอบผล…')+' · มีผล '+available+' รายการ'+(conflicts?' · ผลต่างกัน '+conflicts+' รายการ':'')
if(page!==2&&!available&&date===day())$('#notice').insertAdjacentHTML('beforeend',' <button id="past" style="display:inline;color:#bd0e28;text-decoration:underline">ดูวันล่าสุดที่มีผล</button>')
if($('#past'))$('#past').onclick=()=>{date=Object.keys({...historyData,...sources,...manual,...remote}).filter(k=>k<day()&&rows.some(r=>result(r,k).s===1)).sort().pop()||date;render()}

$('#refresh').disabled=pending.has(date);dateInput.value=date;dateInput.max=day();$('#calendar span').innerHTML=icon(2)+fmt(date);$('#next').disabled=date>=day()
let sch=page===2;statusFilter.hidden=sch;$('#refresh').style.display=sch?'none':'flex';$('#dates').style.visibility=sch?'hidden':'visible';$('h1').innerHTML=(sch?'ตารางออกผล':'เช็กผลหวย')+' <em>72 รายการ</em>'
const norm=s=>s.toLowerCase().replace(/[.\s]/g,''),query=norm($('input[type=search]').value)
let filtered=rows.filter(r=>(page!=1||fav[r[0]])&&(!cat||cat==group(r))&&norm(r[1]).includes(query)&&(!statusFilter.selectedIndex||sch||result(r).s==statusFilter.selectedIndex))
if(!sch)filtered.sort((a,b)=>result(a).s-result(b).s)
$('h2').innerHTML=(page?tabs[page]:cat?cats[cat]:'ผลหวยทั้งหมด')+'<small>'+filtered.length+' รายการ</small>'
let cls='row'+(sch?' schedule':''),html='<div class="'+cls+' head"><span></span><span>ชื่อหวย</span>'+(sch?'<span>วันออกผล</span><span>เวลาไทย</span>':'<span class="time">เวลาออกผล</span><span>3 ตัวบน</span><span>2 ตัวล่าง</span><span>สถานะ</span>')+'<span></span></div>'
for(let r of filtered){let [i,n,d,t]=r,{s,pair}=result(r)
html+='<div class="'+cls+'" data-id="'+i+'" tabindex="0" role="button"><button aria-label="รายการโปรด '+n+'" aria-pressed="'+!!fav[i]+'" class="star '+(fav[i]?'chosen':'')+'">'+icon(1,fav[i])+'</button><span class="name">'+flag(n)+n+'</span>'+(sch?'<span>'+d+'</span><span>'+t+'</span>':'<span class="time">'+t+(i<71?' น.':'')+'</span><span class="'+(pair?.[0]?'num':'muted')+'">'+(pair?.[0]||'—')+'</span><span class="'+(pair?.[1]?'num lower':'muted')+'">'+(pair?.[1]||'—')+'</span><span class="state s'+s+'">'+(s==1&&!pair?'ดูรางวัล':statusFilter.options[s].text)+'</span>')+'<span class="muted">'+icon(5)+'</span></div>'}
$('#list').innerHTML=html+(filtered.length?'':'<div class="empty">'+(page==1&&!Object.values(fav).some(Boolean)?'แตะดาวข้างชื่อหวยเพื่อเพิ่มลงในรายการโปรด':'ไม่พบรายการที่ตรงกับตัวกรอง')+'</div>')
}
function show(i){
let r=rows[i-1],[,n,d,t]=r,{pair,source,s,prizes}=result(r)
article.innerHTML='<h2>'+n+'</h2><p>'+d+' · '+t+' '+(i<71?'น.':'')+'</p><hr>'+fmt(date)+'<p>'+(pair?'3 ตัวบน <b>'+(pair[0]||'—')+'</b>　2 ตัวล่าง <b>'+(pair[1]||'—')+'</b>':s==1?'ผลรางวัล':statusFilter.options[s].text)+'</p>'
if(prizes)for(let p of prizes){let el=document.createElement('p');el.textContent=p.name+'  '+p.numbers.join(' · ');article.append(el)}
if(s===5){let note=document.createElement('p');note.textContent='โปรดตรวจสอบกับผู้ประกาศผล '+Object.entries(result(r).choices).map(([k,v])=>k+' '+v.join(' / ')).join(' · ');article.append(note)}
if(source)article.insertAdjacentHTML('beforeend','<p>ที่มา '+source+'</p>')
let dates=[...new Set([...Object.keys(sources),...Object.keys(historyData),...Object.keys(remote),...Object.keys(manual)])].filter(k=>k<date&&result(r,k).s===1).sort().reverse()
if(dates.length)article.insertAdjacentHTML('beforeend','<h3>ผลย้อนหลัง</h3>'+dates.map(k=>'<button data-date="'+k+'">'+fmt(k)+'　'+(result(r,k).pair?.join(' / ')||'ดูผล')+'</button>').join(''))
article.insertAdjacentHTML('beforeend','<p><a target="_blank" rel="noopener" href="https://www.google.com/search?q='+encodeURIComponent('ผล'+n+' '+fmt(date))+'">ค้นหาผล '+n+' ตามวันที่</a></p>')
article.querySelectorAll('[data-date]').forEach(b=>b.onclick=()=>{date=b.dataset.date;render();show(i)})
if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
$('#list').onclick=e=>{let i=+e.target.closest('[data-id]')?.dataset.id;if(!i)return;if(e.target.closest('.star')){fav[i]=!fav[i];localStorage.setItem('favorites',JSON.stringify(fav));render()}else show(i)}
$('#list').onkeydown=e=>{if(e.key=='Enter'&&e.target.dataset.id)e.target.click()}
$('#search').insertAdjacentHTML('afterbegin',icon(6));$('input[type=search]').oninput=render;statusFilter.onchange=render
for(let [idx,id] of ['prev','next'].entries()){let el=$('#'+id);el.innerHTML=icon(4+idx);el.onclick=()=>{date=new Date(+new Date(date)+(idx?1:-1)*86400000).toISOString().slice(0,10);render()}}
dateInput.onchange=()=>{if(dateInput.value&&dateInput.validity.valid)date=dateInput.value;render()}
$('#today').onclick=()=>{date=day();render()}
function clock(){$('#clock').innerHTML=icon(3)+' เวลาไทย '+now().slice(11,19)}
clock();setInterval(clock,1000);setInterval(render,60000);menu();render()
async function refreshPrizes(){
let count=0
await Promise.all(Object.entries(api).map(async ([i,key])=>{try{
let res=await fetch('https://xn--t3cmiit.com/api/public/results?lottery='+key+'&limit=20',{signal:AbortSignal.timeout(8500)})
let data=(await res.json()).data
for(let {drawDate:k,prizes,lottery} of data){
if(lottery!==key||!/^\d{4}-\d\d-\d\d$/.test(k)||k>day()||!prizes?.length)continue
let num=re=>String(prizes.find(p=>re.test(p.slug+' '+p.name))?.numbers?.[0]||'')
let top=i==35?num(/first-prize/).slice(-3):num(/3 ตัวบน|สามตัวบน|three-top|top-three|three-digit-top/),low=i==35?num(/last-two-digit/):num(/2 ตัวล่าง|สองตัวล่าง|two-bottom|bottom-two|two-digit-bottom/)
let pair=/^\d{3}$/.test(top)&&/^\d{2}$/.test(low)?[top,low]:null
;(remote[k]??={})[i]={pair,prizes};count++}
}catch{}}))
localStorage.setItem('api',JSON.stringify(remote));if(count)localStorage.setItem('sync',Date.now())
if(auto&&count&&date=='2026-12-16')date=Object.keys(remote).concat(date).sort().pop()
return count
}
let batch
async function update(auto=false){
 const dt=date
 if(pending.has(dt)||auto&&Date.now()-seen[dt]<180000)return
 pending.add(dt);render()
 let success=[],updated=new Set()
 const providers={thai:'ThaiLottoAPI',archive:'ลุ้นเลข'}
 if(dt===day()||dt===new Date(+new Date(day())-86400000).toISOString().slice(0,10))Object.assign(providers,{table:'AllHuay',exp:'ExpHuay'})
 const snapshot=fetch('./results.json',{cache:'no-store',signal:AbortSignal.timeout(10000)}).then(r=>r.json()).catch(()=>({}))
 let jobs=Object.entries(providers).map(async ([from,label])=>{
 let data=(await snapshot)[dt]?.[from]
 if(from==='thai'){
 try{
 let response=await fetch('https://thailottoapi.com/api/results?date='+dt,{signal:AbortSignal.timeout(7500)})
 let fresh=parseThai(await response.json(),dt)
 if(Object.keys(fresh).length)data={date:dt,pairs:{...data?.pairs,...fresh}}
 }catch{}
 }
 if(data?.date!==dt||!data.pairs)return
  success.push(label)
 let records=(sources[dt]??={})[label]??={...initialThai[dt]?.[label]}
 for(let [id,pair] of Object.entries(data.pairs)){records[id]=pair;updated.add(id)}
 if(date===dt)render()
 })
 if(!auto||Date.now()-Number(localStorage.getItem('sync'))>300000){
 batch??=refreshPrizes().finally(()=>batch=null)
 jobs.push(batch.then(count=>{if(count){success.push('ผลหวย.com');Object.keys(remote[dt]||{}).forEach(i=>updated.add(i))}}))
 }
 await Promise.allSettled(jobs)
 if(!Object.keys(sources[dt]||{}).some(k=>Object.keys(sources[dt][k]).length))delete sources[dt]
 try{localStorage.setItem('phayaFeeds',JSON.stringify(sources))}catch{}
 seen[dt]=Date.now();pending.delete(dt)
 loaded[dt]=success.length?'ตรวจข้อมูลเมื่อ '+now().slice(11,16)+' น. · พบผลวันที่เลือก '+updated.size+' รายการ':'ยังไม่ได้รับผลใหม่ ใช้ข้อมูลที่บันทึกไว้'
 if(dt===date)render()
}
$('#refresh').innerHTML=icon(7)+'อัปเดตผล';$('#refresh').onclick=()=>update()
setInterval(()=>{if(!document.hidden&&date===day()&&page!==2)update(true)},300000)
$('#manage').onclick=()=>{
article.innerHTML='<h2>นำเข้าผลหวย CSV</h2><p>กรอกเลข 3 ตัวบนและ 2 ตัวล่างในแม่แบบ แล้วเลือกไฟล์ CSV (UTF-8) เพื่อบันทึกเฉพาะในเบราว์เซอร์นี้ ระบบจะแทนผลเดิมของวันและรายการที่กรอก เว้นว่างแถวที่ไม่มีผล สำหรับยี่กีให้ใส่ผลรอบสุดท้ายเท่านั้น</p><a download="results-'+date+'.csv">ดาวน์โหลดแม่แบบ 72 รายการ</a><input type="file" accept=".csv"><output></output>'
$('article a').href=URL.createObjectURL(new Blob(['\ufeffdate,id,name,top,bottom\n'+rows.map(([i,n])=>[date,i,n,'',''].join(',')).join('\n')],{type:'text/csv'}))
$('article input').onchange=async e=>{let input=await e.target.files[0]?.text();if(!input)return
let out=$('output'),data={},num=0
for(let line of input.trim().split(/\r?\n/)){let [k,i,n,a,b]=line.replaceAll('"','').split(',').map(s=>s.trim())
if(k=='date'||(!a&&!b))continue
if(!/^\d{4}-\d\d-\d\d$/.test(k)||isNaN(Date.parse(k))||new Date(k).toISOString().slice(0,10)!=k||k>day()||rows[i-1]?.[1]!==n||!/^\d{1,3}$/.test(a)||!/^\d{1,2}$/.test(b)){out.textContent='ข้อมูลไม่ถูกต้องในแถว '+line;return}
;(data[k]??={})[i]=[a.padStart(3,'0'),b.padStart(2,'0')];num++}
for(let k in data)Object.assign(manual[k]??={},data[k])
localStorage.setItem('numbers',JSON.stringify(manual));out.textContent='บันทึก '+num+' รายการแล้ว';render()};dialog.showModal()}
