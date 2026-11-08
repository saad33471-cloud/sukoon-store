# Study analysis

Turns the `results.csv` files downloaded from `/study` into the report's tables, hypothesis tests and figures
(section 6 of the experimental setup).

## One-time setup

```
python -m pip install --user -r analysis/requirements.txt
```

## After the sessions

1. On the study tablet, open `/study` and download `results.csv`.
2. From the `sukoon-store` folder, run:

```
python analysis/analyse.py path/to/results.csv
```

Several files can be given at once (for example one per tablet); duplicate rows are dropped.
Participants who did not finish all 4 tasks in both stores are left out and listed in the report.

Everything is written to `analysis/output/`:

| File | What it is |
| --- | --- |
| `report.md` | H1-H3 results in words, the checks (order, task sets, outliers) and Tables 1-6 |
| `table1..6 *.csv` | The same tables for Excel |
| `figure1..6 *.png` | Figures 1-5 from the report plan, and Figure 6 (Norman's stages) |

Tables 5-6 and Figure 6 are exploratory and come from the cognitive model
([docs/COGNITIVE_MODEL.md](../docs/COGNITIVE_MODEL.md)): Table 5 tests Norman's stages of action, and Table 6
compares measured times with the Keystroke-Level Model predictions (`KLM_SECONDS` in `analyse.py`).
Exports made before these measures were added still work; those parts of the report just stay empty.

## Trying it before real data exists

```
python analysis/make_sample_data.py
python analysis/analyse.py analysis/sample/results_FAKE.csv
```

This makes 16 FAKE participants with random numbers. They are only for checking that the script works;
never put them in the report.

`analysis/output/` and `analysis/sample/` are not committed to git: they hold participant data or fake data.
