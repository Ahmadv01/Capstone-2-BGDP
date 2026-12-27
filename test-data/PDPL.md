# Test data handling and PDPL mapping

All records are synthetic. No real customer data was used.

## Before and after (customer C001)
| Field | Before (synthetic) | After | Technique |
|---|---|---|---|
| fullName | Sample Person 001 | Customer- + 8 hex characters | Keyed hash (HMAC-SHA256) |
| nationalId | 1000000001 | ******0001 | Partial masking |
| mobile | 0500000001 | 05******01 | Partial masking |
| iban | SA0000000000000000000001 | SA******************0001 | Partial masking |

Tool: `test-data/mask.js` (`node test-data/mask.js`). Set MASK_SALT for repeatable names; keep it out of Git. Without it, a random salt is used.
The application and tests read only `customers_masked.csv`.

## Mapping to the Personal Data Protection Law
| Article | Requirement | What this project does |
|---|---|---|
| 11 | Personal data limited to the minimum needed for the purpose | Tests use only the masked file. The app loads ID, masked name, masked IBAN and balance. |
| 18 | Destroy data without undue delay once no longer needed; anonymised data may be kept | No real data is collected. If real data were ever used, the unmasked source would have to be destroyed once masking was done, unless a legal basis required keeping it. |
| 19 | Organisational, administrative and technical measures to protect data, including in transfer | Masking script, passwords supplied through environment variables, masked data only in test runs. |

## Limits
Partial masking keeps the last digits, so if this were applied to real data the result could still identify a person and should be treated as personal data, not as anonymised. A production process would need stronger tokenisation, access control, encryption and a retention schedule.
The "before" file is committed only because every value in it is invented.
