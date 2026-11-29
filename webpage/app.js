(function () {
  const D = window.R2D2_DATA;
  const C = {
    blue: '#1428A0', blue300: '#6F84DC',
    pink: '#FF5C8A', pink600: '#C92458',
    teal: '#4BAE91', teal300: '#9BDAD1',
    ink: '#0B352D', soft: '#38544F', muted: '#617E7A', line: '#C7D8D2', mint: '#E2EEEA'
  };
  const fmt = (n) => n.toLocaleString('en-US');
  const pct = (n, d = 1) => n.toFixed(d) + '%';
  const base = D.dataset.basePrevalence;

  /* ---------- Carousel ---------- */
  const track = document.getElementById('track');
  const slides = track.children;
  const dotsBox = document.getElementById('dots');
  const prev = document.getElementById('prev');
  const next = document.getElementById('next');
  let current = 0;
  dotsBox.innerHTML = Array.from(slides, (_, i) => `<button class="dot" aria-label="Ir al factor ${i + 1}"></button>`).join('');
  const dots = dotsBox.children;
  const go = (i) => {
    current = Math.max(0, Math.min(slides.length - 1, i));
    track.style.transform = `translateX(-${current * 100}%)`;
    Array.from(dots).forEach((d, k) => d.classList.toggle('active', k === current));
    prev.disabled = current === 0;
    next.disabled = current === slides.length - 1;
  };
  prev.addEventListener('click', () => go(current - 1));
  next.addEventListener('click', () => go(current + 1));
  Array.from(dots).forEach((d, k) => d.addEventListener('click', () => go(k)));
  let touchX = null;
  track.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) go(current + (dx < 0 ? 1 : -1));
    touchX = null;
  });
  go(0);

  /* ---------- Selectable profiles ---------- */
  const profiles = D.topProfiles.map((p, i) => ({ ...p, id: i, on: true }));
  const list = document.getElementById('profile-list');
  let sortKey = 'prevalence';

  const renderProfiles = () => {
    const sorted = [...profiles].sort((a, b) =>
      sortKey === 'age' ? a.ageOrder - b.ageOrder : b[sortKey] - a[sortKey]);
    list.innerHTML =
      '<div class="plist-head"><span></span><span>Edad</span><span>Prevalencia (escala 0–50%)</span><span></span><span>% casos</span></div>' +
      sorted.map((p) => `
        <label class="prow${p.on ? '' : ' off'}">
          <input type="checkbox" data-id="${p.id}" ${p.on ? 'checked' : ''}>
          <span class="age">${p.age}</span>
          <span class="bar-track"><span class="bar-fill" data-w="${(p.prevalence / 50) * 100}"></span></span>
          <span class="val">${pct(p.prevalence)}</span>
          <span class="sub-val">${pct(p.pctCases)}</span>
        </label>`).join('');
    requestAnimationFrame(() => {
      list.querySelectorAll('.bar-fill').forEach((b) => { b.style.width = b.dataset.w + '%'; });
    });
    list.querySelectorAll('input').forEach((box) => box.addEventListener('change', () => {
      profiles[Number(box.dataset.id)].on = box.checked;
      box.closest('.prow').classList.toggle('off', !box.checked);
      updateCoverage();
    }));
  };

  const updateCoverage = () => {
    const sel = profiles.filter((p) => p.on);
    const pop = sel.reduce((s, p) => s + p.population, 0) / D.dataset.rows * 100;
    const cases = sel.reduce((s, p) => s + p.cases, 0) / D.dataset.cases * 100;
    document.getElementById('cov-n').textContent = sel.length;
    document.getElementById('cov-pop').textContent = pct(pop);
    document.getElementById('cov-cases').textContent = pct(cases);
    document.getElementById('cov-eff').textContent = pop > 0 ? (cases / pop).toFixed(1) + '×' : '—';
  };

  document.querySelectorAll('.sort').forEach((btn) => btn.addEventListener('click', () => {
    document.querySelectorAll('.sort').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    sortKey = btn.dataset.sort;
    renderProfiles();
  }));
  renderProfiles();
  updateCoverage();

  /* ---------- Charts ---------- */
  if (!window.Chart) return;
  Chart.defaults.font.family = "'Armata', Arial, sans-serif";
  Chart.defaults.font.size = 13;
  Chart.defaults.color = C.muted;
  Chart.defaults.plugins.legend.display = false;
  Chart.defaults.plugins.tooltip.backgroundColor = C.ink;
  Chart.defaults.plugins.tooltip.padding = 10;
  Chart.defaults.plugins.tooltip.cornerRadius = 10;
  const grid = { color: C.mint, drawTicks: false };
  const noGrid = { display: false };
  const pctTicks = { callback: (v) => v + '%' };

  // Value labels above bars and an optional dashed baseline
  Chart.register({
    id: 'helpers',
    afterDatasetsDraw(chart, _args, opts) {
      const { ctx, chartArea, scales } = chart;
      if (opts.refLine != null) {
        const y = scales.y.getPixelForValue(opts.refLine);
        ctx.save();
        ctx.setLineDash([6, 5]);
        ctx.strokeStyle = C.pink600;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(chartArea.left, y); ctx.lineTo(chartArea.right, y); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = C.pink600;
        ctx.font = "12px 'Armata', Arial";
        ctx.textAlign = 'left';
        ctx.fillText(opts.refLabel || '', chartArea.left + 6, y - 6);
        ctx.restore();
      }
      if (opts.valueLabels) {
        const meta = chart.getDatasetMeta(0);
        ctx.save();
        ctx.fillStyle = C.ink;
        ctx.font = "13px 'Armata', Arial";
        ctx.textAlign = 'center';
        meta.data.forEach((bar, i) => ctx.fillText(pct(chart.data.datasets[0].data[i]), bar.x, bar.y - 8));
        ctx.restore();
      }
    }
  });

  const ramp = (n, from, to) => {
    const a = from.match(/\w\w/g).map((h) => parseInt(h, 16));
    const b = to.match(/\w\w/g).map((h) => parseInt(h, 16));
    return Array.from({ length: n }, (_, i) => {
      const t = n === 1 ? 0 : i / (n - 1);
      return '#' + a.map((v, k) => Math.round(v + (b[k] - v) * t).toString(16).padStart(2, '0')).join('');
    });
  };

  const barChart = (id, labels, data, colors, max, extra = {}) => new Chart(document.getElementById(id), {
    type: 'bar',
    data: { labels, datasets: [{ data, backgroundColor: colors, borderRadius: 8, maxBarThickness: 90 }] },
    options: {
      maintainAspectRatio: false,
      layout: { padding: { top: 24 } },
      scales: {
        y: { beginAtZero: true, max, grid, border: { display: false }, ticks: pctTicks },
        x: { grid: noGrid, border: { display: false }, ...(extra.x || {}) }
      },
      plugins: { helpers: { valueLabels: true, refLine: extra.refLine, refLabel: extra.refLabel } }
    }
  });

  // Accumulation
  const acc = D.accumulation.groups;
  barChart('chart-accumulation',
    acc.map((g) => g.n + (g.n === 1 ? ' factor' : ' factores')),
    acc.map((g) => g.prevalence),
    acc.map((g) => (g.prevalence > base ? C.pink : C.teal300)),
    60, { refLine: base, refLabel: 'Base 13.9%' });

  // Carousel charts
  barChart('chart-bp', ['Sin hipertensión', 'Con hipertensión'], [D.byHighBp.without, D.byHighBp.with], [C.teal300, C.pink], 30, { refLine: base, refLabel: 'Base 13.9%' });
  barChart('chart-bmi', D.byBmi.map((b) => b.label), D.byBmi.map((b) => b.prevalence), ramp(5, '9BDAD1', 'FF5C8A'), 35);
  barChart('chart-income', D.byIncome.labels, D.byIncome.prevalence, ramp(8, 'FF5C8A', '9BDAD1'), 30,
    { x: { ticks: { maxRotation: 0, autoSkip: false, font: { size: 11 } }, title: { display: true, text: 'Miles de USD al año', color: C.soft } } });

  new Chart(document.getElementById('chart-age'), {
    type: 'line',
    data: {
      labels: D.byAge.labels,
      datasets: [{
        data: D.byAge.prevalence, borderColor: C.blue, borderWidth: 3, tension: 0.35,
        pointBackgroundColor: D.byAge.prevalence.map((v) => (v > base ? C.pink : C.blue)),
        pointBorderColor: '#fff', pointBorderWidth: 2, pointRadius: 6,
        fill: true, backgroundColor: 'rgba(20, 40, 160, 0.07)'
      }]
    },
    options: {
      maintainAspectRatio: false,
      scales: {
        y: { beginAtZero: true, max: 25, grid, border: { display: false }, ticks: pctTicks },
        x: { grid: noGrid, border: { display: false }, ticks: { maxRotation: 0, autoSkipPadding: 8 } }
      },
      plugins: {
        helpers: { refLine: base, refLabel: 'Base 13.9%' },
        tooltip: { callbacks: { label: (c) => pct(c.parsed.y) } }
      }
    }
  });

  /* ---------- Coverage curve + simulator ---------- */
  const curveAt = (x) => D.gainCurve[Math.max(0, Math.min(100, Math.round(x)))][1];
  const pts = D.gainCurve.map(([x, y]) => ({ x, y }));
  const gain = new Chart(document.getElementById('chart-gain'), {
    type: 'line',
    data: {
      datasets: [
        { label: 'Priorizando perfiles', data: pts, borderColor: C.blue, borderWidth: 3, pointRadius: 0, fill: { target: 1 }, backgroundColor: 'rgba(255, 92, 138, 0.14)', tension: 0.2 },
        { label: 'Tamizaje al azar', data: pts.map((p) => ({ x: p.x, y: p.x })), borderColor: C.muted, borderDash: [6, 5], borderWidth: 1.5, pointRadius: 0 },
        { label: 'Seleccionado', data: [], borderColor: C.pink, backgroundColor: C.pink, pointRadius: 8, pointBorderColor: '#fff', pointBorderWidth: 3, showLine: false }
      ]
    },
    options: {
      maintainAspectRatio: false,
      interaction: { mode: 'nearest', axis: 'x', intersect: false },
      scales: {
        x: { type: 'linear', min: 0, max: 100, grid, border: { display: false }, title: { display: true, text: 'Población tamizada', color: C.soft }, ticks: { stepSize: 10, callback: (v) => v + '%' } },
        y: { min: 0, max: 100, grid, border: { display: false }, title: { display: true, text: 'Casos detectados', color: C.soft }, ticks: { stepSize: 20, callback: (v) => v + '%' } }
      },
      plugins: {
        legend: { display: true, position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, color: C.soft, filter: (i) => i.datasetIndex < 2 } },
        tooltip: {
          filter: (i) => i.datasetIndex === 0,
          callbacks: { title: (i) => (i.length ? `${i[0].parsed.x}% de la población` : ''), label: (c) => `${pct(c.parsed.y)} de los casos` }
        }
      }
    }
  });

  const slider = document.getElementById('budget');
  const update = () => {
    const b = Number(slider.value);
    const c = curveAt(b);
    document.getElementById('budget-out').textContent = b + '%';
    document.getElementById('cases-out').textContent = pct(c);
    document.getElementById('eff-out').textContent = (c / b).toFixed(1) + '×';
    gain.data.datasets[2].data = [{ x: b, y: c }];
    gain.update('none');
  };
  slider.addEventListener('input', update);
  update();

  /* ---------- Odds ratios ---------- */
  const ors = D.oddsRatios;
  new Chart(document.getElementById('chart-or'), {
    type: 'bar',
    data: {
      labels: ors.map((o) => o.label),
      datasets: [
        { type: 'bar', data: ors.map((o) => [o.ci[0], o.ci[1]]), backgroundColor: ors.map((o) => (o.ns ? C.line : o.or > 1 ? C.pink : C.teal)), barThickness: 6, borderRadius: 3 },
        { type: 'scatter', data: ors.map((o, i) => ({ x: o.or, y: i })), backgroundColor: ors.map((o) => (o.ns ? C.muted : o.or > 1 ? C.pink600 : C.teal)), pointRadius: 7, pointBorderColor: '#fff', pointBorderWidth: 2 }
      ]
    },
    options: {
      indexAxis: 'y',
      maintainAspectRatio: false,
      scales: {
        x: {
          type: 'logarithmic', min: 0.8, max: 2.5, grid, border: { display: false },
          afterBuildTicks: (axis) => { axis.ticks = [0.8, 1, 1.25, 1.5, 2, 2.5].map((v) => ({ value: v })); },
          ticks: { callback: (v) => v.toString() }
        },
        y: { type: 'category', grid: noGrid, border: { display: false }, ticks: { color: C.ink } }
      },
      plugins: {
        tooltip: {
          filter: (i) => i.datasetIndex === 1,
          callbacks: {
            title: (i) => (i.length ? ors[i[0].dataIndex].label : ''),
            label: (c) => {
              const o = ors[c.dataIndex];
              return `OR ${o.or.toFixed(2)} (IC 95%: ${o.ci[0].toFixed(2)}–${o.ci[1].toFixed(2)})${o.ns ? ' · no significativo' : ''}`;
            }
          }
        }
      }
    },
    plugins: [{
      id: 'oneLine',
      beforeDatasetsDraw(chart) {
        const { ctx, chartArea, scales } = chart;
        const x = scales.x.getPixelForValue(1);
        ctx.save();
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(x, chartArea.top); ctx.lineTo(x, chartArea.bottom); ctx.stroke();
        ctx.restore();
      }
    }]
  });
})();
