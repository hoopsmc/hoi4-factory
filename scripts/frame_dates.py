"""Join existing PresentMon --v1_metrics --qpc_time frames to sampled game dates offline.

scripts/py.sh scripts/frame_dates.py frames.csv clocks.jsonl cells.jsonl -o joined.jsonl

Each cell and clock read has cell, pid, qpc_hz, qpc_start and qpc_end. Each clock also
has date, paused and speed. Keep both readings around a frame, including their latency.
A date change bounds the transition but does not identify which frame crossed it.
"""
import argparse
from bisect import bisect_left, bisect_right
from collections import Counter, defaultdict
import csv
from decimal import Decimal, InvalidOperation
import json
import os
from pathlib import Path
import tempfile


def intervals(path):
    with path.open(encoding="utf-8-sig") as source:
        for line, text in enumerate(source, 1):
            if not text.strip():
                continue
            row = json.loads(text)
            if (not isinstance(row, dict) or type(row.get("cell")) not in (str, int) or row["cell"] == ""
                    or any(type(row.get(k)) is not int for k in ("pid", "qpc_hz", "qpc_start", "qpc_end"))
                    or row["pid"] <= 0 or row["qpc_hz"] <= 0 or not 0 <= row["qpc_start"] <= row["qpc_end"]):
                raise ValueError(f"{path.name} line {line}: expected a cell, PID, frequency and integer QPC bounds")
            yield row


def timeline(cells, clocks):
    by_process = defaultdict(list)
    for cell in intervals(cells):
        if cell["qpc_start"] == cell["qpc_end"]:
            raise ValueError("Empty measurement interval")
        by_process[cell["pid"]].append(cell)
    index = {}
    for pid, rows in by_process.items():
        rows.sort(key=lambda row: row["qpc_start"])
        if any(a["qpc_end"] > b["qpc_start"] for a, b in zip(rows, rows[1:])):
            raise ValueError(f"Overlapping measurement intervals for PID {pid}")
        index[pid] = ([row["qpc_start"] for row in rows], rows)

    def find(pid, start, end):
        starts, rows = index.get(pid, ([], []))
        i = bisect_right(starts, start) - 1
        if i >= 0 and end <= rows[i]["qpc_end"]:
            return rows[i]
        return None

    readings = defaultdict(list)
    for row in intervals(clocks):
        cell = find(row["pid"], row["qpc_start"], row["qpc_end"])
        if cell is None or row["cell"] != cell["cell"]:
            continue
        if row["qpc_hz"] != cell["qpc_hz"]:
            raise ValueError("Clock and cell use different QPC frequencies")
        if (not isinstance(row.get("date"), dict)
                or not all(type(row["date"].get(k)) is int for k in ("year", "month", "day"))
                or type(row.get("paused")) is not bool or type(row.get("speed")) is not int
                or not 0 <= row["speed"] <= 4):
            raise ValueError("Expected a date, paused flag and native speed from 0 to 4")
        readings[(cell["pid"], cell["qpc_start"])].append(
            {k: row[k] for k in ("qpc_start", "qpc_end", "date", "paused", "speed")})
    for rows in readings.values():
        rows.sort(key=lambda row: row["qpc_start"])
        if any(a["qpc_end"] > b["qpc_start"] for a, b in zip(rows, rows[1:])):
            raise ValueError("Overlapping clock reads cannot bracket a frame unambiguously")
    bounds = {key: ([r["qpc_start"] for r in rows], [r["qpc_end"] for r in rows], rows)
              for key, rows in readings.items()}
    return find, bounds


def joined(frames, clocks, cells, counts):
    find, bounds = timeline(cells, clocks)
    with frames.open(encoding="utf-8-sig", newline="") as source:
        csv_rows = csv.DictReader(source)
        csv_rows.fieldnames = [name.strip().lower() for name in csv_rows.fieldnames or []]
        if not {"processid", "qpctime", "msbetweenpresents"}.issubset(csv_rows.fieldnames):
            raise ValueError("Expected PresentMon --v1_metrics --qpc_time with integer QPCTime")
        for row in csv_rows:
            try:
                pid = int(row["processid"])
                end = int(row["qpctime"])
                ms = Decimal(row["msbetweenpresents"])
            except (TypeError, ValueError, InvalidOperation) as error:
                raise ValueError(f"Invalid frame time or PID at CSV line {csv_rows.line_num}") from error
            if not ms.is_finite() or ms < 0:
                raise ValueError(f"Invalid frame duration at CSV line {csv_rows.line_num}")
            cell = find(pid, end - 1, end)
            if not cell or not ms:
                counts["outside_or_initial"] += 1
                continue
            start = end - round(ms * cell["qpc_hz"] / 1000)
            if start < cell["qpc_start"] or start >= end:
                counts["crossing_or_empty"] += 1
                continue
            starts, ends, reads = bounds.get((pid, cell["qpc_start"]), ([], [], []))
            left = bisect_right(ends, start) - 1
            right = bisect_left(starts, end)
            before = reads[left] if left >= 0 else None
            after = reads[right] if right < len(reads) else None
            match = "unbracketed"
            if before and after:
                # A long frame can contain a pause and resume between identical endpoints.
                same = all(reads[i][k] == before[k]
                           for i in range(left + 1, right + 1) for k in ("date", "speed", "paused"))
                match = "same" if same else "transition"
            counts[match] += 1
            yield {"cell": cell["cell"], "pid": pid, "qpc_hz": cell["qpc_hz"], "qpc_start": start,
                   "qpc_end": end, "ms_between_presents": float(ms), "swap_chain": row.get("swapchainaddress"),
                   "dropped": row.get("dropped"), "before": before, "after": after, "match": match,
                   "date": before["date"] if match == "same" else None}


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    for key in ("frames", "clocks", "cells"):
        parser.add_argument(key, type=Path)
    parser.add_argument("-o", "--output", required=True, type=Path)
    args = parser.parse_args(argv)
    if args.output.resolve() in {path.resolve() for path in (args.frames, args.clocks, args.cells)}:
        parser.error("Choose an output separate from the recordings")
    counts = Counter()
    out = tempfile.NamedTemporaryFile(dir=args.output.parent, delete=False, mode="w", encoding="utf-8", newline="\n")
    temp = Path(out.name)
    try:
        with out:
            for frame in joined(args.frames, args.clocks, args.cells, counts):
                out.write(json.dumps(frame, separators=(",", ":"), allow_nan=False) + "\n")
            if not counts["same"] and not counts["transition"]:
                raise ValueError("No complete frame bracketed by clock readings in the same cell and PID")
        os.replace(temp, args.output)
    finally:
        temp.unlink(missing_ok=True)
    print(json.dumps(counts, sort_keys=True))


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, csv.Error) as error:
        raise SystemExit(str(error)) from error
