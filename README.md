# CP2 Capstone - Dummy Bank
Needs Node.js 20+.

    node test-data/mask.js
    APP_PASSWORD=choose-one node app/server.js     # http://localhost:3000

Log in with an account ID (C001-C060) and the password you set.
All customer data is synthetic.

## Tests
    npm ci
    npx playwright install chromium
    export APP_PASSWORD=choose-one
    npm start &            # API tests need the app running
    npm run test:api       # report: reports/api-junit.xml
    kill %1
    npm run test:ui        # starts the app itself
    npm run report:ui      # needs Java; report: reports/allure

## Gate demonstration
Commit a deliberately failing test, push, and screenshot the failed quality-gate job
and the skipped deploy-sit job. Then revert the commit and capture the passing run.
To block merging, require both jobs in the branch protection rules for main.

## Tool versions
Node.js 22 (CI), Apache JMeter 5.6.3 (load test). Test library versions are pinned in package-lock.json.

## Other deliverables
- Allure report: `npx allure open reports/allure`
- Load test: load-tests/README.md (how to run) and load-tests/summary.md (results and findings)
- Data masking and PDPL mapping: test-data/PDPL.md
- Pipeline evidence: evidence/

## Pipeline runs
- Blocked run: https://github.com/Ahmadv01/Capstone-2-BGDP/actions/runs/52126956128
- Passing run: https://github.com/Ahmadv01/Capstone-2-BGDP/actions/runs/52128105379

## Notes
The SIT deploy step is simulated. The app under test is a local dummy bank with synthetic data.
