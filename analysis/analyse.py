"""
Sukoon Store study analysis: turns results.csv (downloaded from /study) into the report's tables and figures.

It follows section 6 of the experimental setup ("Analysis and discussion"): one pre-chosen test per
hypothesis, a fallback when its assumption fails, effect sizes, and the checks for order effects,
task-set fairness, several tests (Holm) and outliers.

Usage (from the sukoon-store folder):
  python analysis/analyse.py results.csv                   -> writes analysis/output/
  python analysis/analyse.py p01.csv p02.csv --out my_dir  -> several exports are combined (duplicates dropped)

Output:
  report.md             Tables 1-6, the hypothesis tests and the checks, ready to copy into the report
  table1..6 *.csv       the same tables for Excel
  figure1..6 *.png      the planned figures

Tables 5-6 and Figure 6 come from the cognitive model (docs/COGNITIVE_MODEL.md): Norman's stages of action
and the Keystroke-Level Model. They are exploratory, not one of the planned hypotheses H1-H3.

Needs: pandas, scipy, matplotlib  (python -m pip install -r analysis/requirements.txt)
"""
import argparse
import sys
from pathlib import Path

import matplotlib

matplotlib.use("Agg")  # draw to files, no window
import matplotlib.pyplot as plt
import matplotlib.ticker
import numpy as np
import pandas as pd
from scipy import stats

ALPHA = 0.05
LOW, CONV = "low-load", "conventional"
CONDITION_NAMES = {LOW: "Low-load", CONV: "Conventional"}
TASK_NAMES = {"T1": "T1 Find and add", "T2": "T2 Change quantity", "T3": "T3 Checkout", "T4": "T4 Find information"}
TLX_DIMENSIONS = {
    "raw": "NASA-TLX overall (0-100)",
    "mental": "Mental demand",
    "physical": "Physical demand",
    "temporal": "Temporal demand",
    "performance": "Performance (0 = perfect)",
    "effort": "Effort",
    "frustration": "Frustration",
}
BANDS = ["Low", "Medium", "High"]
# Norman's-stages statements, one per stage (src/study/questionnaires.js STAGE_STATEMENTS), 1-5, higher = better
STAGES = {
    "perception": "Perception",
    "comprehension": "Comprehension",
    "decision": "Decision-making",
    "execution": "Action execution",
    "feedback": "Feedback",
    "learning": "Memory and learning",
}
# Keystroke-Level Model predictions in seconds, (low-load, conventional), for an expert making no errors.
# Worked out operator by operator in docs/COGNITIVE_MODEL.md section 5. KEEP THE TWO IN STEP.
KLM_SECONDS = {"T1": (13.0, 15.65), "T2": (7.95, 10.6), "T3": (61.9, 69.85), "T4": (6.65, 11.95)}
# Answer options in questionnaire order (src/study/questionnaires.js), so tables are not sorted A-Z
OPTION_ORDER = {
    "age_band": ["60–64", "65–69", "70–74", "75–79", "80 or older"],
    "online_shopping": ["Never", "Once or twice", "A few times a year", "About once a month", "Every week"],
    "gender": ["A woman", "A man", "Prefer not to say"],
    "computer_use": ["Never", "Less than once a week", "Every week", "Every day"],
    "smartphone_use": ["I do not have one", "Less than once a week", "Every week", "Every day"],
    "reading_glasses": ["Yes", "No"],
    "education": ["No formal schooling", "Primary or middle school", "Matric or Intermediate", "Bachelor's degree",
                  "Master's degree or higher"],
}

# Chart look: everything grey except the low-load store, which is the one the findings are about
ACCENT, GREY, LIGHT_GREY, INK, QUIET = "#2563eb", "#9ca3af", "#e5e7eb", "#111827", "#6b7280"
COLOURS = {LOW: ACCENT, CONV: GREY}
BAND_COLOURS = {"Low": "#86c79a", "Medium": "#f2c46d", "High": "#e58a7f"}  # muted good / middle / bad


# ---------------------------------------------------------------- loading


def load(paths):
    frames = [pd.read_csv(p, encoding="utf-8-sig") for p in paths]
    df = pd.concat(frames, ignore_index=True).drop_duplicates(["participant_id", "task_id"], keep="last")
    df["participant_id"] = df["participant_id"].astype(str)

    # Only people who finished all 4 tasks in BOTH stores can be compared with themselves
    counts = df.groupby("participant_id")["condition"].agg(lambda c: (c == LOW).sum() * 10 + (c == CONV).sum())
    complete = counts[counts == 44].index
    excluded = sorted(set(df["participant_id"]) - set(complete))
    df = df[df["participant_id"].isin(complete)].copy()
    df["log_time"] = np.log(df["duration_s"].clip(lower=0.5))
    return df, excluded


def per_person(df):
    """One row per participant and store: the numbers the paired tests compare."""
    g = df.groupby(["participant_id", "condition"])
    person = pd.DataFrame(
        {
            "mean_time_s": g["duration_s"].mean(),
            "mean_log_time": g["log_time"].mean(),  # geometric mean on the log scale (times are skewed)
            "successes": g["success"].sum(),
            "errors": g["errors_total"].sum(),
            "paas": g["paas_effort_1to9"].mean(),
            "block_order": g["block_order"].first(),
            "task_set": g["task_set"].first(),
        }
    )
    for dim in TLX_DIMENSIONS:
        col = f"block_tlx_{dim}"
        person[f"tlx_{dim}"] = g[col].first() if col in df else np.nan
    # Norman's stages (these columns are missing in exports made before they were added)
    for column, name, how in [
        ("time_to_first_action_s", "first_action_s", "mean"),
        ("help_views", "help_views", "sum"),
        ("success_to_finish_s", "success_to_finish_s", "mean"),
        ("page_views_after_success", "views_after_success", "mean"),
        ("false_finish", "false_finishes", "sum"),
    ]:
        person[name] = g[column].agg(how) if column in df and df[column].notna().any() else np.nan
    for stage in STAGES:
        col = f"block_stage_{stage}_1to5"
        person[f"stage_{stage}"] = g[col].first() if col in df else np.nan
    return person.reset_index()


def paired(person, column):
    """The two stores side by side, one row per participant (only people with both values)."""
    wide = person.pivot(index="participant_id", columns="condition", values=column).dropna()
    return wide[LOW], wide[CONV]


# ---------------------------------------------------------------- statistics


def rank_biserial(diff):
    """Effect size for the Wilcoxon signed-rank test (matched-pairs rank-biserial r, -1 to 1)."""
    diff = diff[diff != 0]
    if len(diff) == 0:
        return 0.0
    ranks = stats.rankdata(np.abs(diff))
    return float((ranks[diff > 0].sum() - ranks[diff < 0].sum()) / ranks.sum())


def paired_test(low, conv, log=False):
    """Paired t-test (on logs when log=True), falling back to Wilcoxon when the differences are not normal.
    Differences are conventional minus low-load, so a positive effect means the low-load store did better
    on time, errors and workload."""
    a, b = (np.log(low), np.log(conv)) if log else (low, conv)
    diff = (b - a).to_numpy()
    n = len(diff)
    out = {"n": n, "mean_low": low.mean(), "sd_low": low.std(), "mean_conv": conv.mean(), "sd_conv": conv.std()}
    if n < 3 or np.allclose(diff, diff[0]):
        return {**out, "test": "too few or identical values", "stat": np.nan, "p": np.nan, "effect_name": "", "effect": np.nan}
    normal = stats.shapiro(diff).pvalue >= ALPHA
    if normal:
        t = stats.ttest_rel(b, a)
        effect = diff.mean() / diff.std(ddof=1)
        return {**out, "test": f"paired t{' on log times' if log else ''}", "stat": t.statistic, "df": n - 1,
                "p": t.pvalue, "effect_name": "Cohen's dz", "effect": effect}
    w = stats.wilcoxon(b, a)
    return {**out, "test": f"Wilcoxon signed-rank{' (log times)' if log else ''}", "stat": w.statistic,
            "p": w.pvalue, "effect_name": "rank-biserial r", "effect": rank_biserial(diff)}


def mcnemar(df):
    """Exact McNemar test on task success, pairing each person's T1 in one store with their T1 in the other."""
    wide = df.pivot_table(index=["participant_id", "task_type"], columns="condition", values="success").dropna()
    only_low = int(((wide[LOW] == 1) & (wide[CONV] == 0)).sum())
    only_conv = int(((wide[LOW] == 0) & (wide[CONV] == 1)).sum())
    discordant = only_low + only_conv
    p = stats.binomtest(only_low, discordant, 0.5).pvalue if discordant else 1.0
    odds = (only_low + 0.5) / (only_conv + 0.5)  # +0.5 keeps it finite when one side is 0
    return {"pairs": len(wide), "only_low": only_low, "only_conv": only_conv, "p": p, "odds_ratio": odds}


def holm(pvalues):
    """Holm correction: controls the chance of any false positive across a family of tests."""
    p = np.asarray(pvalues, dtype=float)
    order = np.argsort(p)
    adjusted = np.empty_like(p)
    running = 0.0
    for rank, i in enumerate(order):
        running = max(running, min(1.0, (len(p) - rank) * p[i]))
        adjusted[i] = running
    return adjusted


def ci95(values):
    values = values.dropna()
    if len(values) < 2:
        return 0.0
    return stats.t.ppf(0.975, len(values) - 1) * values.std() / np.sqrt(len(values))


# ---------------------------------------------------------------- formatting


def fmt_p(p):
    if p is None or np.isnan(p):
        return "-"
    return "< .001" if p < 0.001 else f"{p:.3f}".lstrip("0")


def fmt_mean_sd(mean, sd, digits=1):
    return f"{mean:.{digits}f} ({sd:.{digits}f})"


def stat_text(r):
    if np.isnan(r.get("stat", np.nan)):
        return r["test"]
    if r["test"].startswith("paired t"):
        return f"{r['test']}: t({r['df']}) = {r['stat']:.2f}, p {fmt_p_eq(r['p'])}, {r['effect_name']} = {r['effect']:.2f}"
    return f"{r['test']}: W = {r['stat']:.1f}, p {fmt_p_eq(r['p'])}, {r['effect_name']} = {r['effect']:.2f}"


def fmt_p_eq(p):
    text = fmt_p(p)
    return text if text.startswith("<") else f"= {text}"


def verdict(p, better, what="difference"):
    if p is None or np.isnan(p):
        return "not testable"
    if p >= ALPHA:
        return f"not supported (no significant {what})"
    return "supported" if better else "not supported (difference in the opposite direction)"


def md_table(frame):
    cols = list(frame.columns)
    lines = ["| " + " | ".join(cols) + " |", "| " + " | ".join("---" for _ in cols) + " |"]
    lines += ["| " + " | ".join(str(v) for v in row) + " |" for row in frame.itertuples(index=False)]
    return "\n".join(lines)


# ---------------------------------------------------------------- tables


def table1_profile(df):
    people = df.groupby("participant_id").first()
    n = len(people)
    rows = []
    for column, label in [
        ("age_band", "Age"),
        ("gender", "Gender"),
        ("online_shopping", "Bought online before"),
        ("computer_use", "Uses a computer"),
        ("smartphone_use", "Uses a smartphone"),
        ("reading_glasses", "Wears reading glasses"),
        ("education", "Education"),
        ("counterbalance_order", "Counterbalancing order"),
    ]:
        if column not in people or people[column].isna().all():
            continue  # e.g. sessions recorded before the question was added
        counts = people[column].value_counts()
        order = OPTION_ORDER.get(column, sorted(counts.index))
        counts = counts.reindex([o for o in order if o in counts.index] + [o for o in counts.index if o not in order])
        for value, count in counts.items():
            rows.append([label, value, count, f"{count / n:.0%}"])
    for column, label in [
        ("confidence_1to5", "Confidence with shopping sites (1-5)"),
        ("motivation_mean_1to5", "Motivation (1-5)"),
    ]:
        if column in people and people[column].notna().any():
            rows.append([label, "mean (SD)", fmt_mean_sd(people[column].mean(), people[column].std()), ""])
    return pd.DataFrame(rows, columns=["Characteristic", "Group", "Count / value", "%"]), n


def table2_tasks(df):
    rows, pvalues = [], []
    for task in ["T1", "T2", "T3", "T4", "All"]:
        part = df if task == "All" else df[df["task_type"] == task]
        person = per_person(part)
        low_t, conv_t = paired(person, "mean_time_s")
        r = paired_test(low_t, conv_t, log=True)
        succ = part.groupby("condition")["success"].mean()
        err = part.groupby("condition")["errors_total"]
        rows.append(
            {
                "Task": TASK_NAMES.get(task, "All tasks"),
                "Time low-load (s)": fmt_mean_sd(r["mean_low"], r["sd_low"]),
                "Time conventional (s)": fmt_mean_sd(r["mean_conv"], r["sd_conv"]),
                "Success low-load": f"{succ.get(LOW, np.nan):.0%}",
                "Success conventional": f"{succ.get(CONV, np.nan):.0%}",
                "Errors low-load": fmt_mean_sd(err.mean().get(LOW, np.nan), err.std().get(LOW, np.nan)),
                "Errors conventional": fmt_mean_sd(err.mean().get(CONV, np.nan), err.std().get(CONV, np.nan)),
                "Time test": r["test"],
                "p (time)": r["p"],
            }
        )
        if task != "All":
            pvalues.append(r["p"])
    table = pd.DataFrame(rows)
    adjusted = holm(pvalues)
    table["p Holm"] = [fmt_p(p) for p in adjusted] + ["-"]
    table["p (time)"] = table["p (time)"].map(fmt_p)
    return table


def table3_workload(person):
    rows = []
    for dim, label in TLX_DIMENSIONS.items():
        low, conv = paired(person, f"tlx_{dim}")
        if len(low) == 0:
            continue
        r = paired_test(low, conv)
        rows.append(_workload_row(label, r))
    low, conv = paired(person, "paas")
    rows.append(_workload_row("Paas mental effort (1-9)", paired_test(low, conv)))
    return pd.DataFrame(rows)


def _workload_row(label, r):
    return {
        "Measure": label,
        "Low-load": fmt_mean_sd(r["mean_low"], r["sd_low"]),
        "Conventional": fmt_mean_sd(r["mean_conv"], r["sd_conv"]),
        "Difference": f"{r['mean_conv'] - r['mean_low']:+.1f}",
        "Test": r["test"],
        "p": fmt_p(r["p"]),
        "Effect size": "-" if np.isnan(r["effect"]) else f"{r['effect_name']} = {r['effect']:.2f}",
    }


def table4_gestures(df):
    rows = []
    for label, gesture, button in [
        ("Go back", "swipe_backs", None),
        ("Remove from basket", "removes_by_swipe", "removes_by_button"),
        ("Switch photo", "photo_changes_by_swipe", "photo_changes_by_button"),
        ("Zoom photo", "zooms_by_gesture", "zooms_by_button"),
    ]:
        for condition in [LOW, CONV]:
            part = df[df["condition"] == condition]
            by_gesture = int(part[gesture].sum()) if gesture in part else 0
            by_button = int(part[button].sum()) if button and button in part else None
            rows.append(
                {
                    "Action": label,
                    "Store": CONDITION_NAMES[condition],
                    "By gesture": by_gesture,
                    "By button": "not logged" if by_button is None else by_button,
                    "People who used the gesture": int((part.groupby("participant_id")[gesture].sum() > 0).sum())
                    if gesture in part
                    else 0,
                }
            )
    completed, cancelled = int(df["gestures_completed"].sum()), int(df["gestures_cancelled"].sum())
    attempts = completed + cancelled
    note = (
        f"Gestures attempted: {attempts}; completed {completed}, cancelled {cancelled}"
        + (f" (success rate {completed / attempts:.0%})." if attempts else ".")
    )
    return pd.DataFrame(rows), note


def table5_norman(person):
    """Norman's stages: behavioural signs of the gulfs of execution and evaluation, then the six ratings.
    Holm-corrected as one family. 'Better on' says which store did better on that measure."""
    measures = [
        ("Execution", "Time to first action (s)", "first_action_s", "lower"),
        ("Execution", "Help page visits per person", "help_views", "lower"),
        ("Evaluation", "Goal reached -> 'I have finished' (s)", "success_to_finish_s", "lower"),
        ("Evaluation", "Pages visited after the goal was reached", "views_after_success", "lower"),
        ("Evaluation", "False finishes per person (said done, was not)", "false_finishes", "lower"),
    ] + [("Rating 1-5", label, f"stage_{stage}", "higher") for stage, label in STAGES.items()]
    rows, pvalues = [], []
    for gulf, label, column, good in measures:
        if person[column].isna().all():
            continue
        low, conv = paired(person, column)
        if len(low) == 0:
            continue
        r = paired_test(low, conv)
        if good == "higher":
            r["effect"] = -r["effect"]  # so a positive effect always means the low-load store did better
        diff = r["mean_conv"] - r["mean_low"]
        if diff == 0:
            better = "-"
        else:
            better = CONDITION_NAMES[LOW] if (diff > 0) == (good == "lower") else CONDITION_NAMES[CONV]
        rows.append({
            "Stage / gulf": gulf,
            "Measure": label,
            "Low-load": fmt_mean_sd(r["mean_low"], r["sd_low"]),
            "Conventional": fmt_mean_sd(r["mean_conv"], r["sd_conv"]),
            "Better on": better,
            "Test": r["test"],
            "p": r["p"],
            "Effect size": "-" if np.isnan(r["effect"]) else f"{r['effect_name']} = {r['effect']:.2f}",
        })
        pvalues.append(r["p"])
    table = pd.DataFrame(rows)
    if len(table):
        testable = [i for i, p in enumerate(pvalues) if not np.isnan(p)]
        adjusted = [np.nan] * len(pvalues)
        if testable:
            for i, p in zip(testable, holm([pvalues[i] for i in testable])):
                adjusted[i] = p
        table["p Holm"] = [fmt_p(p) for p in adjusted]
        table["p"] = table["p"].map(fmt_p)
    return table


def table6_klm(df):
    """Keystroke-Level Model prediction vs what participants actually took (median of successful tasks).
    KLM counts only physical and routine mental steps, so the part of the observed difference it does not
    predict is time spent perceiving, understanding and deciding: the extraneous load the study is about."""
    ok = df[df["success"] == 1]
    rows = []
    for task, (klm_low, klm_conv) in KLM_SECONDS.items():
        part = ok[ok["task_type"] == task].groupby("condition")["duration_s"].median()
        obs_low, obs_conv = part.get(LOW, np.nan), part.get(CONV, np.nan)
        rows.append({
            "Task": TASK_NAMES[task],
            "KLM low-load (s)": f"{klm_low:.1f}",
            "KLM conventional (s)": f"{klm_conv:.1f}",
            "Observed low-load (s)": f"{obs_low:.1f}",
            "Observed conventional (s)": f"{obs_conv:.1f}",
            "Observed / KLM, low-load": f"{obs_low / klm_low:.1f}x",
            "Observed / KLM, conventional": f"{obs_conv / klm_conv:.1f}x",
            "Extra on conventional, KLM (s)": f"{klm_conv - klm_low:+.1f}",
            "Extra on conventional, observed (s)": f"{obs_conv - obs_low:+.1f}",
        })
    return pd.DataFrame(rows)


# ---------------------------------------------------------------- figures


def style(ax, title, subtitle=None):
    ax.set_title(title, loc="left", fontsize=12, fontweight="bold", color=INK, pad=22 if subtitle else 10)
    if subtitle:
        ax.text(0, 1.02, subtitle, transform=ax.transAxes, fontsize=9, color=QUIET)
    for side in ["top", "right"]:
        ax.spines[side].set_visible(False)
    for side in ["left", "bottom"]:
        ax.spines[side].set_color(LIGHT_GREY)
    ax.tick_params(colors=QUIET, labelsize=9)
    ax.yaxis.label.set_color(QUIET)
    ax.grid(axis="y", color=LIGHT_GREY, linewidth=0.6)
    ax.set_axisbelow(True)


def save(fig, out, name):
    fig.tight_layout()
    fig.savefig(out / name, dpi=160)
    plt.close(fig)


def figure1_paired(person, out):
    low, conv = paired(person, "mean_time_s")
    faster = int((low < conv).sum())
    fig, ax = plt.subplots(figsize=(6, 4.5))
    for pid in low.index:
        ax.plot([0, 1], [conv[pid], low[pid]], color=LIGHT_GREY if low[pid] < conv[pid] else "#fca5a5", zorder=1)
    ax.scatter(np.zeros(len(conv)), conv, color=GREY, s=18, zorder=2)
    ax.scatter(np.ones(len(low)), low, color=ACCENT, s=18, zorder=2)
    ax.plot([0, 1], [conv.mean(), low.mean()], color=INK, linewidth=2.5, zorder=3, label="Mean")
    ax.set_xticks([0, 1], ["Conventional", "Low-load"])
    ax.set_xlim(-0.4, 1.4)
    ax.set_ylabel("Mean time per task (s)")
    ax.legend(frameon=False, fontsize=9, loc="upper right")
    style(ax, f"Low-load was faster for {faster} of {len(low)} participants",
          "One line per participant; red lines = slower on the low-load store")
    save(fig, out, "figure1_time_per_participant.png")


def figure2_time_by_task(df, out):
    person = df.groupby(["participant_id", "condition", "task_type"])["duration_s"].mean().reset_index()
    tasks = ["T1", "T2", "T3", "T4"]
    x = np.arange(len(tasks))
    fig, ax = plt.subplots(figsize=(7, 4.5))
    for offset, condition in [(-0.2, CONV), (0.2, LOW)]:
        part = person[person["condition"] == condition]
        means = [part[part["task_type"] == t]["duration_s"].mean() for t in tasks]
        errors = [ci95(part[part["task_type"] == t]["duration_s"]) for t in tasks]
        bars = ax.bar(x + offset, means, 0.38, yerr=errors, color=COLOURS[condition], capsize=3,
                      error_kw={"ecolor": QUIET, "elinewidth": 1}, label=CONDITION_NAMES[condition])
        ax.bar_label(bars, fmt="%.0f", fontsize=8, color=INK, padding=2)
    ax.set_xticks(x, [TASK_NAMES[t] for t in tasks], fontsize=9)
    ax.set_ylabel("Mean time (s), 95% CI")
    ax.legend(frameon=False, fontsize=9)
    style(ax, "Time per task in each store")
    save(fig, out, "figure2_time_by_task.png")


def figure3_success(df, out):
    tasks = ["T1", "T2", "T3", "T4"]
    x = np.arange(len(tasks))
    rates = df.groupby(["condition", "task_type"])["success"].mean()
    fig, ax = plt.subplots(figsize=(7, 4.5))
    for offset, condition in [(-0.2, CONV), (0.2, LOW)]:
        values = [rates.get((condition, t), np.nan) * 100 for t in tasks]
        bars = ax.bar(x + offset, values, 0.38, color=COLOURS[condition], label=CONDITION_NAMES[condition])
        ax.bar_label(bars, fmt="%.0f%%", fontsize=8, color=INK, padding=2)
    ax.set_xticks(x, [TASK_NAMES[t] for t in tasks], fontsize=9)
    ax.set_ylim(0, 125)
    ax.set_yticks(range(0, 101, 20))
    ax.set_ylabel("Tasks completed (%)")
    ax.legend(frameon=False, fontsize=9, loc="upper left", ncol=2)
    style(ax, "Task success rate in each store")
    save(fig, out, "figure3_success_by_task.png")


def figure4_load_bands(df, out):
    shares = df.groupby("condition")["load_band"].value_counts(normalize=True).unstack(fill_value=0) * 100
    shares = shares.reindex(index=[CONV, LOW], columns=BANDS, fill_value=0)
    fig, ax = plt.subplots(figsize=(7, 2.9))
    left = np.zeros(len(shares))
    for band in BANDS:
        values = shares[band].to_numpy()
        bars = ax.barh([CONDITION_NAMES[c] for c in shares.index], values, left=left, color=BAND_COLOURS[band], label=band)
        ax.bar_label(bars, labels=[f"{v:.0f}%" if v >= 6 else "" for v in values], label_type="center", fontsize=9, color=INK)
        left += values
    ax.set_xlim(0, 100)
    ax.set_xlabel("Share of tasks (%)", color=QUIET)
    ax.legend(frameon=False, fontsize=9, ncol=3, loc="upper center", bbox_to_anchor=(0.5, -0.32))
    style(ax, f"Low-load tasks: {shares.loc[LOW, 'Low']:.0f}% in the Low band vs {shares.loc[CONV, 'Low']:.0f}% on conventional",
          "Load band per task: green = low, amber = medium, red = high")
    ax.grid(False)
    save(fig, out, "figure4_load_bands.png")


def figure5_tlx(person, out):
    dims = [d for d in TLX_DIMENSIONS if d != "raw" and person[f"tlx_{d}"].notna().any()]
    if not dims:
        return
    x = np.arange(len(dims))
    fig, ax = plt.subplots(figsize=(7.5, 4.5))
    for offset, condition in [(-0.2, CONV), (0.2, LOW)]:
        part = person[person["condition"] == condition]
        means = [part[f"tlx_{d}"].mean() for d in dims]
        bars = ax.bar(x + offset, means, 0.38, color=COLOURS[condition], label=CONDITION_NAMES[condition])
        ax.bar_label(bars, fmt="%.0f", fontsize=8, color=INK, padding=2)
    ax.set_xticks(x, [TLX_DIMENSIONS[d].split(" (")[0].replace(" demand", "\ndemand") for d in dims], fontsize=9)
    ax.set_ylim(0, 100)
    ax.set_ylabel("NASA-TLX score (0-100, lower is better)")
    ax.legend(frameon=False, fontsize=9)
    style(ax, "Workload on each NASA-TLX dimension")
    save(fig, out, "figure5_tlx_dimensions.png")


def figure6_stages(person, out):
    stages = [s for s in STAGES if person[f"stage_{s}"].notna().any()]
    if not stages:
        return
    x = np.arange(len(stages))
    fig, ax = plt.subplots(figsize=(7.5, 4.5))
    for offset, condition in [(-0.2, CONV), (0.2, LOW)]:
        part = person[person["condition"] == condition]
        means = [part[f"stage_{s}"].mean() for s in stages]
        bars = ax.bar(x + offset, means, 0.38, color=COLOURS[condition], label=CONDITION_NAMES[condition])
        ax.bar_label(bars, fmt="%.1f", fontsize=8, color=INK, padding=2)
    ax.set_xticks(x, [STAGES[s].replace(" ", "\n", 1) for s in stages], fontsize=9)
    ax.set_ylim(1, 5.6)
    ax.set_yticks(range(1, 6))
    ax.set_ylabel("Agreement (1 = strongly disagree, 5 = strongly agree)")
    ax.legend(frameon=False, fontsize=9, loc="upper left", ncol=2)
    style(ax, "How easy each stage of action felt in each store", "Norman's stages; higher is better")
    save(fig, out, "figure6_norman_stages.png")


# ---------------------------------------------------------------- checks


def order_check(person):
    wide = person.pivot(index="participant_id", columns="block_order", values="mean_time_s").dropna()
    if wide.shape[1] < 2:
        return "Order effect: not testable."
    first, second = wide[1], wide[2]
    r = paired_test(second, first, log=True)  # positive = faster in part 2 (practice)
    return (f"Order effect: part 1 mean {first.mean():.1f} s vs part 2 {second.mean():.1f} s per task; {stat_text(r)}. "
            + ("Not testable yet: needs more participants." if np.isnan(r["p"])
               else "Significant: add order as a factor (mixed-effects model) before interpreting H1." if r["p"] < ALPHA
               else "Not significant: counterbalancing is enough."))


def task_set_check(person):
    lines = []
    for condition in [LOW, CONV]:
        part = person[person["condition"] == condition]
        a, b = part[part["task_set"] == "A"]["mean_log_time"], part[part["task_set"] == "B"]["mean_log_time"]
        if len(a) < 2 or len(b) < 2:
            lines.append(f"Task sets on {CONDITION_NAMES[condition]}: not enough people per set.")
            continue
        t = stats.ttest_ind(a, b, equal_var=False)
        lines.append(f"Task sets on {CONDITION_NAMES[condition]}: set A {np.exp(a).mean():.1f} s vs set B "
                     f"{np.exp(b).mean():.1f} s (Welch t on log times, p {fmt_p_eq(t.pvalue)}).")
    return lines


def outliers(df):
    """Tasks more than 3 SD from the mean log time for that task and store."""
    z = df.groupby(["task_type", "condition"])["log_time"].transform(lambda s: (s - s.mean()) / s.std(ddof=1))
    return df[z.abs() > 3]


# ---------------------------------------------------------------- main


def main():
    parser = argparse.ArgumentParser(description="Turn Sukoon Store results.csv into the report's tables and figures.")
    parser.add_argument("csv", nargs="+", help="one or more results.csv files exported from /study")
    parser.add_argument("--out", default=str(Path(__file__).parent / "output"), help="folder for tables and figures")
    args = parser.parse_args()

    df, excluded = load(args.csv)
    if df.empty:
        sys.exit("No participant has finished all 4 tasks in both stores yet, so there is nothing to compare.")
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    person = per_person(df)

    # Hypotheses
    low_t, conv_t = paired(person, "mean_time_s")
    h1 = paired_test(low_t, conv_t, log=True)
    h2s = mcnemar(df)
    low_e, conv_e = paired(person, "errors")
    h2e = paired_test(low_e, conv_e)
    low_w, conv_w = paired(person, "tlx_raw")
    h3t = paired_test(low_w, conv_w) if len(low_w) else None
    low_p, conv_p = paired(person, "paas")
    h3p = paired_test(low_p, conv_p)

    # Tables
    t1, n = table1_profile(df)
    t2 = table2_tasks(df)
    t3 = table3_workload(person)
    t4, gesture_note = table4_gestures(df)
    t5 = table5_norman(person)
    t6 = table6_klm(df)
    for frame, name in [(t1, "table1_participants"), (t2, "table2_task_performance"), (t3, "table3_workload"),
                        (t4, "table4_gestures"), (t5, "table5_norman_stages"), (t6, "table6_klm")]:
        frame.to_csv(out / f"{name}.csv", index=False, encoding="utf-8-sig")

    # Figures
    figure1_paired(person, out)
    figure2_time_by_task(df, out)
    figure3_success(df, out)
    figure4_load_bands(df, out)
    figure5_tlx(person, out)
    figure6_stages(person, out)

    # Checks
    odd = outliers(df)
    if len(odd):
        kept = per_person(df.drop(odd.index))
        h1_trim = paired_test(*paired(kept, "mean_time_s"), log=True)
        outlier_text = (f"Outliers: {len(odd)} task(s) over 3 SD ({', '.join(odd['participant_id'] + ' ' + odd['task_id'])}). "
                        f"H1 without them: {stat_text(h1_trim)}.")
    else:
        outlier_text = "Outliers: no task was more than 3 SD from its mean."

    ratio = float(np.exp(np.log(conv_t).mean() - np.log(low_t).mean()))
    lines = [
        "# Sukoon Store study: results",
        "",
        f"Participants analysed: {n} (finished all 4 tasks in both stores). Task observations: {len(df)}.",
    ]
    if excluded:
        lines.append(f"Left out because they did not finish both stores: {', '.join(excluded)}.")
    lines += [
        "",
        "## Hypotheses",
        "",
        f"- **H1 time:** low-load {h1['mean_low']:.1f} s vs conventional {h1['mean_conv']:.1f} s per task "
        f"(conventional took {ratio:.2f}x as long, geometric mean). {stat_text(h1)}. **{verdict(h1['p'], h1['mean_low'] < h1['mean_conv'])}**",
        f"- **H2 success:** {h2s['pairs']} paired tasks; succeeded only on low-load {h2s['only_low']}, only on conventional "
        f"{h2s['only_conv']}. Exact McNemar p {fmt_p_eq(h2s['p'])}, odds ratio {h2s['odds_ratio']:.2f}. "
        f"**{verdict(h2s['p'], h2s['only_low'] > h2s['only_conv'])}**",
        f"- **H2 errors:** low-load {h2e['mean_low']:.1f} vs conventional {h2e['mean_conv']:.1f} errors per person. "
        f"{stat_text(h2e)}. **{verdict(h2e['p'], h2e['mean_low'] < h2e['mean_conv'])}**",
    ]
    if h3t:
        lines.append(f"- **H3 workload (NASA-TLX):** low-load {h3t['mean_low']:.1f} vs conventional {h3t['mean_conv']:.1f}. "
                     f"{stat_text(h3t)}. **{verdict(h3t['p'], h3t['mean_low'] < h3t['mean_conv'])}**")
    lines += [
        f"- **H3 mental effort (Paas):** low-load {h3p['mean_low']:.1f} vs conventional {h3p['mean_conv']:.1f}. "
        f"{stat_text(h3p)}. **{verdict(h3p['p'], h3p['mean_low'] < h3p['mean_conv'])}**",
        "",
        "## Checks",
        "",
        f"- {order_check(person)}",
        *[f"- {line}" for line in task_set_check(person)],
        f"- {outlier_text}",
        "- Several tests: Table 2's per-task p values are Holm-corrected (column 'p Holm').",
        "",
        "## Table 1. Participant profile",
        "",
        md_table(t1),
        "",
        "## Table 2. Task performance by store (mean (SD) or %)",
        "",
        md_table(t2),
        "",
        "## Table 3. Perceived workload by store (mean (SD))",
        "",
        md_table(t3),
        "",
        "Difference = conventional minus low-load; positive means the low-load store felt easier.",
        "",
        "## Table 4. Gesture use",
        "",
        md_table(t4),
        "",
        gesture_note,
        "",
        "## Table 5. Norman's stages of action by store (exploratory)",
        "",
        md_table(t5) if len(t5) else "No Norman's-stages data in this export (sessions recorded before it was added).",
        "",
        "Execution = gulf of execution (getting from the goal to the right action); evaluation = gulf of evaluation "
        "(telling whether it worked). Ratings are the researcher's own single items, not a validated scale. "
        "'Goal reached -> I have finished' and 'pages after the goal' cover T1-T3 only (T4 is scored from the answer).",
        "",
        "## Table 6. Keystroke-Level Model prediction vs observed time (exploratory)",
        "",
        md_table(t6),
        "",
        "KLM = an expert making no errors (docs/COGNITIVE_MODEL.md section 5); observed = median of successful tasks. "
        "Extra time on the conventional store that KLM does not predict was spent perceiving, understanding and "
        "deciding rather than tapping and typing.",
        "",
        "## Figures",
        "",
        *[f"- {p.name}" for p in sorted(out.glob("figure*.png"))],
    ]
    (out / "report.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"Analysed {n} participants. Tables, figures and report.md are in {out}")


if __name__ == "__main__":
    main()
