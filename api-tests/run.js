// Needs the app running. Config: BASE_URL, APP_PASSWORD
const newman = require('newman'), path = require('path');
const { BASE_URL = 'http://localhost:3000', APP_PASSWORD } = process.env;
if (!APP_PASSWORD) { console.error('Set APP_PASSWORD'); process.exit(1); }
newman.run({
  collection: require('./collection.json'),
  iterationData: path.join(__dirname, 'cases.json'),
  envVar: [{ key: 'baseUrl', value: BASE_URL }, { key: 'password', value: APP_PASSWORD }],
  reporters: ['cli', 'junit'],
  reporter: { junit: { export: 'reports/api-junit.xml' } }
}, (err, s) => { process.exit(err || s.run.failures.length ? 1 : 0); });
