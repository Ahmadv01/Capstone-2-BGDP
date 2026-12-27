// Generates bank-load.jmx. 10 groups of 5 users give a 30 s stepped ramp-down
// (all started by 60 s, full load until 360 s, last group stops at 390 s).
const fs = require('fs'), path = require('path');
const scale = Number(process.argv[2] || 1); // e.g. 0.1 for a short smoke run
const sec = v => Math.max(1, Math.round(v * scale));
const s = (n, v) => `<stringProp name="${n}">${v}</stringProp>`;
const b = (n, v) => `<boolProp name="${n}">${v}</boolProp>`;
const el = (tag, gui, name, body = '', kids = '') =>
  `<${tag} guiclass="${gui}" testclass="${tag}" testname="${name}" enabled="true">${body}</${tag}><hashTree>${kids}</hashTree>`;
const sampler = (name, method, url, body, kids = '') => el('HTTPSamplerProxy', 'HttpTestSampleGui', name,
  (body ? b('HTTPSampler.postBodyRaw', true) : '') +
  `<elementProp name="HTTPsampler.Arguments" elementType="Arguments"><collectionProp name="Arguments.arguments">` +
  (body ? `<elementProp name="" elementType="HTTPArgument">${b('HTTPArgument.always_encode', false)}${s('Argument.value', body.replace(/"/g, '&quot;'))}${s('Argument.metadata', '=')}</elementProp>` : '') +
  `</collectionProp></elementProp>` + s('HTTPSampler.domain', '${__P(host,localhost)}') + s('HTTPSampler.port', '${__P(port,3000)}') +
  s('HTTPSampler.path', url) + s('HTTPSampler.method', method) + b('HTTPSampler.use_keepalive', true), kids);
const headers = list => el('HeaderManager', 'HeaderPanel', 'Headers', `<collectionProp name="HeaderManager.headers">` +
  list.map(([n, v]) => `<elementProp name="" elementType="Header">${s('Header.name', n)}${s('Header.value', v)}</elementProp>`).join('') + `</collectionProp>`);
const extract = el('RegexExtractor', 'RegexExtractorGui', 'Read token',
  s('RegexExtractor.useHeaders', 'false') + s('RegexExtractor.refname', 'token') + s('RegexExtractor.regex', '"token":"([^"]+)"') +
  s('RegexExtractor.template', '$1$') + s('RegexExtractor.default', 'NO_TOKEN') + s('RegexExtractor.match_number', '1'));
const think = el('ConstantTimer', 'ConstantTimerGui', 'Think time 1 s', s('ConstantTimer.delay', '1000'));
const auth = headers([['Authorization', 'Bearer ${token}']]);

const groups = Array.from({ length: 10 }, (_, g) => {
  const account = 'C' + String(g + 1).padStart(3, '0');
  const delay = sec(g * 6), end = sec(363 + g * 3);
  const login = el('OnceOnlyController', 'OnceOnlyControllerGui', 'Log in once', '',
    sampler('POST login', 'POST', '/api/login', `{"username":"${account}","password":"\${__P(password)}"}`, extract));
  const flow = login +
    sampler('GET balance', 'GET', `/api/accounts/${account}/balance`, '', auth + think) +
    sampler('POST transfer', 'POST', '/api/transfers', '{"toAccountId":"C060","amount":0.01}', auth + think);
  return el('ThreadGroup', 'ThreadGroupGui', `Users group ${g + 1}`,
    s('ThreadGroup.on_sample_error', 'continue') +
    `<elementProp name="ThreadGroup.main_controller" elementType="LoopController" guiclass="LoopControlPanel" testclass="LoopController">${b('LoopController.continue_forever', false)}<intProp name="LoopController.loops">-1</intProp></elementProp>` +
    s('ThreadGroup.num_threads', '5') + s('ThreadGroup.ramp_time', String(sec(6))) + b('ThreadGroup.scheduler', true) +
    s('ThreadGroup.duration', String(end - delay)) + s('ThreadGroup.delay', String(delay)), flow);
}).join('');
const plan = el('TestPlan', 'TestPlanGui', 'Dummy Bank load test',
  `<elementProp name="TestPlan.user_defined_variables" elementType="Arguments" guiclass="ArgumentsPanel" testclass="Arguments"><collectionProp name="Arguments.arguments"/></elementProp>`,
  headers([['Content-Type', 'application/json']]) + groups);
fs.writeFileSync(path.join(__dirname, scale === 1 ? 'bank-load.jmx' : 'smoke.jmx'),
  `<?xml version="1.0" encoding="UTF-8"?><jmeterTestPlan version="1.2" properties="2.8"><hashTree>${plan}</hashTree></jmeterTestPlan>\n`);
