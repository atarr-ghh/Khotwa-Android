"use strict";
const $=s=>document.querySelector(s);
const CITIES=[...new Set("طرابلس,بنغازي,مصراتة,الزاوية,سبها,طبرق,درنة,البيضاء,زليتن,الخمس,غريان,سرت,اجدابيا,الكفرة,غدامس,يفرن,نالوت,ترهونة,بني وليد,زوارة,صبراتة,صرمان,مسلاتة,تاجوراء,جنزور,قصر بن غشير,المرج,شحات,أمساعد,البريقة,جالو,أوجلة,مرادة,هون,ودان,سوكنة,غات,أوباري,مرزق,تراغن,القطرون,الجفرة,تازربو,رقدالين,العجيلات,الجميل,الماية,العزيزية,الرجبان,ككلة,مزدة,القبة,الأبيار,سلوق,توكرة,قمينس,مسوس,البردية,الجغبوب,زمزم,تاورغاء,العربان,الرياينة,كاباو,وازن,تيجي,الحرابة,جادو,الرحيبات,براك,الشويرف,القرضة,أدري,أم الأرانب,تهالة,العوينات,السرير,رأس لانوف,النوفلية,بن جواد,قصر الأخيار".split(","))];
const PRAYERS=[["Fajr","الفجر"],["Dhuhr","الظهر"],["Asr","العصر"],["Maghrib","المغرب"],["Isha","العشاء"]];
const today=()=>new Date().toLocaleDateString("en-CA"),day=today();
let data={},times={};try{data=JSON.parse(localStorage.getItem("khotwaData")||"{}")}catch{}
const save=()=>localStorage.setItem("khotwaData",JSON.stringify(data));
if(data.day!==day){Object.assign(data,{day,prayers:{},goalDone:false,naflDone:{}});save()}
function render(){
  $("#prayers").innerHTML=PRAYERS.map(([k,l])=>`<div class="prayer"><b>${l}</b><time>${(times[k]||"—").slice(0,5)}</time><button class="${data.prayers[k]?"on":""}" data-k="${k}">${data.prayers[k]?"تمت ✓":"صليت"}</button></div>`).join("");
  const n=Object.values(data.prayers).filter(Boolean).length,full=n===5&&data.goalDone;
  if(full&&data.rewardDay!==day){
    data.rewardDay=day;const S=["🌙","🌿","✨","🤍","🌟","🕌","🌸","💫","🍃","⭐"];
    data.stickers=data.stickers||[];for(let i=0;i<3;i++)data.stickers.push(S[Math.floor(Math.random()*S.length)]);
    data.history=data.history||[];data.history.push({date:day});save();
    alert("ما شاء الله! أكملت يومك وربحت ٣ ملصقات 🎉");
  }
  $("#count").textContent=`صلوات اليوم: ${n} من ٥`;$("#bar").value=n+(data.goalDone?1:0);
  $("#goalName").textContent=data.goal||"قراءة القرآن";$("#goalDone").textContent=data.goalDone?"أنجزت الهدف ✓":"أنجزت الهدف";
  $("#msg").textContent=full?"أحسنت! ملصقاتك في مجموعتك.":"أكمل الصلوات والهدف لتحصل على ٣ ملصقات.";
  $("#history").innerHTML=(data.history||[]).slice().reverse().map(x=>`<div class="row"><span>${x.date}</span><b>يوم مكتمل ✓</b></div>`).join("")||"تبدأ رحلتك من أول إنجاز تسجله.";
  $("#stickers").innerHTML=(data.stickers||[]).map(s=>`<div>${s}</div>`).join("")||'<small>ملصقاتك تظهر هنا.</small>';
}
async function load(url){
  try{
    const j=await(await fetch(url)).json();if(j.code!==200)throw 0;
    times=j.data.timings;const h=j.data.date.hijri;$("#hijri").textContent=`${h.day} ${h.month.ar} ${h.year} هـ`;
  }catch{times={};$("#hijri").textContent="تعذر جلب المواقيت، تأكد من الإنترنت"}
  render();
}
const loadCity=()=>load("https://api.aladhan.com/v1/timingsByCity?country=Libya&method=3&city="+encodeURIComponent(data.city||"طرابلس"));
const sel=$("#city");CITIES.forEach(c=>sel.add(new Option(c,c)));
if(data.city&&!CITIES.includes(data.city))sel.add(new Option(data.city,data.city));
sel.add(new Option("مدينة أخرى…","_"));sel.value=data.city||"طرابلس";
sel.onchange=()=>{
  let c=sel.value;
  if(c==="_"){c=(prompt("اكتب اسم المدينة الليبية:")||"").trim();if(!c){sel.value=data.city||"طرابلس";return}sel.add(new Option(c,c));sel.value=c}
  data.city=c;save();loadCity();
};
$("#locate").onclick=()=>navigator.geolocation?.getCurrentPosition(p=>load(`https://api.aladhan.com/v1/timings?method=3&latitude=${p.coords.latitude}&longitude=${p.coords.longitude}`),()=>alert("اسمح باستخدام الموقع أو اختار مدينتك يدويًا."));
$("#greg").textContent=new Intl.DateTimeFormat("ar-LY",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(new Date());
$("#prayers").onclick=e=>{const k=e.target.dataset.k;if(k){data.prayers[k]=!data.prayers[k];save();render()}};
$("#goalDone").onclick=()=>{data.goalDone=!data.goalDone;save();render()};
$("#goalInput").value=data.goal||"قراءة القرآن";
$("#saveGoal").onclick=()=>{const v=$("#goalInput").value.trim();if(v){data.goal=v;save();render();alert("تم حفظ الهدف")}};
$("#nav").onclick=e=>{const p=e.target.dataset.p;if(!p)return;document.querySelectorAll("nav button,.page").forEach(x=>x.classList.toggle("on",x===e.target||x.id===p))};
$("#nafl").innerHTML=[["السنن الرواتب","قبل/بعد بعض الصلوات المفروضة"],["صلاة الضحى","بعد الشروق وارتفاع الشمس إلى قبل الظهر"],["الوتر","بعد العشاء إلى طلوع الفجر"],["قيام الليل","بعد العشاء، وأفضله آخر الليل"]].map((x,i)=>`<label class="row"><span>${x[0]}<br><small>${x[1]}</small></span><input type="checkbox" data-i="${i}" ${data.naflDone?.[i]?"checked":""}></label>`).join("");
$("#nafl").onchange=e=>{data.naflDone=data.naflDone||{};data.naflDone[e.target.dataset.i]=e.target.checked;save()};
const sayyid="اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك، وأنا على عهدك ووعدك ما استطعت، أعوذ بك من شر ما صنعت، أبوء لك بنعمتك عليَّ، وأبوء بذنبي فاغفر لي، فإنه لا يغفر الذنوب إلا أنت.",
radit="رضيت بالله ربًا، وبالإسلام دينًا، وبمحمد ﷺ نبيًا.",
hasbi="حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم.",
bism="بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم.",
subhan="سبحان الله وبحمده.",
tahlil="لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.";
const A={
morning:["أَصْبَحْنا وأَصْبَحَ المُلكُ لله، والحمدُ لله، لا إلهَ إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير. ربِّ أسألك خير ما في هذا اليوم وخير ما بعده، وأعوذ بك من شر ما في هذا اليوم وشر ما بعده.","اللهم بك أصبحنا، وبك أمسينا، وبك نحيا، وبك نموت، وإليك النشور.",sayyid,radit,"اللهم إني أصبحت أُشهدك، وأُشهد حملة عرشك، وملائكتك وجميع خلقك، أنك أنت الله لا إله إلا أنت وحدك لا شريك لك، وأن محمدًا عبدك ورسولك.",hasbi,bism,subhan],
evening:["أَمْسَيْنا وأَمْسَى المُلكُ لله، والحمدُ لله، لا إلهَ إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير. ربِّ أسألك خير ما في هذه الليلة وخير ما بعدها، وأعوذ بك من شر ما في هذه الليلة وشر ما بعدها.","اللهم بك أمسينا، وبك أصبحنا، وبك نحيا، وبك نموت، وإليك المصير.",sayyid,radit,hasbi,bism,"أعوذ بكلمات الله التامات من شر ما خلق.",subhan],
after:["أستغفر الله (ثلاثًا).","اللهم أنت السلام ومنك السلام، تباركت يا ذا الجلال والإكرام.",tahlil+" اللهم لا مانع لما أعطيت ولا معطي لما منعت، ولا ينفع ذا الجد منك الجد.","سبحان الله (٣٣ مرة)، الحمد لله (٣٣ مرة)، الله أكبر (٣٣ مرة)، ثم: "+tahlil,"اللهم أعني على ذكرك وشكرك وحسن عبادتك."]};
const dhikr=()=>$("#dhikr").innerHTML=A[$("#type").value].map((t,i)=>`<p>${i+1}. ${t}</p>`).join("");
$("#type").onchange=dhikr;dhikr();
$("#notify").onclick=async()=>{
  if(!("Notification"in window))return alert("التنبيهات غير مدعومة. في آيفون ثبّت التطبيق أولًا.");
  alert(await Notification.requestPermission()==="granted"?"تم تفعيل التنبيهات.":"لم يتم السماح بالتنبيهات.");
};
$("#reset").onclick=()=>{if(confirm("هل تريد مسح كل بيانات خطوة من هذا الجهاز؟")){localStorage.removeItem("khotwaData");location.reload()}};
async function check(){
  if(today()!==day)return location.reload();
  if(!("Notification"in window)||Notification.permission!=="granted"||!navigator.serviceWorker)return;
  const d=new Date(),m=d.getHours()*60+d.getMinutes(),reg=await navigator.serviceWorker.ready;
  for(const[k,l]of PRAYERS){
    const t=(times[k]||"").split(":");if(t.length<2)continue;
    const late=m-(t[0]*60+parseInt(t[1])),key="khotwaN-"+k;
    if(late>=0&&late<10&&localStorage.getItem(key)!==day){localStorage.setItem(key,day);reg.showNotification("خطوة",{body:"حان وقت صلاة "+l,icon:"icon-192.png",dir:"rtl"})}
  }
}
setInterval(check,30000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)check()});
render();
if(navigator.serviceWorker){navigator.serviceWorker.register("sw.js");navigator.serviceWorker.ready.then(loadCity)}else loadCity();
