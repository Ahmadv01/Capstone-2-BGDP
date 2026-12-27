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
