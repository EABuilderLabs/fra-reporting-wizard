/* FRA Accident/Incident Reporting Wizard — decision tree
 * Source: FRA Guide for Preparing Accident/Incident Reports (May 2011, DOT/FRA/RRS-22),
 * supplement to 49 CFR Part 225. Citations reference guide sections/pages.
 * This is a decision aid, not a substitute for the regulation or the Guide.
 */

const DEFAULT_THRESHOLD = 12400; // CY2025 monetary reporting threshold; verify current year at railroads.dot.gov

const RULES = {
  start: "entry",
  nodes: {
    /* ============================ ENTRY ============================ */
    entry: {
      type: "question",
      title: "What do you need to determine?",
      text: "Immediate telephonic notification and monthly written reporting are separate obligations — many events require both.",
      options: [
        { label: "🚨 Do I need to phone in this event right now?", next: "t1",
          hint: "Immediate notification to the National Response Center under § 225.9 / Appendix M" },
        { label: "📋 Is this event reportable, and which forms do I file?", next: "m0",
          hint: "Monthly written reports under §§ 225.11, 225.19, 225.21" }
      ]
    },

    /* ================== TELEPHONIC FLOW (Appendix M) ================== */
    t1: {
      type: "question",
      title: "Was there a death involved?",
      cite: [{ ref: "Appendix M — Telephonic Notification Chart" }, { ref: "§ 225.9" }],
      options: [
        { label: "Yes", next: "t2" },
        { label: "No", next: "t3" }
      ]
    },
    t2: {
      type: "question",
      title: "Was the fatality to any of the following?",
      text: "• A railroad employee (even due to natural causes not related to rail operations)\n• A contractor on railroad property\n• A passenger\n• A highway user, or any person, due to a collision resulting from a highway-rail grade crossing accident/incident (only fatalities occurring within 24 hours of the crossing accident need be phoned in)",
      cite: [{ ref: "Appendix M, p. 1 of chart" }],
      options: [
        { label: "Yes", next: "tCall" },
        { label: "No", next: "t3" }
      ]
    },
    t3: {
      type: "question",
      title: "Did the accident/incident (or an event/exposure arising from the operation of the railroad) result in death or injury of five or more persons?",
      cite: [{ ref: "Appendix M" }, { ref: "§ 225.9" }],
      options: [
        { label: "Yes", next: "tCall" },
        { label: "No", next: "t4" }
      ]
    },
    t4: {
      type: "question",
      title: "Was there a train accident (per FRA criteria)?",
      text: "A rail equipment accident involving on-track equipment that meets FRA's damage criteria (collision, derailment, fire, explosion, act of God, etc.).",
      options: [
        { label: "Yes", next: "t5" },
        { label: "No", next: "tNoCall" }
      ]
    },
    t5: {
      type: "question",
      title: "Did two or more crewmembers or passengers require hospital admission?",
      cite: [{ ref: "Appendix M" }],
      options: [
        { label: "Yes", next: "tCall" },
        { label: "No", next: "t6" }
      ]
    },
    t6: {
      type: "question",
      title: "Was it a passenger train with passengers on board?",
      options: [
        { label: "Yes", next: "t7" },
        { label: "No", next: "t8" }
      ]
    },
    t7: {
      type: "question",
      title: "Was there an evacuation of the train?",
      options: [
        { label: "Yes", next: "tCall" },
        { label: "No", next: "t7b" }
      ]
    },
    t7b: {
      type: "question",
      title: "Was there damage of $25,000 or more (including non-railroad property)?",
      cite: [{ ref: "Appendix M, p. 2 of chart" }],
      options: [
        { label: "Yes", next: "tCall" },
        { label: "No", next: "tNoCall" }
      ]
    },
    t8: {
      type: "question",
      title: "Was there damage of $150,000 or more (including non-railroad property)?",
      cite: [{ ref: "Appendix M, p. 2 of chart" }],
      options: [
        { label: "Yes", next: "tCall" },
        { label: "No", next: "t9" }
      ]
    },
    t9: {
      type: "question",
      title: "Was the accident a collision or derailment?",
      options: [
        { label: "Yes", next: "t10" },
        { label: "No", next: "tNoCall" }
      ]
    },
    t10: {
      type: "question",
      title: "Is scheduled passenger service on the track affected?",
      options: [
        { label: "Yes", next: "tCallFreight" },
        { label: "No", next: "t11" }
      ]
    },
    t11: {
      type: "question",
      title: "Does the accident foul a main line used for scheduled passenger service?",
      options: [
        { label: "Yes", next: "tCallFreight" },
        { label: "No", next: "tNoCall" }
      ]
    },
    tCall: {
      type: "result",
      severity: "urgent",
      title: "Immediate telephonic notification IS required",
      actions: [
        "Call the National Response Center (NRC) toll-free: (800) 424-0201 — immediately.",
        "Have ready: railroad name, location, time, nature of the event, casualties, hazmat involvement, and a callback contact.",
        "This phone call does NOT replace the written monthly report — return to the start and run the forms determination too."
      ],
      cite: [{ ref: "§ 225.9" }, { ref: "Appendix M — Telephonic Notification Chart" }],
      notes: [
        "Separate rules also require phone reports for: locomotive-related serious injury or death (49 CFR 229.17, immediately) and accidents from signal failure (49 CFR 233.5, within 24 hours) — both to (800) 424-0201."
      ],
      nextSteps: [{ label: "Continue → is it reportable, and which forms?", next: "m0" }]
    },
    tCallFreight: {
      type: "result",
      severity: "urgent",
      title: "Telephonic notification required — by the freight railroad",
      actions: [
        "The freight railroad must call the National Response Center (NRC): (800) 424-0201.",
        "This phone call does NOT replace the written monthly report — return to the start and run the forms determination too."
      ],
      cite: [{ ref: "Appendix M, p. 3 of chart" }, { ref: "§ 225.9" }],
      nextSteps: [{ label: "Continue → is it reportable, and which forms?", next: "m0" }]
    },
    tNoCall: {
      type: "result",
      severity: "ok",
      title: "No telephonic notification required",
      actions: [
        "No immediate call to the NRC is required for this event under § 225.9.",
        "The event may still be reportable or accountable in writing — return to the start and run the forms determination."
      ],
      cite: [{ ref: "Appendix M — Telephonic Notification Chart" }],
      notes: [
        "Check the two special phone rules anyway: locomotive-caused serious injury/death (49 CFR 229.17) and signal-failure accidents (49 CFR 233.5)."
      ],
      nextSteps: [{ label: "Continue → is it reportable, and which forms?", next: "m0" }]
    },

    /* ===================== MAIN FORMS FLOW ===================== */
    m0: {
      type: "question",
      title: "What type of event occurred?",
      text: "If the event fits more than one category (e.g., a crossing collision that injured someone), start with the category listed first below — the results will chain you through the others.",
      options: [
        { label: "Highway-rail grade crossing impact", next: "g1",
          hint: "On-track equipment struck / was struck by a highway user (vehicle, pedestrian, cyclist…) at a crossing" },
        { label: "Rail equipment accident/incident", next: "e1",
          hint: "Collision, derailment, fire, explosion, obstruction, other impact involving on-track equipment" },
        { label: "Death, injury, or occupational illness only", next: "c1",
          hint: "A casualty not arising from a crossing impact or equipment accident (or you've already handled those parts)" }
      ]
    },

    /* ------------------ GRADE CROSSING (Ch. 10) ------------------ */
    g1: {
      type: "question",
      title: "Was there any impact, regardless of severity, between railroad on-track equipment and a highway user at a highway-rail grade crossing site?",
      text: "\"Highway user\" includes automobiles, buses, trucks, motorcycles, bicycles, farm vehicles, pedestrians — motorized or not. Crossings inside industries, rail yards, ports, and dock areas count. Impacts due to suicide or attempted suicide count. Report even if the actual impact happened off the crossing (e.g., user tried to avoid the train).",
      cite: [{ ref: "§ 10.1, p. 141" }, { ref: "§ 10.3, p. 142" }],
      options: [
        { label: "Yes", next: "g2" },
        { label: "No — not a crossing impact", next: "m0b" }
      ]
    },
    m0b: {
      type: "question",
      title: "Was it a rail equipment accident, or a casualty only?",
      options: [
        { label: "Rail equipment accident/incident", next: "e1" },
        { label: "Death, injury, or illness only", next: "c1" }
      ]
    },
    g2: {
      type: "question",
      title: "Was anyone killed or injured (railroad or non-railroad)?",
      text: "Note: a highway user transported from the scene by ambulance or other medical conveyance is PRESUMED to have a reportable injury unless evidence rebuts it.",
      cite: [{ ref: "§ 10.2, p. 141" }, { ref: "§ 6.13, p. 98" }],
      options: [
        { label: "Yes — casualties", next: "g3" },
        { label: "No casualties", next: "g4" }
      ]
    },
    g3: {
      type: "question",
      title: "Did total reportable damage to on-track equipment, signals, track, track structures, or roadbed exceed the current monetary threshold?",
      text: "Count damage to ALL railroads involved (joint operations combine damages). Current threshold is shown in the header above — it changes every calendar year.",
      threshold: true,
      cite: [{ ref: "§ 10.2, p. 141" }, { ref: "§ 7.1.1, p. 113" }, { ref: "§ 225.19(c), (e)" }],
      options: [
        { label: "Yes — over threshold", next: "gResultFull" },
        { label: "No — under threshold", next: "gResultCasualty" }
      ]
    },
    g4: {
      type: "question",
      title: "Did total reportable damage exceed the current monetary threshold?",
      threshold: true,
      cite: [{ ref: "§ 10.2, p. 141" }, { ref: "§ 225.19(c), (e)" }],
      options: [
        { label: "Yes — over threshold", next: "gResultDamage" },
        { label: "No — under threshold", next: "gResult57Only" }
      ]
    },
    gResultFull: {
      type: "result",
      severity: "report",
      title: "Reportable: crossing report + casualty report(s) + rail equipment report",
      forms: [
        { form: "FRA F 6180.57", why: "Highway-Rail Grade Crossing Accident/Incident Report — required for every crossing impact" },
        { form: "FRA F 6180.55a", why: "One per reportable casualty (ambulance transport presumes reportable injury); show injuries in Block 46 of the .57" },
        { form: "FRA F 6180.150", why: "Highway User Injury Inquiry Form — mail to each potentially injured highway user with cover letter + prepaid return envelope (NEVER send for a deceased user); follow up by phone if no response. Keep records 5 years" },
        { form: "FRA F 6180.54", why: "Rail Equipment Accident/Incident Report — damage over threshold; code accident type as \"Hwy-rail crossing\" in Block 7" },
        { form: "FRA F 6180.97", why: "Initial Rail Equipment Accident/Incident Record (or alternative railroad-designed record)" }
      ],
      actions: [
        "Include all forms in the monthly submission — due within 30 days after the end of the month in which the event occurred (§ 225.11).",
        "Identify the crossing by its U.S. DOT Grade Crossing Inventory Number (Block 4 of the .57).",
        "Inquire into possible alcohol/drug involvement for the .54 (§ 225.18).",
        "If a human factor caused the equipment accident, also complete F 6180.81 and give each implicated employee an F 6180.78 notice.",
        "Fatality? Confirm the telephonic check — crossing fatalities within 24 hours require an immediate NRC call."
      ],
      cite: [{ ref: "Ch. 10, pp. 141–143" }, { ref: "§ 1.2.3, p. 5–6" }],
      nextSteps: [{ label: "Run the telephonic check →", next: "t1" }]
    },
    gResultCasualty: {
      type: "result",
      severity: "report",
      title: "Reportable: crossing report + casualty report(s)",
      forms: [
        { form: "FRA F 6180.57", why: "Required for every crossing impact, regardless of severity" },
        { form: "FRA F 6180.55a", why: "One per reportable casualty; ambulance transport presumes a reportable injury; show in Block 46 of the .57" },
        { form: "FRA F 6180.150", why: "Mail to each potentially injured highway user (cover letter + prepaid envelope; never to a deceased user); phone follow-up if unsuccessful; retain records 5 years" },
        { form: "FRA F 6180.97", why: "Initial record if the impact damaged on-track equipment/track and impaired its function or safety (accountable)" }
      ],
      actions: [
        "Include forms in the monthly submission (due within 30 days after month end).",
        "Fatality? Confirm the telephonic check — crossing fatalities within 24 hours require an immediate NRC call.",
        "Suicide/attempt (determined by coroner or public authority): still report the .57 and the casualty on the .55a with the suicide coding in Blocks 41/46/49/52.",
        "If later evidence shows the highway user was NOT reportably injured, file the correction under the late/amended reporting rules (§ 225.13)."
      ],
      cite: [{ ref: "Ch. 10, pp. 141–143" }, { ref: "§ 6.13, p. 98" }],
      nextSteps: [{ label: "Run the telephonic check →", next: "t1" }]
    },
    gResultDamage: {
      type: "result",
      severity: "report",
      title: "Reportable: crossing report + rail equipment report",
      forms: [
        { form: "FRA F 6180.57", why: "Required for every crossing impact, regardless of severity" },
        { form: "FRA F 6180.54", why: "Damage over threshold; code accident type as \"Hwy-rail crossing\" in Block 7" },
        { form: "FRA F 6180.97", why: "Initial Rail Equipment Accident/Incident Record" }
      ],
      actions: [
        "Include forms in the monthly submission (due within 30 days after month end).",
        "Inquire into possible alcohol/drug involvement for the .54 (§ 225.18).",
        "If a human factor caused the accident, also complete F 6180.81 + F 6180.78 employee notice."
      ],
      cite: [{ ref: "§ 10.2, p. 141" }, { ref: "Ch. 7" }]
    },
    gResult57Only: {
      type: "result",
      severity: "report",
      title: "Reportable: crossing report only",
      forms: [
        { form: "FRA F 6180.57", why: "Every impact between on-track equipment and a highway user at a crossing is reportable, regardless of severity or damage" },
        { form: "FRA F 6180.97", why: "Initial record if damage to equipment/track impaired its function or safety (accountable)" }
      ],
      actions: [
        "Include the .57 in the monthly submission (due within 30 days after month end).",
        "Identify the crossing by its U.S. DOT Grade Crossing Inventory Number.",
        "Only the first highway user on the same approach needs a .57 — describe others in the narrative. A user approaching from the opposite side who strikes/is struck needs its own .57."
      ],
      cite: [{ ref: "§ 10.1, p. 141" }, { ref: "§ 10.3, pp. 142–143" }]
    },

    /* ------------------ RAIL EQUIPMENT (Ch. 5 & 7) ------------------ */
    e1: {
      type: "question",
      title: "Was the event a derailment?",
      text: "Any derailment — regardless of whether it caused any damage — is at least an accountable accident that must be recorded.",
      cite: [{ ref: "§ 5.1, p. 39" }, { ref: "§ 225.25(d)–(g)" }],
      options: [
        { label: "Yes — derailment", next: "e2" },
        { label: "No — collision, fire, explosion, obstruction, act of God, or other impact", next: "e1b" }
      ]
    },
    e1b: {
      type: "question",
      title: "Did the event, involving the operation of on-track equipment, damage railroad on-track equipment, signals, track, track structures, or roadbed in a way that impairs their functioning or safety?",
      cite: [{ ref: "§ 5.1, p. 39" }],
      options: [
        { label: "Yes", next: "e2" },
        { label: "No", next: "eResultNone" }
      ]
    },
    e2: {
      type: "question",
      title: "Does total reportable damage exceed the current monetary threshold?",
      text: "Sum damage to on-track equipment, signals, track, track structures, and roadbed for ALL railroads involved (joint operations combine damages; if the combined total exceeds the threshold, every involved railroad must report even if its own share is below). Use estimates if final figures aren't in — amend later if the estimate is off by more than 10%.",
      threshold: true,
      cite: [{ ref: "§ 7.1.1, p. 113" }, { ref: "§ 5.1, p. 39" }, { ref: "§ 7.2.3, p. 114" }],
      options: [
        { label: "Yes — over threshold", next: "e3" },
        { label: "No — under threshold (accountable only)", next: "eResultAccountable" }
      ]
    },
    e3: {
      type: "question",
      title: "Is the accident attributed to an employee human factor?",
      text: "\"Employee\" here includes Worker on Duty—Employee, Employee not on Duty, Worker on Duty—Contractor, and Worker on Duty—Volunteer.",
      cite: [{ ref: "§ 7.1.2, p. 113" }, { ref: "§ 225.5" }],
      options: [
        { label: "Yes — human factor cause", next: "eResultHF" },
        { label: "No", next: "eResultReportable" }
      ]
    },
    eResultReportable: {
      type: "result",
      severity: "report",
      title: "Reportable rail equipment accident",
      forms: [
        { form: "FRA F 6180.97", why: "Initial Rail Equipment Accident/Incident Record (or alternative record) — complete for every reportable and accountable accident" },
        { form: "FRA F 6180.54", why: "Rail Equipment Accident/Incident Report — damage exceeds the monetary threshold" },
        { form: "FRA F 6180.55a", why: "One per casualty resulting from the accident, in addition to the .54" }
      ],
      actions: [
        "Include the .54 in the monthly submission — due within 30 days after the end of the month (§ 225.11).",
        "Classify the accident by the FIRST event in the sequence (a derailment that then strikes another consist is a derailment, not a collision) — same classification on all forms for the event.",
        "Use one identical accident/incident number on every form for this event.",
        "Inquire into possible alcohol/drug involvement and report as required (§ 225.18).",
        "Joint operations: notify other involved railroads promptly and exchange damage figures.",
        "Run the telephonic check if you haven't — collisions/derailments have several immediate-call triggers."
      ],
      cite: [{ ref: "Ch. 7, pp. 113–115" }, { ref: "§ 7.2.1–7.2.2, p. 114" }],
      nextSteps: [
        { label: "Run the telephonic check →", next: "t1" },
        { label: "Anyone hurt? Run the casualty branch →", next: "c1" }
      ]
    },
    eResultHF: {
      type: "result",
      severity: "report",
      title: "Reportable rail equipment accident — human factor",
      forms: [
        { form: "FRA F 6180.97", why: "Initial Rail Equipment Accident/Incident Record" },
        { form: "FRA F 6180.54", why: "Rail Equipment Accident/Incident Report" },
        { form: "FRA F 6180.81", why: "Employee Human Factor Attachment — must accompany the .54, submitted within 30 days after the end of the month" },
        { form: "FRA F 6180.78", why: "Notice to each implicated employee — give notice to the employee; the employee may file a supplementing statement with FRA and the railroad" },
        { form: "FRA F 6180.55a", why: "One per casualty resulting from the accident" }
      ],
      actions: [
        "All items from a standard reportable equipment accident apply (monthly deadline, first-event classification, single accident number, alcohol/drug inquiry).",
        "When the .81 names a specific employee as causing/contributing, the .78 notice to that employee is mandatory (§ 225.21(g))."
      ],
      cite: [{ ref: "§ 7.1.2, p. 113" }, { ref: "Ch. 8, p. 137" }, { ref: "Ch. 9, p. 139" }],
      nextSteps: [
        { label: "Run the telephonic check →", next: "t1" },
        { label: "Anyone hurt? Run the casualty branch →", next: "c1" }
      ]
    },
    eResultAccountable: {
      type: "result",
      severity: "record",
      title: "Accountable — record it, but no report to FRA",
      forms: [
        { form: "FRA F 6180.97", why: "Initial Rail Equipment Accident/Incident Record (or an alternative railroad-designed record containing all the same information) — retain per § 225.27; do NOT submit to FRA" }
      ],
      actions: [
        "Every derailment is accountable even with zero damage; other accident types are accountable when damage impairs the functioning or safety of equipment, signals, track, track structures, or roadbed.",
        "Watch the damage estimate: if repairs push the total over the threshold, the accident becomes reportable — file a late report per § 225.13.",
        "If anyone was injured, run the casualty branch separately — casualty reportability doesn't depend on the damage threshold."
      ],
      cite: [{ ref: "§ 5.1, p. 39" }, { ref: "§ 225.25(d)–(g)" }],
      nextSteps: [{ label: "Anyone hurt? Run the casualty branch →", next: "c1" }]
    },
    eResultNone: {
      type: "result",
      severity: "ok",
      title: "Not reportable or accountable as a rail equipment accident",
      actions: [
        "No damage impairing the functioning or safety of on-track equipment, signals, track, track structures, or roadbed, and no derailment — no F 6180.97 record and no F 6180.54 report required.",
        "If anyone was killed, injured, or made ill, run the casualty branch — casualty reporting is independent of equipment damage.",
        "Document your damage assessment internally in case the estimate is later questioned."
      ],
      cite: [{ ref: "§ 5.1, p. 39" }],
      nextSteps: [{ label: "Anyone hurt? Run the casualty branch →", next: "c1" }]
    },

    /* ------------------ CASUALTY (Ch. 6) ------------------ */
    c1: {
      type: "question",
      title: "Who was killed, injured, or made ill?",
      cite: [{ ref: "Ch. 6" }],
      options: [
        { label: "Railroad employee (on duty or on railroad property)", next: "c2" },
        { label: "Non-employee: passenger, trespasser, contractor, bystander…", next: "n1" },
        { label: "Highway user at a grade crossing", next: "g1", hint: "Handled by the crossing branch" }
      ]
    },
    c2: {
      type: "question",
      title: "Is the injury or illness work-related?",
      text: "Work-relatedness is PRESUMED if an event or exposure in the work environment discernibly caused or contributed to the condition — it need not be the sole or predominant cause. Tripping while walking a level floor at work counts, even with no workplace hazard. Significant aggravation of a preexisting condition counts. The presumption is rebutted only by an exception listed in § 225.15 (e.g., symptoms that merely surfaced at work from a wholly outside cause).",
      cite: [{ ref: "§ 6.6, p. 52" }, { ref: "§ 6.2, p. 46 (exceptions)" }],
      options: [
        { label: "Yes — work-related (or presumption not rebutted)", next: "c3" },
        { label: "No — falls under a § 225.15 exception", next: "cResultNotWork" }
      ]
    },
    c3: {
      type: "question",
      title: "Is this a new case?",
      text: "It's a new case if the employee has not previously had a reported injury/illness of the same type affecting the same body part, or had recovered completely and a new event/exposure caused the condition to reappear.",
      cite: [{ ref: "§ 6.7, p. 63" }],
      options: [
        { label: "Yes — new case", next: "c4" },
        { label: "No — continuation of a previously reported case", next: "cResultUpdate" }
      ]
    },
    c4: {
      type: "question",
      title: "Does the case result in any of the following?",
      text: "1. Death\n2. Day(s) away from work (count starts the day AFTER the injury; PLHCP recommendation counts even if the employee comes to work anyway)\n3. Restricted work or transfer to another job\n4. Medical treatment beyond first aid (see the first-aid list — anything not on it is medical treatment; ALL prescription medication is medical treatment, even a single dose)\n5. Loss of consciousness\n6. Significant injury/illness diagnosed by a physician or other licensed health care professional\n7. Needlestick or sharps injury\n8. Medical removal\n9. Occupational hearing loss\n10. Occupational tuberculosis\n11. Musculoskeletal disorder meeting any general criterion\n12. Covered data case",
      cite: [{ ref: "§ 6.8 Q&A 20, p. 65" }, { ref: "§ 6.10 (first-aid list), pp. 76–77" }],
      options: [
        { label: "Yes — at least one criterion met", next: "cResultReportable" },
        { label: "No — first aid / observation / diagnostics only", next: "cResultFirstAid" }
      ]
    },
    cResultReportable: {
      type: "result",
      severity: "report",
      title: "Reportable employee casualty",
      forms: [
        { form: "FRA F 6180.98", why: "Railroad Employee Injury and/or Illness Record — complete within 7 working days of receiving information that a reportable/accountable casualty occurred; retain (do not submit)" },
        { form: "FRA F 6180.55a", why: "Railroad Injury and Illness Summary (Continuation Sheet) — one entry per reportable casualty, in the monthly submission" }
      ],
      actions: [
        "Include the .55a in the monthly submission — due within 30 days after the end of the month in which the case became reportable.",
        "Days away: enter a good-faith estimate if the employee is still out, and update the count when known (Column 5o).",
        "If the case is a fatality: run the telephonic check — employee fatalities require an immediate NRC call.",
        "If the casualty resulted from a rail equipment accident or crossing impact, the .55a is IN ADDITION to the .54/.57 for the event — use the same accident/incident number."
      ],
      cite: [{ ref: "Ch. 4, p. 35" }, { ref: "Ch. 6, p. 45+" }, { ref: "§ 1.2.3, p. 5" }],
      nextSteps: [{ label: "Run the telephonic check →", next: "t1" }]
    },
    cResultFirstAid: {
      type: "result",
      severity: "ok",
      title: "Not reportable — first aid only",
      actions: [
        "Treatment limited to the first-aid list (plus observation/counseling visits and diagnostic procedures) is not medical treatment, so no general criterion is met.",
        "Double-check the sneaky ones: an eye patch that restricts the employee's routine duties becomes reportable as restricted work; prescription meds at any dose = medical treatment; sutures/staples/surgical glue = medical treatment; rigid immobilization (other than transport) = medical treatment.",
        "If complications later cause days away, medical treatment, or restriction, the case becomes reportable in the month of the original event — file a late report (§ 225.13).",
        "Keep an internal record of the incident and treatment given, so a later change is easy to document."
      ],
      cite: [{ ref: "§ 6.10, pp. 76–77" }, { ref: "§ 1.2.4, p. 7" }]
    },
    cResultNotWork: {
      type: "result",
      severity: "ok",
      title: "Not reportable — not work-related",
      actions: [
        "A condition that merely manifests at work but results solely from a non-work event/exposure is not reportable (§ 225.15 exceptions).",
        "Document the basis for rebutting the presumption — if FRA cites a failure to report, the railroad's determination will be examined.",
        "For an occupational ILLNESS claimed to be work-related that the railroad determines is not reportable, keep a Form FRA F 6180.107 (Alternative Record for Illnesses Claimed to be Work-Related) or the alternative railroad-designed record."
      ],
      cite: [{ ref: "§ 6.6, p. 52" }, { ref: "Ch. 13, p. 171" }]
    },
    cResultUpdate: {
      type: "result",
      severity: "record",
      title: "Not a new case — update the earlier report",
      actions: [
        "Do not file a fresh report. Update the previously submitted injury/illness report if the continuation changes any reported information (e.g., additional days away).",
        "Amended reports go in with the next monthly filing, marked \"Amended Report\" with changed items circled in red (§ 225.13)."
      ],
      cite: [{ ref: "§ 6.7, p. 63" }, { ref: "§ 1.2.4, p. 7" }]
    },

    /* --------------- NON-EMPLOYEE CASUALTY (§ 6.13) --------------- */
    n1: {
      type: "question",
      title: "Did the death or injury arise from an event or exposure related to the operation of the railroad?",
      text: "Any death or injury on the railroad's premises is PRESUMED related to railroad operations. Off-premises persons are covered when directly affected by an event on the railroad (e.g., a hazmat plume drifting into a neighborhood).",
      cite: [{ ref: "§ 6.13, p. 98" }],
      options: [
        { label: "Yes (or on-premises presumption applies)", next: "n2" },
        { label: "No — unrelated to railroad operations", next: "nResultNo" }
      ]
    },
    n2: {
      type: "question",
      title: "Did the casualty meet any of these criteria?",
      text: "• Death\n• Injury requiring medical treatment beyond first aid\n• Loss of consciousness\n• Significant injury (diagnosed)",
      cite: [{ ref: "§ 6.13, p. 98" }],
      options: [
        { label: "Yes — fatality", next: "nResultFatal" },
        { label: "Yes — injury meeting a criterion", next: "nResultInjury" },
        { label: "No", next: "nResultNo" }
      ]
    },
    nResultFatal: {
      type: "result",
      severity: "report",
      title: "Reportable non-employee fatality",
      forms: [
        { form: "FRA F 6180.55a", why: "One entry per fatality, in the monthly submission" }
      ],
      actions: [
        "Run the telephonic check — passenger and several other fatality types require an immediate NRC call.",
        "TRESPASSER fatality: the railroad must try to obtain cause-of-death documentation from a coroner/police/public official — by phone, then in writing — and keep trying for 6 months after the month of the fatality. Keep a record of the efforts.",
        "SUICIDE (determined by coroner or public authority): report with the suicide coding; suicide data is shielded from public posting on FRA's site.",
        "Include the .55a in the monthly submission (30 days after month end)."
      ],
      cite: [{ ref: "§ 6.13, pp. 98–99" }, { ref: "§ 6.3 (suicide data), p. 48" }],
      nextSteps: [{ label: "Run the telephonic check →", next: "t1" }]
    },
    nResultInjury: {
      type: "result",
      severity: "report",
      title: "Reportable non-employee injury",
      forms: [
        { form: "FRA F 6180.55a", why: "One entry per reportable casualty, in the monthly submission" }
      ],
      actions: [
        "Include in the monthly submission (30 days after month end).",
        "If the injury resulted from a rail equipment accident or crossing impact, also verify those branches — the .55a accompanies any .54/.57 for the same event."
      ],
      cite: [{ ref: "§ 6.13, p. 98" }],
      nextSteps: [
        { label: "Run the telephonic check →", next: "t1" },
        { label: "Equipment damage too? Run the equipment branch →", next: "e1" }
      ]
    },
    nResultNo: {
      type: "result",
      severity: "ok",
      title: "Not reportable",
      actions: [
        "No FRA casualty report is required when the event is unrelated to railroad operations or no reporting criterion is met.",
        "Document the determination — the on-premises presumption puts the burden on the railroad to support a decision not to report."
      ],
      cite: [{ ref: "§ 6.13, p. 98" }]
    }
  }
};
