"""
Makes a FAKE results.csv so the analysis script can be tried before any real session has run.

Every participant ID starts with "FAKE" and the numbers are random. Never put these numbers in the report.

Usage (from the sukoon-store folder):
  python analysis/make_sample_data.py                 -> analysis/sample/results_FAKE.csv (16 people)
  python analysis/make_sample_data.py --people 20 --seed 3
"""
import argparse
import csv
from pathlib import Path

import numpy as np

EXPERT_SECONDS = {"T1": 30, "T2": 20, "T3": 150, "T4": 30}
TASK_IDS = {"T1": "1-find-add", "T2": "2-quantity", "T3": "3-checkout", "T4": "4-information"}
ORDERS = {
    1: [("low-load", "A"), ("conventional", "B")],
    2: [("conventional", "A"), ("low-load", "B")],
    3: [("low-load", "B"), ("conventional", "A")],
    4: [("conventional", "B"), ("low-load", "A")],
}
TLX = ["mental", "physical", "temporal", "performance", "effort", "frustration"]
STAGES = ["perception", "comprehension", "decision", "execution", "feedback", "learning"]


def load_band(success, duration, expert, errors):
    if not success:
        return "High"
    ratio = duration / expert
    if ratio <= 1.5 and errors <= 1:
        return "Low"
    if ratio <= 3 and errors <= 3:
        return "Medium"
    return "High"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--people", type=int, default=16)
    parser.add_argument("--seed", type=int, default=1)
    parser.add_argument("--out", default=str(Path(__file__).parent / "sample" / "results_FAKE.csv"))
    args = parser.parse_args()
    rng = np.random.default_rng(args.seed)

    rows = []
    for i in range(1, args.people + 1):
        pid = f"FAKE{i:02d}"
        order = (i - 1) % 4 + 1
        skill = rng.normal(0, 0.25)  # some people are simply faster
        profile = {
            "age_band": rng.choice(["60–64", "65–69", "70–74", "75–79", "80 or older"], p=[0.3, 0.3, 0.2, 0.15, 0.05]),
            "gender": rng.choice(["A woman", "A man", "Prefer not to say"], p=[0.48, 0.48, 0.04]),
            "online_shopping": rng.choice(["Never", "Once or twice", "A few times a year", "About once a month", "Every week"]),
            "computer_use": rng.choice(["Never", "Less than once a week", "Every week", "Every day"]),
            "smartphone_use": rng.choice(["I do not have one", "Less than once a week", "Every week", "Every day"],
                                         p=[0.1, 0.1, 0.2, 0.6]),
            "reading_glasses": rng.choice(["Yes", "No"], p=[0.8, 0.2]),
            "education": rng.choice(["No formal schooling", "Primary or middle school", "Matric or Intermediate",
                                     "Bachelor's degree", "Master's degree or higher"], p=[0.05, 0.15, 0.35, 0.3, 0.15]),
            "confidence_1to5": int(rng.integers(1, 6)),
            "motivation_mean_1to5": round(float(rng.uniform(2, 5)), 2),
        }
        for block, (condition, task_set) in enumerate(ORDERS[order], start=1):
            conventional = condition == "conventional"
            # Fake effect: conventional is slower
            slowdown = (0.35 + rng.normal(0, 0.1)) if conventional else 0
            practice = -0.1 if block == 2 else 0
            tlx = {d: int(np.clip(round(rng.normal(55 if conventional else 35, 15) / 5) * 5, 0, 100)) for d in TLX}
            tlx_raw = round(sum(tlx.values()) / len(tlx), 1)
            stage_ratings = {s: int(np.clip(round(rng.normal(3 if conventional else 4, 0.8)), 1, 5)) for s in STAGES}
            for n, task_type in enumerate(["T1", "T2", "T3", "T4"], start=1):
                expert = EXPERT_SECONDS[task_type]
                duration = round(float(expert * 1.8 * np.exp(skill + slowdown + practice + rng.normal(0, 0.3))), 1)
                success = int(rng.random() < (0.78 if conventional else 0.92))
                wrong_items = int(rng.poisson(0.6 if conventional else 0.2)) if task_type == "T1" else 0
                form_errors = int(rng.poisson(0.8 if conventional else 0.5)) if task_type == "T3" else 0
                backs = int(rng.poisson(0.7 if conventional else 0.3))
                errors = wrong_items + form_errors + backs
                goal_checked = task_type != "T4"  # T4 is scored from the answer
                finished = success or rng.random() < 0.5
                success_to_finish = (round(float(rng.gamma(2, 3 if conventional else 1.5)), 1)
                                     if goal_checked and success else "")
                rows.append(
                    {
                        "participant_id": pid,
                        "condition": condition,
                        "counterbalance_order": order,
                        "block_order": block,
                        "task_set": task_set,
                        "task_type": task_type,
                        "session_started": "",
                        **profile,
                        "task_id": f"{task_set}{TASK_IDS[task_type]}",
                        "task_order": n,
                        "outcome": "finished" if finished else "gave_up",
                        "success": success,
                        "duration_s": duration,
                        "time_to_success_s": duration if success else "",
                        "expert_benchmark_s": expert,
                        "errors_total": errors,
                        "form_error_events": form_errors,
                        "field_error_events": 0,
                        "wrong_items_added": wrong_items,
                        "back_navigations": backs,
                        "clicks": int(rng.integers(5, 40)),
                        "page_views": int(rng.integers(2, 10)),
                        "searches": int(rng.integers(0, 3)),
                        "searches_no_results": 0,
                        "idle_periods_over_10s": int(rng.poisson(1.2 if conventional else 0.5)),
                        "longest_idle_s": 0,
                        "rage_clicks": int(rng.poisson(0.3 if conventional else 0.1)),
                        "gestures_completed": int(rng.poisson(0.8)),
                        "gestures_cancelled": int(rng.poisson(0.3)),
                        "gesture_success_rate": "",
                        "swipe_backs": int(rng.poisson(0.3)),
                        "removes_by_swipe": int(rng.poisson(0.1)),
                        "removes_by_button": int(rng.poisson(0.2)),
                        "photo_changes_by_swipe": int(rng.poisson(0.2)),
                        "photo_changes_by_button": int(rng.poisson(0.3)),
                        "zooms_by_gesture": int(rng.poisson(0.2)),
                        "zooms_by_button": int(rng.poisson(0.3)),
                        "gesture_hints_shown": 0,
                        "time_to_first_action_s": round(float(rng.gamma(2, 4 if conventional else 2.5)), 1),
                        "help_views": int(rng.poisson(0.1)),
                        "success_to_finish_s": success_to_finish,
                        "page_views_after_success": int(rng.poisson(0.8 if conventional else 0.3)) if success_to_finish != "" else "",
                        "false_finish": int(finished and not success) if goal_checked else "",
                        "spoken_feedback_on": 0,
                        "answer": "",
                        "answer_correct": "",
                        "paas_effort_1to9": int(np.clip(round(rng.normal(5.5 if conventional else 4, 1.5)), 1, 9)),
                        "load_band": load_band(success, duration, expert, errors),
                        **{f"block_tlx_{d}": v for d, v in tlx.items()},
                        "block_tlx_raw": tlx_raw,
                        **{f"block_stage_{s}_1to5": v for s, v in stage_ratings.items()},
                    }
                )

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    with out.open("w", newline="", encoding="utf-8-sig") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    print(f"Wrote {len(rows)} FAKE task rows for {args.people} people to {out}")


if __name__ == "__main__":
    main()
