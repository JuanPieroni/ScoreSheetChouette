/**
 * Calculo de estadisticas. Funciones puras sobre el array de sesiones
 * para poder testearlas y memoizarlas sin tocar la UI ni la base de datos.
 *
 * Forma de una sesion:
 *   { id, date: 'AAAA-MM-DD', points: number, stakes: string|null,
 *     durationMin: number|null, notes: string|null, createdAt: string }
 */

import { weekdayIndex, WEEKDAYS_ES } from './format';

/** Orden cronologico estable (fecha, y a igual fecha por id de carga). */
export function sortSessions(sessions) {
  return [...sessions].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    return (a.id || 0) - (b.id || 0);
  });
}

/** Serie de puntos acumulados en orden cronologico. */
export function buildCumulative(sessions) {
  let running = 0;
  return sortSessions(sessions).map((session) => {
    running += session.points;
    return { date: session.date, value: running, points: session.points, id: session.id };
  });
}

function mean(values) {
  if (!values.length) return 0;
  return values.reduce((acc, v) => acc + v, 0) / values.length;
}

function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

/** Desvio estandar muestral (n-1). Null con menos de 2 datos. */
function stdDev(values) {
  if (values.length < 2) return null;
  const avg = mean(values);
  const variance = values.reduce((acc, v) => acc + (v - avg) ** 2, 0) / (values.length - 1);
  return Math.sqrt(variance);
}

/**
 * Maxima caida desde un pico de la curva acumulada.
 * Es la metrica clave para dimensionar el bankroll.
 */
function maxDrawdown(cumulative) {
  let peak = 0;
  let worst = 0;
  for (const point of cumulative) {
    if (point.value > peak) peak = point.value;
    const drop = point.value - peak;
    if (drop < worst) worst = drop;
  }
  return worst;
}

function maxDrawup(cumulative) {
  if (!cumulative.length) return 0;
  let floor = cumulative[0].value;
  let best = 0;
  for (const point of cumulative) {
    if (point.value < floor) {
      floor = point.value;
    } else {
      const rise = point.value - floor;
      if (rise > best) best = rise;
    }
  }
  return best;
}

/** Racha actual: positiva si son victorias, negativa si son derrotas. */
function currentStreak(sorted) {
  let streak = 0;
  for (let i = sorted.length - 1; i >= 0; i -= 1) {
    const points = sorted[i].points;
    if (points === 0) break;
    const sign = points > 0 ? 1 : -1;
    if (streak === 0) streak = sign;
    else if (Math.sign(streak) === sign) streak += sign;
    else break;
  }
  return streak;
}

function longestStreaks(sorted) {
  let bestWin = 0;
  let bestLoss = 0;
  let run = 0;
  for (const session of sorted) {
    if (session.points === 0) {
      run = 0;
      continue;
    }
    const sign = session.points > 0 ? 1 : -1;
    run = Math.sign(run) === sign ? run + sign : sign;
    if (run > bestWin) bestWin = run;
    if (run < bestLoss) bestLoss = run;
  }
  return { longestWin: bestWin, longestLoss: Math.abs(bestLoss) };
}

/**
 * Puntos por hora. Se calcula solo con las sesiones que tienen duracion
 * cargada, para no ensuciar la tasa con sesiones sin dato.
 */
function pointsPerHour(sessions) {
  const timed = sessions.filter((s) => s.durationMin && s.durationMin > 0);
  const minutes = timed.reduce((acc, s) => acc + s.durationMin, 0);
  if (minutes <= 0) return { value: null, minutes: 0, coverage: 0 };
  const points = timed.reduce((acc, s) => acc + s.points, 0);
  return {
    value: points / (minutes / 60),
    minutes,
    coverage: sessions.length ? timed.length / sessions.length : 0,
  };
}

/** Agrupa y resume por una clave arbitraria. */
export function breakdownBy(sessions, keyFn, fallbackLabel = 'Sin dato') {
  const groups = new Map();
  for (const session of sessions) {
    const key = keyFn(session) || fallbackLabel;
    if (!groups.has(key)) groups.set(key, { key, count: 0, total: 0, minutes: 0 });
    const group = groups.get(key);
    group.count += 1;
    group.total += session.points;
    group.minutes += session.durationMin || 0;
  }
  return [...groups.values()]
    .map((group) => ({
      ...group,
      avg: group.total / group.count,
      perHour: group.minutes > 0 ? group.total / (group.minutes / 60) : null,
    }))
    .sort((a, b) => b.total - a.total);
}

/** Agrupa por mes ('AAAA-MM') para la lista de sesiones, mes mas reciente primero. */
export function groupByMonth(sessions) {
  const groups = new Map();
  for (const session of sortSessions(sessions)) {
    const monthKey = session.date.slice(0, 7);
    if (!groups.has(monthKey)) groups.set(monthKey, { monthKey, total: 0, data: [] });
    const group = groups.get(monthKey);
    group.total += session.points;
    group.data.unshift(session); // dentro del mes, lo mas nuevo arriba
  }
  return [...groups.values()].sort((a, b) => (a.monthKey < b.monthKey ? 1 : -1));
}

/** Devuelve las ultimas N sesiones. n=null -> todas. */
export function filterByCount(sessions, n) {
  if (!n) return sessions;
  const sorted = sortSessions(sessions);
  return sorted.slice(-n);
}

/** Metricas completas del set de sesiones recibido. */
export function computeStats(sessions) {
  const sorted = sortSessions(sessions);
  const points = sorted.map((s) => s.points);
  const cumulative = buildCumulative(sorted);
  const count = sorted.length;

  if (count === 0) {
    return {
      count: 0,
      total: 0,
      avg: null,
      median: null,
      stdDev: null,
      best: null,
      worst: null,
      winRate: null,
      wins: 0,
      losses: 0,
      pushes: 0,
      avgWin: null,
      avgLoss: null,
      maxDrawdown: 0,
      currentStreak: 0,
      longestWin: 0,
      longestLoss: 0,
      pointsPerHour: null,
      minutesPlayed: 0,
      durationCoverage: 0,
      confidence: null,
      cumulative: [],
    };
  }

  const wins = points.filter((p) => p > 0);
  const losses = points.filter((p) => p < 0);
  const pushes = points.filter((p) => p === 0);
  const sd = stdDev(points);
  const avg = mean(points);
  const rate = pointsPerHour(sorted);
  const streaks = longestStreaks(sorted);

  // Intervalo de confianza al 95% del promedio por sesion.
  const confidence =
    sd !== null && count > 1
      ? { low: avg - 1.96 * (sd / Math.sqrt(count)), high: avg + 1.96 * (sd / Math.sqrt(count)) }
      : null;

  return {
    count,
    total: points.reduce((acc, p) => acc + p, 0),
    avg,
    median: median(points),
    stdDev: sd,
    best: Math.max(...points),
    worst: Math.min(...points),
    winRate: (wins.length / count) * 100,
    wins: wins.length,
    losses: losses.length,
    pushes: pushes.length,
    avgWin: wins.length ? mean(wins) : null,
    avgLoss: losses.length ? mean(losses) : null,
    maxDrawdown: maxDrawdown(cumulative),
    currentStreak: currentStreak(sorted),
    longestWin: streaks.longestWin,
    longestLoss: streaks.longestLoss,
    pointsPerHour: rate.value,
    minutesPlayed: rate.minutes,
    durationCoverage: rate.coverage,
    confidence,
    cumulative,
  };
}

export function stakesBreakdown(sessions) {
  return breakdownBy(sessions, (s) => (s.stakes ? s.stakes.trim() : null), 'Sin stakes');
}

export function weekdayBreakdown(sessions) {
  return breakdownBy(sessions, (s) => WEEKDAYS_ES[weekdayIndex(s.date)]);
}

/**
 * Escala del grafico. gifted-charts necesita saber explicitamente cuantas
 * secciones dibujar debajo del eje X cuando hay valores negativos.
 */
export function computeChartScale(values, targetSections = 4) {
  const maxValue = Math.max(0, ...values);
  const minValue = Math.min(0, ...values);
  const span = Math.max(maxValue - minValue, 1);
  const rawStep = span / targetSections;

  // Redondea el paso a 1/2/5 x 10^n para que los cortes sean "lindos".
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const normalized = rawStep / magnitude;
  const niceMultiplier = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
  const stepValue = niceMultiplier * magnitude;

  const sectionsAbove = Math.max(1, Math.ceil(maxValue / stepValue));
  const sectionsBelow = Math.ceil(Math.abs(minValue) / stepValue);

  return {
    stepValue,
    noOfSections: sectionsAbove,
    noOfSectionsBelowXAxis: sectionsBelow,
    maxValue: sectionsAbove * stepValue,
  };
}
