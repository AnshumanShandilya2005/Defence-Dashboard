"use strict";

const COUNTRY_NAMES = {
  IND: "India",
  USA: "United States",
  CHN: "China",
  RUS: "Russia",
  GBR: "United Kingdom",
  FRA: "France",
  DEU: "Germany",
  JPN: "Japan",
  SAU: "Saudi Arabia",
  PAK: "Pakistan"
};


const CAP_COUNTRIES = ["USA", "RUS", "CHN", "IND", "GBR", "FRA", "PAK"];


const NAVAL_STRENGTH = {
  USA: 480,
  RUS: 280,
  CHN: 360,
  IND: 150,
  GBR: 80,
  FRA: 75,
  PAK: 50
};



const NUCLEAR_WARHEADS = {
  USA: 5300,
  RUS: 6000,
  CHN: 500,
  IND: 220,
  GBR: 225,
  FRA: 290,
  PAK: 130
};


const COUNTRY_NEWS_CODE = {
  IND: "in",
  USA: "us",
  CHN: "cn",
  RUS: "ru",
  GBR: "gb",
  FRA: "fr",
  DEU: "de",
  JPN: "jp",
  SAU: "sa",
  PAK: "pk"
};


const NEWS_API_KEY = "pub_eb99f8b154554a93b84e044b0367ed7b";
;

let chart = null;
let capabilitiesChart = null;
let currentView = "total";
let mainMap = null;
let modalMap = null;
let modalGeojsonLayer = null;

function setLoading(show) {
  const el = document.getElementById("loading");
  const btn = document.getElementById("loadBtn");
  if (el) el.classList.toggle("visible", !!show);
  if (btn) btn.disabled = !!show;
}

function setStat(id, value, extraClass = "") {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = value;
  el.className = "stat-value" + (extraClass ? " " + extraClass : "");
}

function setStatsPlaceholder() {
  setStat("statLatest", "—");
  setStat("statGrowth", "—");
  setStat("statAvg", "—");
  setStat("statPeak", "—");
}

function updateStatsFromSpending(years, spending) {
  if (!spending.length) {
    setStatsPlaceholder();
    return;
  }
  const latest = spending[spending.length - 1];
  const first = spending[0];
  const growth = first ? ((latest - first) / first) * 100 : 0;
  const sum = spending.reduce((a, b) => a + b, 0);
  const avg = (sum / spending.length).toFixed(1);
  const peakIdx = spending.indexOf(Math.max(...spending));
  const peakYear = years[peakIdx] || "—";

  setStat("statLatest", `$${latest.toFixed(1)} bn`);
  setStat("statGrowth", `${growth >= 0 ? "+" : ""}${growth.toFixed(1)}%`, growth >= 0 ? "positive" : "negative");
  setStat("statAvg", `$${avg} bn`);
  setStat("statPeak", peakYear);
}

function setInsight(html) {
  const el = document.getElementById("output");
  if (el) el.innerHTML = html;
}

function drawChart(labels, data, labelText = "Military spending (USD bn)", datasets = null) {
  if (chart) chart.destroy();

  const ctx = document.getElementById("chart");
  if (!ctx) return;

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    aspectRatio: 2.2,
    plugins: {
      legend: {
        labels: { color: "#94a3b8", font: { family: "Outfit", size: 12 } }
      }
    },
    scales: {
      x: {
        grid: { color: "rgba(45, 58, 82, 0.6)" },
        ticks: { color: "#94a3b8", maxRotation: 45 }
      },
      y: {
        grid: { color: "rgba(45, 58, 82, 0.6)" },
        ticks: { color: "#94a3b8" }
      }
    }
  };

  if (datasets && datasets.length) {
    const colors = ["#f59e0b", "#38bdf8", "#22c55e", "#a78bfa", "#f472b6"];
    datasets.forEach((ds, i) => {
      ds.borderColor = colors[i % colors.length];
      ds.backgroundColor = ds.borderColor + "20";
      ds.fill = false;
      ds.tension = 0.3;
      ds.borderWidth = 2;
    });
    chart = new Chart(ctx, {
      type: "line",
      data: { labels, datasets },
      options
    });
  } else {
    chart = new Chart(ctx, {
      type: "line",
      data: {
        labels,
        datasets: [{
          label: labelText,
          data,
          borderColor: "#f59e0b",
          backgroundColor: "rgba(245, 158, 11, 0.1)",
          fill: true,
          tension: 0.3,
          borderWidth: 2
        }]
      },
      options
    });
  }
}

function updateCapabilitiesChart(metric) {
  const canvas = document.getElementById("capabilitiesChart");
  if (!canvas || typeof Chart === "undefined") return;

  const select = document.getElementById("capMetric");
  const metricKey = metric || (select ? select.value : "naval");

  const source =
    metricKey === "nuclear"
      ? NUCLEAR_WARHEADS
      : NAVAL_STRENGTH;

  const labels = CAP_COUNTRIES.map(code => COUNTRY_NAMES[code] || code);
  const data = CAP_COUNTRIES.map(code => source[code]);

  if (capabilitiesChart) capabilitiesChart.destroy();

  const colors = [
    "#f59e0b",
    "#38bdf8",
    "#22c55e",
    "#a78bfa",
    "#f97316",
    "#e11d48",
    "#0ea5e9"
  ];

  capabilitiesChart = new Chart(canvas, {
    type: "doughnut",
    data: {
      labels,
      datasets: [
        {
          label:
            metricKey === "nuclear"
              ? "Estimated nuclear warheads"
              : "Naval fleet strength (index)",
          data,
          backgroundColor: CAP_COUNTRIES.map(
            (_, i) => colors[i % colors.length]
          ),
          borderColor: "rgba(15, 23, 42, 0.95)",
          borderWidth: 1
        }
      ]
    },
    options: {
      plugins: {
        legend: {
          position: "right",
          labels: {
            color: "#e2e8f0",
            font: { family: "Outfit", size: 11 }
          }
        },
        tooltip: {
          callbacks: {
            label(context) {
              const label = context.label || "";
              const value = context.parsed || 0;
              if (metricKey === "nuclear") {
                return `${label}: ~${value.toLocaleString()} warheads`;
              }
              return `${label}: index ${value}`;
            }
          }
        }
      }
    }
  });

  const caption = document.getElementById("capabilitiesCaption");
  if (caption) {
    caption.textContent =
      metricKey === "nuclear"
        ? "Approximate comparison of estimated total nuclear warheads for selected states (static, illustrative data)."
        : "Illustrative index of relative naval fleet strength (major combat-capable vessels), not real-time figures.";
  }
}

async function loadNews() {
  const countrySelect = document.getElementById("newsCountry");
  const listEl = document.getElementById("newsList");
  const btn = document.getElementById("newsLoadBtn");

  if (!countrySelect || !listEl) return;

  const country3 = countrySelect.value || "IND";
  const apiCountry = COUNTRY_NEWS_CODE[country3] || "us";

  const countryName = COUNTRY_NAMES[country3] || "India";
  const baseQuery = `"${countryName}" AND (defence OR economy OR diplomacy)`;

  if (!NEWS_API_KEY) {
    listEl.innerHTML =
      '<p class="news-placeholder">To load live headlines, add your NewsAPI.org key to <code>NEWS_API_KEY</code> in <code>script.js</code>.</p>';
    return;
  }

  const url =
    "https://newsdata.io/api/1/news" +
    `?apikey=${encodeURIComponent(NEWS_API_KEY)}` +
    `&country=${encodeURIComponent(apiCountry)}` +
    `&q=${encodeURIComponent(baseQuery)}`;

  listEl.innerHTML = '<p class="news-placeholder">Loading headlines…</p>';
  if (btn) btn.disabled = true;

  try {
    const res = await fetch(url);
    if (!res.ok) {
      const errorText = await res.text();
      console.error("API error details:", errorText);
      throw new Error(`News API error: ${res.status}`);
    }
    const json = await res.json();
    const articles = Array.isArray(json.results) ? json.results.slice(0, 10) : [];

    if (!articles.length) {
      listEl.innerHTML =
        '<p class="news-placeholder">No recent headlines found for this selection. Try a different country.</p>';
      return;
    }

    const formatDate = (dateStr) => {
      if (!dateStr) return "";
      const d = new Date(dateStr);
      return isNaN(d) ? dateStr : d.toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    };

    listEl.innerHTML = articles
      .map((a) => {
        const title = a.title || "Untitled";
        const urlItem = a.link || "#";
        const source = a.source_name || "Unknown source";
        const time = formatDate(a.pubDate);
        const desc = a.description || "";
        return `
          <article class="news-item">
            <h3 class="news-item-title"><a href="${urlItem}" target="_blank" rel="noopener">${title}</a></h3>
            <div class="news-meta">
              <span>${source}</span>
              ${time ? `<span>${time}</span>` : ""}
            </div>
            ${desc ? `<p class="news-description">${desc}</p>` : ""}
          </article>
        `;
      })
      .join("");
  } catch (err) {
    console.error("News fetch error:", err);
    listEl.innerHTML =
      '<p class="news-placeholder">Could not load headlines right now. Check your connection or API key and try again.</p>';
  } finally {
    if (btn) btn.disabled = false;
  }
}

const MAX_COMPARE_COUNTRIES = 6;

function getCompareCountries() {
  return Array.from(document.querySelectorAll(".compare-chip[data-code]")).map(el => el.getAttribute("data-code"));
}

function addCompareCountry(code) {
  if (!code) return;
  const list = getCompareCountries();
  if (list.includes(code)) return;
  if (list.length >= MAX_COMPARE_COUNTRIES) return;
  const name = COUNTRY_NAMES[code] || code;
  const container = document.getElementById("compareChips");
  if (!container) return;
  const chip = document.createElement("div");
  chip.className = "compare-chip";
  chip.setAttribute("data-code", code);
  chip.innerHTML = `<span>${name}</span><button type="button" aria-label="Remove ${name}">×</button>`;
  chip.querySelector("button").addEventListener("click", () => removeCompareCountry(code));
  container.appendChild(chip);
  const select = document.getElementById("compareCountrySelect");
  if (select) select.value = "";
}

function removeCompareCountry(code) {
  const el = document.querySelector(`.compare-chip[data-code="${code}"]`);
  if (el) el.remove();
}

function showComparePanel(show) {
  const panel = document.getElementById("comparePanel");
  if (panel) {
    panel.classList.toggle("visible", !!show);
    panel.setAttribute("aria-hidden", !show);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const tabs = document.querySelectorAll(".tab[data-view]");
  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      currentView = tab.getAttribute("data-view");
      showComparePanel(currentView === "compare");
      if (currentView === "compare" && getCompareCountries().length === 0) {
        addCompareCountry("IND");
        addCompareCountry("USA");
      }
    });
  });

  const compareAddBtn = document.getElementById("compareAddBtn");
  const compareSelect = document.getElementById("compareCountrySelect");
  if (compareAddBtn && compareSelect) {
    compareAddBtn.addEventListener("click", () => {
      const code = compareSelect.value;
      if (code) addCompareCountry(code);
    });
    compareSelect.addEventListener("change", () => {
      const code = compareSelect.value;
      if (code) addCompareCountry(code);
    });
  }

  showComparePanel(currentView === "compare");
  if (currentView === "compare" && getCompareCountries().length === 0) {
    addCompareCountry("IND");
    addCompareCountry("USA");
  }

  const capMetricSelect = document.getElementById("capMetric");
  if (capMetricSelect) {
    capMetricSelect.addEventListener("change", () => updateCapabilitiesChart());
  }

  updateCapabilitiesChart();

  const newsCountry = document.getElementById("newsCountry");
  const mainCountry = document.getElementById("country");
  if (newsCountry && mainCountry) {
    newsCountry.value = mainCountry.value;
  }
  const newsBtn = document.getElementById("newsLoadBtn");
  if (newsBtn) {
    newsBtn.addEventListener("click", () => loadNews());
  }

  loadCurrentView();
  initWorldMap();
});

// --- Map Initialization ---
async function initWorldMap() {
  const container = document.getElementById("worldMap");
  if (!container || typeof L === "undefined") return;

  mainMap = L.map("worldMap", {
    center: [20, 0],
    zoom: 2,
    minZoom: 1,
    maxBounds: [[-90, -180], [90, 180]]
  });

  L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
    attribution: '&copy; CartoDB',
    subdomains: 'abcd',
    maxZoom: 19
  }).addTo(mainMap);

  try {
    setLoading(true);
    const res = await fetch("https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson");
    if (!res.ok) throw new Error("Could not load GeoJSON");
    const geoData = await res.json();

    L.geoJSON(geoData, {
      style: {
        color: "#2d3a52",
        weight: 1,
        fillColor: "#1a2235",
        fillOpacity: 0.8
      },
      onEachFeature: (feature, layer) => {
        layer.on({
          mouseover: (e) => {
            const l = e.target;
            l.setStyle({
              weight: 2,
              color: "#f59e0b",
              fillColor: "#d97706",
              fillOpacity: 0.4
            });
            l.bringToFront();
          },
          mouseout: (e) => {
            const l = e.target;
            l.setStyle({
              color: "#2d3a52",
              weight: 1,
              fillColor: "#1a2235",
              fillOpacity: 0.8
            });
          },
          click: (e) => {
            openCountryModal(feature);
          }
        });
      }
    }).addTo(mainMap);
  } catch (err) {
    console.error("Error loading map data:", err);
  } finally {
    setLoading(false);
  }
}

function openCountryModal(feature) {
  const modal = document.getElementById("countryModal");
  if (!modal) return;
  
  const countryName = feature.properties.ADMIN || feature.properties.name || "Unknown";
  document.getElementById("modalCountryName").textContent = countryName;

  const traits = typeof getCulturalTraits !== "undefined" ? getCulturalTraits(countryName) : [];
  const listEl = document.getElementById("culturalTraitsList");
  if (traits && traits.length) {
    listEl.innerHTML = traits.map(t => `<li>${t}</li>`).join("");
  } else {
    listEl.innerHTML = `<li>No cultural data available for ${countryName}.</li>`;
  }

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");

  if (!modalMap) {
    modalMap = L.map("modalMap", {
      zoomControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false
    });
    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png", {
      attribution: '&copy; CartoDB',
      subdomains: 'abcd',
      maxZoom: 19
    }).addTo(modalMap);
  }

  if (modalGeojsonLayer) {
    modalGeojsonLayer.remove();
  }

  modalGeojsonLayer = L.geoJSON(feature, {
    style: {
      color: "#f59e0b",
      weight: 2,
      fillColor: "#f59e0b",
      fillOpacity: 0.2
    }
  }).addTo(modalMap);

  // Need slight delay to wait for modal transition
  setTimeout(() => {
    modalMap.invalidateSize();
    modalMap.fitBounds(modalGeojsonLayer.getBounds(), { padding: [20, 20] });
  }, 50);
}

document.addEventListener("DOMContentLoaded", () => {
  const modalClose = document.getElementById("modalClose");
  const modal = document.getElementById("countryModal");
  
  if (modalClose && modal) {
    modalClose.addEventListener("click", () => {
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
    });
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        modal.classList.remove("open");
        modal.setAttribute("aria-hidden", "true");
      }
    });
  }
});

async function loadCurrentView() {
  if (currentView === "total") return loadData();
  if (currentView === "percapita") return loadPerCapita();
  if (currentView === "compare") return compareCountries();
}

async function loadData() {
  const country = document.getElementById("country").value;
  const countryName = COUNTRY_NAMES[country] || country;
  setLoading(true);
  setInsight("Loading…");
  setStatsPlaceholder();

  const url = `https://api.worldbank.org/v2/country/${country}/indicator/MS.MIL.XPND.CD?format=json&per_page=60`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Network response not OK");
    const json = await response.json();

    if (!json[1] || !json[1].length) {
      setInsight(`No World Bank data available for <strong>${countryName}</strong>.`);
      setLoading(false);
      return;
    }

    const records = json[1]
      .filter(item => item.value !== null)
      .slice(0, 15)
      .reverse();

    const years = records.map(item => item.date);
    const spending = records.map(item => item.value / 1e9);

    drawChart(years, spending, "Military spending (USD bn)");
    updateStatsFromSpending(years, spending);

    const growth = spending.length >= 2
      ? (((spending[spending.length - 1] - spending[0]) / spending[0]) * 100).toFixed(1)
      : "—";
    const latestBn = spending.length ? spending[spending.length - 1].toFixed(1) : "—";

    setInsight(
      `For <strong>${countryName}</strong>, military expenditure in the latest year in this series is <strong>$${latestBn} billion USD</strong>. ` +
      (spending.length >= 2
        ? `Over the selected period, spending <strong>${Number(growth) >= 0 ? "increased" : "decreased"}</strong> by <strong>${Math.abs(Number(growth)).toFixed(1)}%</strong>. `
        : "") +
      "Data: World Bank (current USD)."
    );

    document.getElementById("chartCaption").textContent =
      `Military expenditure (current USD), ${years[0] || ""} – ${years[years.length - 1] || ""}.`;
  } catch (err) {
    console.error("Fetch error:", err);
    setInsight("Could not load data. Check your connection and try again.");
  } finally {
    setLoading(false);
  }
}

async function loadPerCapita() {
  const country = document.getElementById("country").value;
  const countryName = COUNTRY_NAMES[country] || country;
  setLoading(true);
  setInsight("Loading…");
  setStatsPlaceholder();

  const spendURL = `https://api.worldbank.org/v2/country/${country}/indicator/MS.MIL.XPND.CD?format=json&per_page=60`;
  const popURL = `https://api.worldbank.org/v2/country/${country}/indicator/SP.POP.TOTL?format=json&per_page=60`;

  try {
    const [spendRes, popRes] = await Promise.all([fetch(spendURL), fetch(popURL)]);
    const spendData = await spendRes.json();
    const popData = await popRes.json();

    const spend = (spendData[1] || []).filter(d => d.value !== null).slice(0, 15).reverse();
    const popByYear = {};
    (popData[1] || []).filter(d => d.value !== null).forEach(d => { popByYear[d.date] = d.value; });

    const years = [];
    const perCapita = [];
    spend.forEach(d => {
      const pop = popByYear[d.date];
      if (pop && pop > 0) {
        years.push(d.date);
        perCapita.push(Number((d.value / pop).toFixed(2)));
      }
    });

    if (!years.length) {
      setInsight(`No per capita data available for <strong>${countryName}</strong>.`);
      setLoading(false);
      return;
    }

    drawChart(years, perCapita, "Per capita military spending (USD)");

    const latest = perCapita[perCapita.length - 1];
    const first = perCapita[0];
    const growth = first ? (((latest - first) / first) * 100).toFixed(1) : "—";
    const avg = (perCapita.reduce((a, b) => a + b, 0) / perCapita.length).toFixed(2);
    const peakIdx = perCapita.indexOf(Math.max(...perCapita));
    const peakYear = years[peakIdx] || "—";

    setStat("statLatest", `$${latest.toFixed(2)}`);
    setStat("statGrowth", `${Number(growth) >= 0 ? "+" : ""}${growth}%`, Number(growth) >= 0 ? "positive" : "negative");
    setStat("statAvg", `$${avg}`);
    setStat("statPeak", peakYear);

    setInsight(
      `Per capita military spending for <strong>${countryName}</strong> is <strong>$${latest.toFixed(2)}</strong> in the latest year. ` +
      `Average over the period: <strong>$${avg}</strong>. ` +
      (perCapita.length >= 2 ? `Change: <strong>${Number(growth) >= 0 ? "+" : ""}${growth}%</strong>. ` : "") +
      "Data: World Bank."
    );

    document.getElementById("chartCaption").textContent =
      `Per capita military expenditure (USD), ${years[0]} – ${years[years.length - 1]}.`;
  } catch (err) {
    console.error("Fetch error:", err);
    setInsight("Could not load per capita data. Check your connection and try again.");
  } finally {
    setLoading(false);
  }
}

async function compareCountries() {
  const compareList = getCompareCountries();
  if (compareList.length < 2) {
    setInsight("Add at least <strong>2 countries</strong> in the “Countries to compare” section above, then click Load data.");
    return;
  }

  setLoading(true);
  setInsight("Loading comparison…");
  setStatsPlaceholder();

  try {
    const promises = compareList.map(c =>
      fetch(`https://api.worldbank.org/v2/country/${c}/indicator/MS.MIL.XPND.CD?format=json&per_page=60`)
        .then(r => r.json())
    );
    const results = await Promise.all(promises);

    const byYear = {};
    compareList.forEach((code, i) => {
      const records = (results[i][1] || []).filter(d => d.value !== null);
      records.forEach(d => {
        if (!byYear[d.date]) byYear[d.date] = {};
        byYear[d.date][code] = d.value / 1e9;
      });
    });

    const labels = Object.keys(byYear).sort().slice(-10);
    const datasets = compareList.map(code => ({
      label: COUNTRY_NAMES[code] || code,
      data: labels.map(y => byYear[y][code] ?? null)
    }));

    drawChart(labels, null, null, datasets);

    const names = compareList.map(c => COUNTRY_NAMES[c] || c).join(", ");
    setInsight(
      `Comparison of total military expenditure (USD bn) for <strong>${names}</strong>. ` +
      "Use the chart to compare trends over the last 10 years. Data: World Bank."
    );

    document.getElementById("chartCaption").textContent =
      "Comparison of military expenditure (current USD, billions).";
  } catch (err) {
    console.error("Fetch error:", err);
    setInsight("Could not load comparison data. Check your connection and try again.");
  } finally {
    setLoading(false);
  }
}


(function initParticles() {
  const canvas = document.getElementById("particles");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  let particles = [];
  let glowParticles = [];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initParticleList();
  }

  function initParticleList() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const count = Math.min(80, Math.floor((w * h) / 18000));
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.2 + 0.4,
        opacity: Math.random() * 0.4 + 0.15
      });
    }
    const glowCount = Math.min(12, Math.max(5, Math.floor((w * h) / 120000)));
    glowParticles = [];
    for (let i = 0; i < glowCount; i++) {
      glowParticles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.15,
        vy: (Math.random() - 0.5) * 0.15,
        radius: Math.random() * 35 + 45,
        coreOpacity: Math.random() * 0.12 + 0.06
      });
    }
  }

  function draw() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    glowParticles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < -p.radius || p.x > w + p.radius) p.vx *= -1;
      if (p.y < -p.radius || p.y > h + p.radius) p.vy *= -1;
      p.x = Math.max(-p.radius, Math.min(w + p.radius, p.x));
      p.y = Math.max(-p.radius, Math.min(h + p.radius, p.y));

      const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
      gradient.addColorStop(0, `rgba(245, 158, 11, ${p.coreOpacity})`);
      gradient.addColorStop(0.25, `rgba(245, 158, 11, ${p.coreOpacity * 0.4})`);
      gradient.addColorStop(0.6, `rgba(245, 158, 11, 0.06)`);
      gradient.addColorStop(1, "rgba(245, 158, 11, 0)");
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
    });

    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      p.x = Math.max(0, Math.min(w, p.x));
      p.y = Math.max(0, Math.min(h, p.y));

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(245, 158, 11, ${p.opacity})`;
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener("resize", resize);
  draw();
})();
