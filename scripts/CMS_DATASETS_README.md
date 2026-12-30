# Loading Full Official CMS ICD-10-CM & NCCI PTP Datasets Locally

By default, PavON ships with curated starter rule tables (`4` verified deleted ICD-10 codes and `10` high-denial NCCI PTP modifier pairs) so it runs immediately with zero setup.

To upgrade the scrubber and `/api/cms-rules` to **full official US coding tables** (~74,000+ ICD-10-CM codes and ~100,000+ active NCCI PTP edit pairs):

## 1. Download the Official Free Files
- **ICD-10-CM Valid Codes (CDC / CMS):**
  Download the annual `icd10cm_codes_YYYY.txt` flat file from `https://www.cms.gov/medicare/coding-billing/icd-10-codes` (or CDC FTP).
- **NCCI PTP Edits (CMS):**
  Download the Practitioner PTP CSV/TSV file from `https://www.cms.gov/medicare/coding-billing/national-correct-coding-initiative-ncci-edits/medicare-ncci-procedure-procedure-ptp-edits`.

## 2. Import Into `.data/cms/` (Gitignored)
```powershell
node scripts/import-cms-datasets.mjs --icd10 "C:\path\to\icd10cm_codes_2026.txt" --version FY2026
node scripts/import-cms-datasets.mjs --ncci  "C:\path\to\ccipra-v313r0-f1.csv"   --version Q4-2026
node scripts/import-cms-datasets.mjs --status
```

## 3. Verify Live API
- Check status: `GET http://localhost:3001/api/cms-rules`
- Check ICD-10 code: `GET http://localhost:3001/api/cms-rules?icd10=M54.50`
- Check NCCI PTP pair: `GET http://localhost:3001/api/cms-rules?cptA=11102&cptB=17000`
- `POST /api/scrub-837p` automatically enriches claims with any loaded full `.data/cms/` tables (`CCMI=0` hard blocks + unknown ICD-10 rejection checks).
