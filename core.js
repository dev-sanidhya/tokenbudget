function estimateTokens(text) { return Math.ceil(String(text || '').length / 4); }
function price(inTok, outTok, p) { return inTok / 1e6 * p.in + outTok / 1e6 * p.out; }
function plan(prompt, s) {
  var inTok = estimateTokens(prompt), out = s.expectedOutputTokens || 0, calls = s.callsPerDay || 0;
  var rows = Object.keys(s.models).map(function (n) { var c = price(inTok, out, s.models[n]); return { model: n, perCall: c, perDay: c * calls, perMonth: c * calls * 30 }; }).sort(function (a, b) { return a.perCall - b.perCall; });
  var hi = rows[rows.length - 1], lo = rows[0];
  return { inTok: inTok, out: out, calls: calls, rows: rows, saving: hi.perMonth - lo.perMonth, savingPct: hi.perMonth ? (hi.perMonth - lo.perMonth) / hi.perMonth : 0 };
}
function money(x) { return x < 0.01 ? x.toFixed(5) : x.toFixed(2); }
function run(inputs) {
  var s; try { s = JSON.parse(inputs[1]); } catch (e) { return { error: 'Settings must be valid JSON: ' + e.message }; }
  if (!String(inputs[0] || '').trim()) return { error: 'Paste the prompt your app sends.' };
  if (!s || !s.models || !Object.keys(s.models).length) return { error: 'Settings need a "models" object with in and out prices per 1M tokens.' };
  var p = plan(inputs[0], s), items = [];
  if (p.inTok > 4000) items.push({ sev: 'medium', title: 'Long prompt', text: p.inTok + ' input tokens per call. Trim instructions or cache the static part.' });
  items.push({ sev: 'ok', title: 'Cheapest: ' + p.rows[0].model, text: 'Saves ' + money(p.saving) + ' per month (' + Math.round(p.savingPct * 100) + '%) against ' + p.rows[p.rows.length - 1].model + '. Check quality before you switch.' });
  return {
    stats: [['input tokens per call', p.inTok], ['output tokens per call', p.out], ['calls per day', p.calls], ['cheapest per month', money(p.rows[0].perMonth)]],
    table: { head: ['Model', 'Per call', 'Per day', 'Per month'], rows: p.rows.map(function (r) { return [r.model, money(r.perCall), money(r.perDay), money(r.perMonth)]; }) },
    items: items
  };
}
var SAMPLE_INPUTS = ['You are a friendly assistant that summarises customer messages in two short sentences and keeps the tone warm. Always keep names, order numbers and dates exactly as written. If the message is angry, stay calm and acknowledge the feeling first. '.repeat(10), JSON.stringify({ expectedOutputTokens: 300, callsPerDay: 10000, models: { small: { in: 0.25, out: 1.25 }, large: { in: 3, out: 15 } } }, null, 1)];
