# Load test
Endpoints: GET /api/accounts/{id}/balance and POST /api/transfers.

**Why 50 users:** an assumed morning peak for this demo app, as suggested by the lab brief. It is not based on real bank traffic.

**Criteria, set before the run:** p95 <= 2000 ms, error rate <= 1%, throughput >= 20 req/s.

Needs Apache JMeter 5.x. Start the app with APP_PASSWORD=demo-pass npm start, then in a second terminal:

    jmeter -n -t load-tests/bank-load.jmx -Jpassword=demo-pass -Jjmeter.save.saveservice.output_format=csv -Jjmeter.save.saveservice.print_field_names=true -l load-tests/results/results.jtl -e -o load-tests/results/html
    node load-tests/summarize.js load-tests/results/results.jtl

The results folder must be empty or absent before a run. The run takes 6.5 minutes.
