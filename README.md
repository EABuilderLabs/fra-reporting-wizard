# FRA Accident/Incident Reporting Wizard

A guided decision-tree web app for determining, under **49 CFR Part 225**:

1. Whether an event requires **immediate telephonic notification** to the National Response Center — (800) 424-0201 (§ 225.9 / Appendix M), and
2. Whether the event is **reportable or accountable**, and **which FRA forms** to file (F 6180.54, .55, .55a, .57, .78, .81, .97, .98, .107, .150), with deadlines and guide citations.

Also includes a [quick-reference page](reference.html) — forms at a glance, telephonic triggers, the complete first-aid list, and deadline rules.

## Source

Built from the **FRA Guide for Preparing Accident/Incident Reports** (May 2011, DOT/FRA/RRS-22) — the current edition per [FRA's eLibrary](https://railroads.dot.gov/elibrary/fra-guide-preparing-accidentincident-reports-0) — supplemented by [49 CFR Part 225](https://www.ecfr.gov/current/title-49/subtitle-B/chapter-II/part-225). The guide PDF and extracted text are in [`source/`](source/).

The **monetary damage threshold** for rail equipment accident reports changes every calendar year. It is editable in the app header (persisted in your browser); verify the current value on [FRA's accident reporting page](https://railroads.dot.gov/railroad-safety/accident-data-reporting-and-investigations-0).

## Use

Static site — no build, no server, no dependencies. Open `index.html` in any browser, or serve via GitHub Pages.

## Disclaimer

Decision aid only. Not legal advice and not a substitute for the regulation or the FRA Guide. Reporting decisions remain the responsibility of the railroad's reporting officer.
