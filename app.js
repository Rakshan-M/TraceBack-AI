const API_BASE = "http://127.0.0.1:5000/api";
let mapInstance = null;
let markersLayer = null;
let chartInstance = null;
let latestClusters = [];

// True geographic GeoJSON features for North Bengaluru wards, NH-44 corridor, and Jakkur Lake
const NORTH_BENGALURU_GEOJSON = {
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": { "name": "Yelahanka Ward 4", "kind": "ward", "fill": "#132238", "stroke": "#334155" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[77.572, 13.112], [77.589, 13.112], [77.589, 13.088], [77.572, 13.088], [77.572, 13.112]]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "Sahakarnagar & Kogilu", "kind": "ward", "fill": "#16263e", "stroke": "#334155" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[77.589, 13.112], [77.608, 13.112], [77.608, 13.090], [77.589, 13.090], [77.589, 13.112]]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "Jakkur Zone", "kind": "ward", "fill": "#111f34", "stroke": "#334155" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[77.589, 13.090], [77.608, 13.090], [77.608, 13.074], [77.589, 13.074], [77.589, 13.090]]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "Jakkur Lake", "kind": "lake", "fill": "#0c4a6e", "stroke": "#38bdf8" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[77.601, 13.084], [77.606, 13.084], [77.606, 13.076], [77.601, 13.076], [77.601, 13.084]]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "NH-44 / Bellary Road Corridor", "kind": "road_major" },
      "geometry": {
        "type": "LineString",
        "coordinates": [[77.596, 13.112], [77.597, 13.095], [77.599, 13.074]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "Doddaballapur Main Road", "kind": "road_major" },
      "geometry": {
        "type": "LineString",
        "coordinates": [[77.584, 13.112], [77.591, 13.105], [77.597, 13.095]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "Yelahanka — Kogilu Connector", "kind": "road_minor" },
      "geometry": {
        "type": "LineString",
        "coordinates": [[77.575, 13.100], [77.584, 13.100], [77.602, 13.101]]
      }
    }
  ]
};

function switchTab(tab) {
  const isCitizen = tab === "citizen";
  document.getElementById("view-citizen").classList.toggle("hidden", !isCitizen);
  document.getElementById("view-admin").classList.toggle("hidden", isCitizen);

  document.getElementById("tab-citizen").className = isCitizen
    ? "px-4 py-2 rounded-lg text-sm font-medium bg-cyan-600 text-white transition"
    : "px-4 py-2 rounded-lg text-sm font-medium text-slate-400 hover:text-white transition";

  document.getElementById("tab-admin").className = !isCitizen
    ? "px-4 py-2 rounded-lg text-sm font-medium bg-cyan-600 text-white transition"
    : "px-4 py-2 rounded-lg text-sm font-medium text-slate-400 hover:text-white transition";

  if (!isCitizen) {
    setTimeout(() => {
      initMap();
      renderMapMarkers(latestClusters);
    }, 80);
  }
}

function useGPS() {
  if (!navigator.geolocation) return alert("Geolocation not supported.");
  navigator.geolocation.getCurrentPosition((pos) => {
    document.getElementById("lat").value = pos.coords.latitude.toFixed(6);
    document.getElementById("lng").value = pos.coords.longitude.toFixed(6);
  });
}

function presetDuplicate() {
  document.getElementById("lat").value = "13.0998";
  document.getElementById("lng").value = "77.5842";
  document.getElementById("description").value = "Huge deep pothole right near Yelahanka bus stop causing traffic";
}

function statusBadge(status) {
  const styles = {
    "Reported": "bg-amber-500/15 text-amber-300 border-amber-500/30",
    "Pending": "bg-purple-500/15 text-purple-300 border-purple-500/30",
    "In-Progress": "bg-blue-500/15 text-blue-300 border-blue-500/30",
    "Resolved": "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  };
  return `<span class="px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status] || styles["Reported"]}">${status}</span>`;
}

async function loadDashboard() {
  const [metricsRes, clustersRes] = await Promise.all([
    fetch(`${API_BASE}/metrics`),
    fetch(`${API_BASE}/clusters`),
  ]);
  const metrics = await metricsRes.json();
  const clusters = await clustersRes.json();
  latestClusters = clusters;

  document.getElementById("kpi-raw").innerText = metrics.raw_complaints;
  document.getElementById("kpi-clusters").innerText = metrics.consolidated_clusters;
  document.getElementById("kpi-reduction").innerText = `${metrics.noise_reduction_pct}% duplicate noise reduced`;
  document.getElementById("kpi-recurring").innerText = metrics.recurring_hotspots;
  document.getElementById("kpi-resolved").innerText = metrics.resolved_clusters;

  const feed = document.getElementById("citizen-feed");
  feed.innerHTML = clusters.map(c => `
    <div class="glass p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div class="space-y-1">
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-xs font-semibold text-cyan-400">${c.category}</span>
          ${c.is_recurring ? `<span class="text-xs px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30 font-medium">🔥 Recurring Hotspot (${c.report_count} reports)</span>` : ""}
          ${statusBadge(c.status)}
        </div>
        <h3 class="font-semibold text-white text-sm">${c.title}</h3>
        <p class="text-xs text-slate-400">Latest: "${c.reports[0]?.description || ''}" — <span class="text-slate-500">${c.ward}</span></p>
      </div>
      <div class="text-right shrink-0">
        <div class="text-xl font-bold text-white">${c.report_count}</div>
        <div class="text-[11px] text-slate-400">Linked Reports</div>
      </div>
    </div>
  `).join("");

  const tbody = document.getElementById("admin-table-body");
  tbody.innerHTML = clusters.map(c => `
    <tr class="hover:bg-slate-900/40">
      <td class="py-3 pr-4 font-medium text-white">
        ${c.title}
        ${c.is_recurring ? `<span class="ml-2 text-[11px] text-rose-400 font-semibold">[RECURRING]</span>` : ""}
      </td>
      <td class="py-3 pr-4 text-slate-300 text-xs">${c.category}</td>
      <td class="py-3 pr-4 font-bold text-cyan-400">${c.report_count}</td>
      <td class="py-3 pr-4 text-xs font-semibold ${c.severity === 'Critical' ? 'text-rose-400' : 'text-amber-300'}">${c.severity}</td>
      <td class="py-3">
        <select onchange="updateClusterStatus(${c.id}, this.value)" class="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white">
          ${["Reported", "Pending", "In-Progress", "Resolved"].map(st => `<option value="${st}" ${c.status === st ? "selected" : ""}>${st}</option>`).join("")}
        </select>
      </td>
    </tr>
  `).join("");

  renderMapMarkers(clusters);
  updateChart(metrics.by_category);
}

function initMap() {
  if (mapInstance) {
    mapInstance.invalidateSize();
    return;
  }

  mapInstance = L.map("map", {
    center: [13.095, 77.591],
    zoom: 13,
    attributionControl: false
  });

  L.geoJSON(NORTH_BENGALURU_GEOJSON, {
    style: (feature) => {
      const k = feature.properties.kind;
      if (k === "road_major") return { color: "#f59e0b", weight: 4, opacity: 0.85 };
      if (k === "road_minor") return { color: "#94a3b8", weight: 2.5, opacity: 0.7 };
      return {
        color: feature.properties.stroke || "#334155",
        weight: 1.5,
        fillColor: feature.properties.fill || "#132238",
        fillOpacity: 0.85
      };
    },
    onEachFeature: (feature, layer) => {
      if (feature.properties && feature.properties.name) {
        layer.bindTooltip(feature.properties.name, { permanent: false, direction: "top" });
      }
    }
  }).addTo(mapInstance);

  // Add subtle geographic area labels
  const areas = [
    { label: "YELAHANKA", lat: 13.106, lng: 77.578 },
    { label: "SAHAKARNAGAR", lat: 13.106, lng: 77.596 },
    { label: "NH-44 CORRIDOR", lat: 13.096, lng: 77.598 },
    { label: "JAKKUR LAKE", lat: 13.080, lng: 77.603 }
  ];

  areas.forEach(a => {
    L.marker([a.lat, a.lng], {
      interactive: false,
      icon: L.divIcon({
        className: "",
        html: `<div style="color:rgba(226,232,240,0.65);font-size:10px;font-weight:700;letter-spacing:0.08em;white-space:nowrap;pointer-events:none;">${a.label}</div>`,
        iconSize: [0, 0]
      })
    }).addTo(mapInstance);
  });

  markersLayer = L.layerGroup().addTo(mapInstance);
}

function renderMapMarkers(clusters) {
  if (!mapInstance || !markersLayer) return;
  markersLayer.clearLayers();

  clusters.forEach(c => {
    const color = c.status === "Resolved" ? "#10b981" : (c.is_recurring ? "#f43f5e" : "#38bdf8");
    const marker = L.circleMarker([Number(c.lat), Number(c.lng)], {
      radius: 8 + Math.min(c.report_count * 2, 12),
      fillColor: color,
      color: "#ffffff",
      weight: 2,
      fillOpacity: 0.92
    });

    marker.bindPopup(`
      <div style="color:#0f172a;font-family:Inter,sans-serif;min-width:180px;">
        <div style="font-weight:700;font-size:13px;margin-bottom:4px;">${c.title}</div>
        <div style="font-size:12px;">Category: ${c.category}</div>
        <div style="font-size:12px;">Merged Reports: <b>${c.report_count}</b></div>
        <div style="font-size:12px;">Status: <b>${c.status}</b></div>
      </div>
    `);

    marker.addTo(markersLayer);
  });
}

function updateChart(byCategory) {
  const ctxChart = document.getElementById("categoryChart");
  if (!ctxChart) return;
  if (chartInstance) chartInstance.destroy();

  chartInstance = new Chart(ctxChart, {
    type: "bar",
    data: {
      labels: byCategory.map(b => b.category.split(" ")[0]),
      datasets: [
        { label: "Raw Reports (Baseline)", data: byCategory.map(b => b.raw), backgroundColor: "#475569", borderRadius: 6 },
        { label: "TRACEBACK AI Clusters", data: byCategory.map(b => b.clusters), backgroundColor: "#06b6d4", borderRadius: 6 }
      ]
    },
    options: {
      responsive: true,
      plugins: { legend: { labels: { color: "#cbd5e1", font: { size: 11 } } } },
      scales: {
        x: { ticks: { color: "#94a3b8" }, grid: { display: false } },
        y: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(51,65,85,0.4)" } }
      }
    }
  });
}

async function updateClusterStatus(id, status) {
  await fetch(`${API_BASE}/clusters/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status })
  });
  loadDashboard();
}

document.getElementById("report-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = document.getElementById("submit-btn");
  btn.disabled = true;
  btn.innerText = "Agnes AI Analyzing & Checking Duplicates...";

  const payload = {
    citizen_name: document.getElementById("citizen_name").value,
    description: document.getElementById("description").value,
    lat: document.getElementById("lat").value,
    lng: document.getElementById("lng").value,
  };

  const res = await fetch(`${API_BASE}/report`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await res.json();

  const feedback = document.getElementById("ai-feedback");
  feedback.classList.remove("hidden");

  if (data.merged_into_existing) {
    feedback.className = "mt-5 p-4 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-200 text-sm";
    feedback.innerHTML = `
      <div class="font-semibold text-amber-300 mb-1">⚡ Duplicate Detected & Merged!</div>
      Agnes AI matched your report to existing Cluster <b>#${data.cluster.id} (${data.cluster.title})</b> within 50m. Priority boosted to <b>${data.cluster.report_count} linked reports</b> instead of creating duplicate municipal clutter.
    `;
  } else {
    feedback.className = "mt-5 p-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-200 text-sm";
    feedback.innerHTML = `
      <div class="font-semibold text-emerald-300 mb-1">✅ New Issue Cluster Created</div>
      Classified as <b>${data.ai_analysis.category}</b> (${data.ai_analysis.severity} Severity). Tracking live on the civic dashboard.
    `;
  }

  document.getElementById("description").value = "";
  btn.disabled = false;
  btn.innerText = "Submit Report via Agnes AI";
  loadDashboard();
});

loadDashboard();