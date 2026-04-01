// UK Flood System — script.js v4
// Changes: postcode datalist, simplified prediction cards, SHAP fixed with LOFO fallback

const API_BASE = "https://flood2api.onrender.com";

let LAT = 54.5742, LON = -1.2348;
let forecastData   = [];
let predictionData = [];
let explanationData = [];
let activeXAIDay   = 0;

// ── Yorkshire & NE England postcode datalist ──────────────────────────────────
const POSTCODES = [
  // Teesside / Middlesbrough
  "TS1 1AA","TS1 2AA","TS1 3AA","TS2 1AA","TS3 6AA","TS4 2AA","TS5 5AA","TS6 6AA",
  "TS7 8AA","TS8 0AA","TS9 5AA","TS10 1AA","TS11 6AA","TS12 1AA","TS13 4AA",
  "TS14 6AA","TS15 9AA","TS16 0AA","TS17 0AA","TS18 1AA","TS19 0AA","TS20 1AA",
  "TS21 1AA","TS22 5AA","TS23 1AA","TS24 0AA","TS25 1AA","TS26 0AA","TS27 3AA",
  "TS28 5AA","TS29 6AA",
  // Darlington
  "DL1 1AA","DL1 2AA","DL2 1AA","DL3 0AA","DL3 9AA","DL4 1AA","DL5 4AA",
  "DL6 1AA","DL7 0AA","DL8 3AA","DL9 3AA","DL10 4AA","DL11 6AA","DL12 0AA","DL14 6AA",
  // York
  "YO1 7LP","YO1 6AA","YO10 3AA","YO10 5AA","YO11 1AA","YO12 5AA","YO13 0AA",
  "YO14 0AA","YO15 1AA","YO16 4AA","YO17 0AA","YO18 7AA","YO19 5AA","YO21 1AA",
  "YO22 4AA","YO23 1AA","YO24 1AA","YO25 6AA","YO26 5AA","YO30 5AA","YO31 8AA",
  "YO32 9AA","YO41 1AA","YO42 1AA","YO43 3AA","YO51 9AA","YO60 6AA","YO61 1AA",
  "YO62 4AA",
  // Harrogate
  "HG1 1AA","HG1 2AA","HG2 0AA","HG3 1AA","HG4 1AA","HG5 0AA",
  // Leeds
  "LS1 1AA","LS1 4AA","LS2 7AA","LS3 1AA","LS4 2AA","LS5 3AA","LS6 1AA",
  "LS7 1AA","LS8 1AA","LS9 6AA","LS10 1AA","LS11 5AA","LS12 1AA","LS13 2AA",
  "LS14 1AA","LS15 0AA","LS16 5AA","LS17 5AA","LS18 4AA","LS19 7AA","LS20 8AA",
  "LS21 1AA","LS22 4AA","LS23 6AA","LS24 8AA","LS25 1AA","LS26 0AA","LS27 0AA",
  "LS28 5AA","LS29 6AA",
  // Bradford
  "BD1 1AA","BD2 1AA","BD3 0AA","BD4 6AA","BD5 7AA","BD6 1AA","BD7 1AA",
  "BD8 7AA","BD9 4AA","BD10 0AA","BD11 1AA","BD12 0AA","BD13 3AA","BD14 6AA",
  "BD15 7AA","BD16 1AA","BD17 5AA","BD18 1AA","BD19 3AA","BD20 5AA","BD21 1AA",
  "BD22 0AA","BD23 1AA","BD24 9AA",
  // Wakefield
  "WF1 1AA","WF2 0AA","WF3 1AA","WF4 1AA","WF5 0AA","WF6 1AA","WF7 5AA",
  "WF8 1AA","WF9 1AA","WF10 1AA","WF11 0AA","WF12 0AA","WF13 2AA","WF14 0AA","WF15 6AA",
  // Huddersfield
  "HD1 1AA","HD2 1AA","HD3 3AA","HD4 5AA","HD5 0AA","HD6 1AA","HD7 5AA","HD8 0AA","HD9 3AA",
  // Halifax
  "HX1 1AA","HX2 0AA","HX3 0AA","HX4 0AA","HX5 0AA","HX6 2AA","HX7 5AA",
  // Doncaster
  "DN1 1AA","DN2 4AA","DN3 1AA","DN4 0AA","DN5 7AA","DN6 7AA","DN7 4AA",
  "DN8 5AA","DN9 1AA","DN10 4AA","DN11 0AA","DN12 1AA","DN14 5AA","DN15 6AA",
  "DN16 1AA","DN17 1AA","DN18 5AA","DN19 7AA","DN20 0AA","DN21 1AA","DN22 0AA",
  // Hull
  "HU1 1AA","HU2 8AA","HU3 1AA","HU4 6AA","HU5 3AA","HU6 7AA","HU7 4AA",
  "HU8 0AA","HU9 1AA","HU10 6AA","HU11 4AA","HU12 0AA","HU13 0AA","HU14 3AA","HU15 1AA",
  // Sheffield
  "S1 1AA","S1 4AA","S2 4AA","S3 7AA","S4 7AA","S5 0AA","S6 1AA","S7 1AA",
  "S8 0AA","S9 1AA","S10 1AA","S11 7AA","S12 2AA","S13 8AA","S14 1AA",
  // Newcastle
  "NE1 1AA","NE1 7AA","NE2 1AA","NE3 1AA","NE4 5AA","NE5 1AA","NE6 1AA",
  "NE7 7AA","NE8 1AA","NE9 5AA","NE10 0AA","NE11 0AA","NE12 0AA","NE13 6AA",
  "NE15 6AA","NE16 3AA","NE17 7AA","NE18 0AA","NE19 1AA","NE20 0AA",
  // Sunderland
  "SR1 1AA","SR2 7AA","SR3 1AA","SR4 0AA","SR5 1AA","SR6 0AA","SR7 8AA",
  "SR8 1AA",
  // Durham
  "DH1 1AA","DH1 5AA","DH2 1AA","DH3 2AA","DH4 4AA","DH5 0AA","DH6 1AA",
  "DH7 6AA","DH8 0AA","DH9 7AA",
];

function populateDatalist() {
  const dl = document.getElementById("postcode-list");
  POSTCODES.forEach(pc => {
    const opt = document.createElement("option");
    opt.value = pc;
    dl.appendChild(opt);
  });
}

function onPostcodeInput() {
  // Auto-search when user selects from datalist
  const val = document.getElementById("postcode-input").value.trim().toUpperCase();
  if (POSTCODES.includes(val)) searchPostcode();
}

// ── Postcode search ───────────────────────────────────────────────────────────
async function searchPostcode() {
  const raw    = document.getElementById("postcode-input").value.trim().toUpperCase();
  if (!raw) return;
  const errEl  = document.getElementById("search-error");
  const btnTxt = document.getElementById("search-btn-text");
  errEl.style.display = "none";
  btnTxt.textContent  = "⏳ Searching…";
  try {
    const res  = await fetch(`https://api.postcodes.io/postcodes/${encodeURIComponent(raw)}`);
    const data = await res.json();
    if (data.status !== 200 || !data.result) throw new Error("Postcode not found. Please check and try again.");
    const r = data.result;
    LAT = r.latitude; LON = r.longitude;
    document.getElementById("loc-name").textContent   = [r.admin_district, r.region].filter(Boolean).join(", ") || r.postcode;
    document.getElementById("loc-detail").textContent = [r.parliamentary_constituency, r.country].filter(Boolean).join(" · ");
    document.getElementById("loc-coords").textContent = `${LAT.toFixed(4)}°N, ${Math.abs(LON).toFixed(4)}°${LON<0?"W":"E"}`;
    document.getElementById("location-card").style.display = "block";
    await fetchWeather();
  } catch (err) {
    errEl.textContent   = err.message;
    errEl.style.display = "block";
  } finally {
    btnTxt.textContent = "🔍 Search";
  }
}

// ── Weather fetch ─────────────────────────────────────────────────────────────
async function fetchWeather() {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}` +
    `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,rain_sum,` +
    `precipitation_hours,wind_speed_10m_max,wind_direction_10m_dominant,` +
    `wind_gusts_10m_max,soil_moisture_0_to_7cm_mean` +
    `&hourly=pressure_msl,relative_humidity_2m,dew_point_2m` +
    `&timezone=Europe%2FLondon`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Weather fetch failed");
    const data = await res.json();
    const dm   = buildDailyMeans(data);
    forecastData = data.daily.time.map((date, i) => ({
      date, day: shortDay(date), fullDate: longDate(date),
      temp_max:     data.daily.temperature_2m_max[i]          ?? 12,
      temp_min:     data.daily.temperature_2m_min[i]          ?? 5,
      precip:       data.daily.precipitation_sum[i]           ?? 0,
      rain:         data.daily.rain_sum[i]                    ?? 0,
      precip_hours: data.daily.precipitation_hours[i]         ?? 0,
      wind_speed:   data.daily.wind_speed_10m_max[i]          ?? 10,
      wind_dir:     data.daily.wind_direction_10m_dominant[i] ?? 180,
      wind_gusts:   data.daily.wind_gusts_10m_max[i]          ?? 15,
      soil_moisture:data.daily.soil_moisture_0_to_7cm_mean[i] ?? 0.35,
      humidity:     dm.humidity[i]  ?? 80,
      dew_point:    dm.dew_point[i] ?? 6,
    }));
    renderToday(forecastData[0]);
    fillDayDropdown();
    drawForecastChart();
    showSections(["today-section","chart-section","picker-section","prediction-section"]);
  } catch (err) { showError("today-grid", err.message); }
}

function buildDailyMeans(data) {
  const n=data.daily.time.length; const humidity=[],dew_point=[];
  for(let d=0;d<n;d++){
    const s=d*24,e=s+24;
    const sl=arr=>(arr||[]).slice(s,e).filter(v=>v!==null);
    const mn=arr=>arr.length?arr.reduce((a,b)=>a+b,0)/arr.length:null;
    humidity.push(mn(sl(data.hourly?.relative_humidity_2m)));
    dew_point.push(mn(sl(data.hourly?.dew_point_2m)));
  }
  return {humidity,dew_point};
}

// ── Today cards ───────────────────────────────────────────────────────────────
function renderToday(d) {
  document.getElementById("today-date").textContent = d.fullDate;
  document.getElementById("today-grid").innerHTML = `
    ${wcard("🌡️","Temperature",`${d.temp_max.toFixed(1)} / ${d.temp_min.toFixed(1)} °C`,"")}
    ${wcard("🌧️","Precipitation",`${d.precip.toFixed(1)} mm`,precipClass(d.precip))}
    ${wcard("💨","Wind Speed",`${d.wind_speed.toFixed(1)} km/h`,"")}
    ${wcard("🌬️","Wind Gusts",`${d.wind_gusts.toFixed(1)} km/h`,"")}
    ${wcard("💧","Soil Moisture",`${(d.soil_moisture*100).toFixed(1)} %`,moistClass(d.soil_moisture))}
    ${wcard("🌫️","Humidity",`${d.humidity?d.humidity.toFixed(0):"—"} %`,"")}`;
}
function wcard(icon,label,value,cls){
  return `<div class="wcard ${cls}">
    <div class="wcard-icon">${icon}</div>
    <div class="wcard-label">${label}</div>
    <div class="wcard-value">${value}</div>
  </div>`;
}
function precipClass(p){return p>=20?"alert-high":p>=10?"alert-med":p>=3?"alert-low":"";}
function moistClass(m){return m>=0.45?"alert-high":m>=0.38?"alert-med":"";}

// ── Day dropdown ──────────────────────────────────────────────────────────────
function fillDayDropdown() {
  const sel = document.getElementById("day-dropdown");
  sel.innerHTML = '<option value="">— Choose a day —</option>';
  forecastData.forEach((d,i) => {
    const o = document.createElement("option");
    o.value = i; o.textContent = `${d.day}  ${d.date.slice(5)}  (${d.fullDate})`;
    sel.appendChild(o);
  });
}

async function showSelectedDay() {
  const idx = document.getElementById("day-dropdown").value;
  const box = document.getElementById("day-detail-box");
  if (idx==="") { box.style.display="none"; return; }
  const day = forecastData[parseInt(idx)];
  box.innerHTML = `<p class="loading">⏳ Fetching prediction…</p>`;
  box.style.display = "block";
  try {
    const res  = await postJSON(`${API_BASE}/predict`, {days:[prepareDayForAPI(day)]});
    const p    = res.predictions[0];
    const isFlood = p.is_flood_alert;
    const riskClass = getRiskClass(p.flood_prob);

    box.innerHTML = `
      <div class="detail-header">
        <h3>${day.fullDate}</h3>
        <div class="risk-pill ${isFlood?"pill-flood":"pill-safe"}">
          ${isFlood?"🚨":"✅"} ${p.prediction}
        </div>
      </div>

      <!-- Single clear risk label -->
      <div class="risk-verdict ${riskClass}">
        <div class="risk-verdict-icon">${riskIcon(p.flood_prob)}</div>
        <div>
          <div class="risk-verdict-label">${p.risk_level}</div>
          <div class="risk-verdict-sub">Flood probability: ${(p.flood_prob*100).toFixed(1)}%</div>
        </div>
      </div>

      <div class="detail-grid">
        <div class="detail-stat"><span>🌡️ Temp</span><strong>${day.temp_max.toFixed(1)} / ${day.temp_min.toFixed(1)} °C</strong></div>
        <div class="detail-stat"><span>🌧️ Precipitation</span><strong>${day.precip.toFixed(1)} mm</strong></div>
        <div class="detail-stat"><span>💨 Wind</span><strong>${day.wind_speed.toFixed(1)} km/h @ ${Math.round(day.wind_dir)}°</strong></div>
        <div class="detail-stat"><span>💧 Soil moisture</span><strong>${(day.soil_moisture*100).toFixed(1)} %</strong></div>
        <div class="detail-stat"><span>🌫️ Humidity</span><strong>${day.humidity?day.humidity.toFixed(0):"—"} %</strong></div>
        <div class="detail-stat"><span>🌡 Dew Point</span><strong>${day.dew_point?day.dew_point.toFixed(1):"—"} °C</strong></div>
      </div>`;
    box.style.display = "block";
  } catch(err) {
    box.innerHTML = `<p class="error-msg">${err.message}</p>`;
  }
}

function riskIcon(p){return p>=0.75?"🔴":p>=0.50?"🟠":p>=0.25?"🔵":"🟢";}
function getRiskClass(p){return p>=0.75?"verdict-high":p>=0.50?"verdict-med":p>=0.25?"verdict-low":"verdict-vlow";}

// ── 7-day prediction ──────────────────────────────────────────────────────────
async function run7DayPrediction() {
  const btn    = document.getElementById("predict-btn");
  const result = document.getElementById("prediction-result");
  btn.textContent="⏳ Running…"; btn.disabled=true;
  result.innerHTML=`<p class="loading">Sending data to AI model…</p>`;
  const payload = {days: forecastData.map(prepareDayForAPI)};
  try {
    const data = await postJSON(`${API_BASE}/predict`, payload);
    predictionData = data.predictions;

    let html = `<div class="pred-grid">`;
    data.predictions.forEach((p,i) => {
      const fd = forecastData[i];
      html += `
        <div class="pred-card ${p.is_flood_alert?"pred-flood":"pred-safe"}">
          <div class="pred-day">${fd.day}</div>
          <div class="pred-date">${fd.date.slice(5)}</div>
          <div class="pred-icon">${p.is_flood_alert?"🚨":"✅"}</div>
          <div class="pred-label" style="color:${p.risk_colour}">${p.risk_level}</div>
          <div class="pred-prob">${(p.flood_prob*100).toFixed(1)}%</div>
        </div>`;
    });
    html += `</div>`;
    result.innerHTML = html;

    // Auto-fetch SHAP
    fetchSHAP(payload);
  } catch(err) {
    result.innerHTML=`<p class="error-msg">❌ ${err.message}</p>`;
  } finally {
    btn.textContent="🔮 Run AI Prediction"; btn.disabled=false;
  }
}

// ── SHAP ──────────────────────────────────────────────────────────────────────
async function fetchSHAP(payload) {
  const section = document.getElementById("xai-section");
  section.style.display="block";
  setTimeout(()=>section.scrollIntoView({behavior:"smooth",block:"start"}),300);
  document.getElementById("shap-bullets").innerHTML="<li class='loading'>Loading SHAP explanation…</li>";

  try {
    const data = await postJSON(`${API_BASE}/explain`, payload);
    explanationData = data.explanations;
    document.getElementById("xai-method-label").textContent = `Method: ${data.method}`;
    buildXAIDayTabs();
    renderXAIForDay(0);
  } catch(err) {
    document.getElementById("shap-bullets").innerHTML=
      `<li class="error-msg">Could not load explanation: ${err.message}</li>`;
  }
}

function buildXAIDayTabs() {
  const tabs = document.getElementById("xai-day-tabs");
  tabs.innerHTML="";
  forecastData.forEach((fd,i)=>{
    const btn=document.createElement("button");
    btn.className=`tab-btn ${i===0?"active":""}`;
    btn.textContent=`${fd.day} ${fd.date.slice(5)}`;
    btn.onclick=()=>{
      document.querySelectorAll(".tab-btn").forEach(b=>b.classList.remove("active"));
      btn.classList.add("active"); renderXAIForDay(i);
    };
    tabs.appendChild(btn);
  });
}

function renderXAIForDay(idx) {
  activeXAIDay = idx;
  const exp = explanationData[idx];
  if (!exp) return;
  const riskCol = predictionData[idx]?.risk_colour??"#3b82f6";
  drawGauge(exp.flood_prob, riskCol);
  document.getElementById("gauge-pct").textContent  = `${(exp.flood_prob*100).toFixed(1)}%`;
  document.getElementById("gauge-risk").textContent = predictionData[idx]?.risk_level??"";
  document.getElementById("gauge-risk").style.color = riskCol;
  const ul=document.getElementById("shap-bullets");
  ul.innerHTML=exp.bullets.length
    ? exp.bullets.map(b=>`<li>${b}</li>`).join("")
    : `<li>Combined weather conditions drive this prediction — no single dominant factor.</li>`;
  drawSHAPChart(exp.top_features);
}

// ── D3 Forecast chart ─────────────────────────────────────────────────────────
function drawForecastChart() {
  const svg=d3.select("#d3-chart"); svg.selectAll("*").remove();
  const w=Math.min(960,window.innerWidth-40),h=320,m={top:30,right:20,bottom:60,left:55};
  svg.attr("width",w).attr("height",h);
  const x=d3.scaleBand().domain(forecastData.map(d=>d.date)).range([m.left,w-m.right]).padding(0.3);
  const yT=d3.scaleLinear().domain([0,d3.max(forecastData,d=>d.temp_max)+5]).range([h-m.bottom,m.top]);
  const yP=d3.scaleLinear().domain([0,Math.max(15,d3.max(forecastData,d=>d.precip)+5)]).range([h-m.bottom,m.top]);
  svg.append("g").attr("class","grid").attr("transform",`translate(${m.left},0)`)
    .call(d3.axisLeft(yT).tickSize(-(w-m.left-m.right)).tickFormat("")).select(".domain").remove();
  svg.selectAll(".pb").data(forecastData).join("rect")
    .attr("x",d=>x(d.date)).attr("y",d=>yP(d.precip))
    .attr("width",x.bandwidth()).attr("height",d=>h-m.bottom-yP(d.precip))
    .attr("fill",d=>d.precip>=10?"#6366f1":"#818cf8").attr("opacity",0.75).attr("rx",3);
  const lMax=d3.line().x(d=>x(d.date)+x.bandwidth()/2).y(d=>yT(d.temp_max)).curve(d3.curveMonotoneX);
  const lMin=d3.line().x(d=>x(d.date)+x.bandwidth()/2).y(d=>yT(d.temp_min)).curve(d3.curveMonotoneX);
  svg.append("path").datum(forecastData).attr("fill","none").attr("stroke","#60a5fa").attr("stroke-width",2.5).attr("d",lMax);
  svg.append("path").datum(forecastData).attr("fill","none").attr("stroke","#a5b4fc").attr("stroke-width",1.8).attr("stroke-dasharray","4,3").attr("d",lMin);
  svg.selectAll(".dot").data(forecastData).join("circle")
    .attr("cx",d=>x(d.date)+x.bandwidth()/2).attr("cy",d=>yT(d.temp_max)).attr("r",4).attr("fill","#60a5fa");
  svg.selectAll(".lm").data(forecastData).join("text")
    .attr("x",d=>x(d.date)+x.bandwidth()/2).attr("y",d=>yT(d.temp_max)-8)
    .attr("text-anchor","middle").attr("fill","#e2e8f0").attr("font-size","11px")
    .text(d=>d.temp_max.toFixed(0)+"°");
  svg.selectAll(".lp").data(forecastData.filter(d=>d.precip>0)).join("text")
    .attr("x",d=>x(d.date)+x.bandwidth()/2).attr("y",d=>yP(d.precip)-5)
    .attr("text-anchor","middle").attr("fill","#a5b4fc").attr("font-size","10px")
    .text(d=>d.precip.toFixed(1));
  svg.append("g").attr("transform",`translate(0,${h-m.bottom})`)
    .call(d3.axisBottom(x).tickFormat(d=>{const f=forecastData.find(fd=>fd.date===d);return `${f.day}\n${d.slice(5)}`;}))
    .selectAll("text").attr("text-anchor","middle").attr("dy","1.4em").attr("font-size","12px").attr("fill","#94a3b8");
  svg.append("g").attr("transform",`translate(${m.left},0)`)
    .call(d3.axisLeft(yT).ticks(6).tickFormat(d=>d+"°"))
    .selectAll("text").attr("fill","#60a5fa").attr("font-size","11px");
}

// ── D3 SHAP chart ─────────────────────────────────────────────────────────────
function drawSHAPChart(features) {
  const el=d3.select("#shap-chart"); el.selectAll("*").remove();
  if(!features?.length) return;
  const data=features.slice(0,10);
  const w=Math.min(700,window.innerWidth-60);
  const barH=36,m={top:10,right:90,bottom:10,left:210};
  const h=data.length*barH+m.top+m.bottom;
  el.attr("width",w).attr("height",h);
  const maxAbs=d3.max(data,d=>d.abs_shap)||0.01;
  const xS=d3.scaleLinear().domain([-maxAbs,maxAbs]).range([m.left,w-m.right]);
  const yS=d3.scaleBand().domain(data.map((_,i)=>i)).range([m.top,h-m.bottom]).padding(0.2);
  const zero=xS(0);
  el.append("line").attr("x1",zero).attr("x2",zero).attr("y1",m.top).attr("y2",h-m.bottom)
    .attr("stroke","#475569").attr("stroke-width",1.5);
  el.selectAll(".sb").data(data).join("rect").attr("class","sb")
    .attr("x",d=>d.shap_value>=0?zero:xS(d.shap_value))
    .attr("y",(_,i)=>yS(i)).attr("width",d=>Math.abs(xS(d.shap_value)-zero))
    .attr("height",yS.bandwidth()).attr("fill",d=>d.shap_value>=0?"#ef4444":"#22c55e")
    .attr("rx",3).attr("opacity",0.85);
  el.selectAll(".sl").data(data).join("text").attr("class","sl")
    .attr("x",m.left-8).attr("y",(_,i)=>yS(i)+yS.bandwidth()/2+4)
    .attr("text-anchor","end").attr("fill","#e2e8f0").attr("font-size","12px")
    .text(d=>trunc(d.display_name,26));
  el.selectAll(".sv").data(data).join("text").attr("class","sv")
    .attr("x",d=>d.shap_value>=0?xS(d.shap_value)+5:xS(d.shap_value)-5)
    .attr("y",(_,i)=>yS(i)+yS.bandwidth()/2+4)
    .attr("text-anchor",d=>d.shap_value>=0?"start":"end")
    .attr("fill",d=>d.shap_value>=0?"#fca5a5":"#86efac").attr("font-size","11px")
    .text(d=>(d.shap_value>=0?"+":"")+d.shap_value.toFixed(3));
  el.selectAll(".sfv").data(data).join("text").attr("class","sfv")
    .attr("x",w-m.right+5).attr("y",(_,i)=>yS(i)+yS.bandwidth()/2+4)
    .attr("fill","#94a3b8").attr("font-size","10px")
    .text(d=>fmtVal(d.feature,d.value));
}

// ── Gauge ─────────────────────────────────────────────────────────────────────
function drawGauge(prob,color){
  const svg=d3.select("#gauge-svg"); svg.selectAll("*").remove();
  const cx=110,cy=115,r=90,sw=18,sa=-Math.PI,ea=0,angle=sa+prob*Math.PI;
  const arc=(s,e)=>{const lg=(e-s)>Math.PI?1:0;return `M ${cx+r*Math.cos(s)} ${cy+r*Math.sin(s)} A ${r} ${r} 0 ${lg} 1 ${cx+r*Math.cos(e)} ${cy+r*Math.sin(e)}`;};
  svg.append("path").attr("d",arc(sa,ea)).attr("fill","none").attr("stroke","#1e293b").attr("stroke-width",sw);
  if(prob>0) svg.append("path").attr("d",arc(sa,angle)).attr("fill","none").attr("stroke",color).attr("stroke-width",sw).attr("stroke-linecap","round");
  [0,0.25,0.5,0.75,1].forEach(v=>{
    const a=sa+v*Math.PI,ir=r-sw/2-2,or_=r+sw/2+4;
    svg.append("line").attr("x1",cx+ir*Math.cos(a)).attr("y1",cy+ir*Math.sin(a))
      .attr("x2",cx+or_*Math.cos(a)).attr("y2",cy+or_*Math.sin(a)).attr("stroke","#334155").attr("stroke-width",2);
  });
  [["0%",0],["50%",0.5],["100%",1]].forEach(([lbl,v])=>{
    const a=sa+v*Math.PI,lr=r+sw/2+18;
    svg.append("text").attr("x",cx+lr*Math.cos(a)).attr("y",cy+lr*Math.sin(a))
      .attr("text-anchor","middle").attr("dominant-baseline","middle")
      .attr("fill","#64748b").attr("font-size","10px").text(lbl);
  });
}

// ── API payload ───────────────────────────────────────────────────────────────
function prepareDayForAPI(day) {
  const dt = new Date(day.date);
  return {
    wx_temp_max:           day.temp_max,
    wx_temp_min:           day.temp_min,
    wx_precipitation_sum:  day.precip,
    wx_rain_sum:           day.rain ?? day.precip,
    wx_snowfall_sum:       0,
    wx_wind_speed_max:     day.wind_speed,
    wx_wind_gusts_max:     day.wind_gusts ?? day.wind_speed*1.4,
    wx_humidity_mean:      day.humidity ?? 80,
    wx_soil_moisture_mean: day.soil_moisture,
    latitude:              LAT,
    longitude:             LON,
    pub_month:             dt.getMonth()+1,
    pub_year:              dt.getFullYear(),
  };
}

// ── Utilities ─────────────────────────────────────────────────────────────────
async function postJSON(url,body){
  const res=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  if(!res.ok) throw new Error(await res.text());
  return res.json();
}
function showSections(ids){ids.forEach(id=>{const el=document.getElementById(id);if(el)el.style.display="block";});}
function showError(id,msg){const el=document.getElementById(id);if(el)el.innerHTML=`<p class="error-msg">⚠️ ${msg}</p>`;}
function shortDay(s){return new Date(s).toLocaleDateString("en-GB",{weekday:"short"});}
function longDate(s){return new Date(s).toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"});}
function trunc(s,n){return s.length>n?s.slice(0,n-1)+"…":s;}
function fmtVal(feat,val){
  if(feat.includes("soil_moisture")) return `${(val*100).toFixed(0)}%`;
  if(feat.includes("precipitation")||feat.includes("rain")||feat.includes("snow")) return `${val.toFixed(1)}mm`;
  if(feat.includes("temp")||feat.includes("dew")) return `${val.toFixed(1)}°`;
  if(feat.includes("wind")) return `${val.toFixed(0)}km/h`;
  if(feat.includes("humidity")) return `${val.toFixed(0)}%`;
  return val.toFixed(2);
}

// ── Init ──────────────────────────────────────────────────────────────────────
window.addEventListener("load", () => {
  populateDatalist();
  document.getElementById("postcode-input").value = "TS1 1AA";
  searchPostcode();
});
