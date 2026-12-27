const fs = require('fs'), path = require('path');
const script = (listen, code) => ({ listen, script: { exec: code.trim().split('\n') } });
const pre = `
const d = pm.iterationData.toObject();
pm.variables.set('url', d.url);
pm.variables.set('method', d.method);
pm.variables.set('body', pm.variables.replaceIn(d.body));
pm.request.method = d.method;
if (d.auth) {
  pm.sendRequest({ url: pm.variables.get('baseUrl') + '/api/login', method: 'POST',
    body: { mode: 'raw', raw: JSON.stringify({ username: 'C040', password: pm.variables.get('password') }) } },
    (e, r) => pm.request.headers.upsert({ key: 'Authorization', value: 'Bearer ' + r.json().token }));
}`;
const test = `
const d = pm.iterationData.toObject();
pm.test(d.name + ': status ' + d.status, () => pm.response.to.have.status(d.status));
pm.test(d.name + ': schema', () => pm.response.to.have.jsonSchema(d.schema));`;
fs.writeFileSync(path.join(__dirname, 'collection.json'), JSON.stringify({
  info: { name: 'Dummy Bank API', schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json' },
  item: [{ name: 'API case', request: { method: 'GET', url: '{{baseUrl}}{{url}}', body: { mode: 'raw', raw: '{{body}}' } },
    event: [script('prerequest', pre), script('test', test)] }]
}, null, 2));
