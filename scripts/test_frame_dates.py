"""Exercise the file interface with a synthetic PresentMon v1 recording."""
import json
from pathlib import Path
import tempfile
import unittest

import frame_dates


class FrameDatesTest(unittest.TestCase):
    def test_keep_clock_bounds_across_midnight_and_reject_mixed_frequencies(self):
        with tempfile.TemporaryDirectory() as sandbox:
            root = Path(sandbox)
            frames, clocks, cells, output = (root / name for name in
                                              ("frames.csv", "clocks.jsonl", "cells.jsonl", "joined.jsonl"))
            base = 2 ** 54 + 1
            interval = {"cell": "near", "pid": 42, "qpc_hz": 1000, "qpc_start": base, "qpc_end": base + 250}
            cells.write_text(json.dumps(interval) + "\n", encoding="utf-8")
            reads = [dict(interval, qpc_start=base + tick, qpc_end=base + tick + 3, paused=False, speed=4,
                          date={"year": 1936, "month": month, "day": day, "display_hour": hour})
                     for tick, month, day, hour in ((5, 1, 31, 23), (25, 1, 31, 23), (80, 1, 31, 23), (200, 2, 1, 0))]
            reads.append(dict(reads[0], qpc_start=base + 45, qpc_end=base + 46, paused=True))
            clocks.write_text("".join(json.dumps(row) + "\n" for row in reversed(reads)), encoding="utf-8")
            frames.write_text("Application,ProcessID,SwapChainAddress,Dropped,msBetweenPresents,QPCTime\n"
                              f"sample.exe,42,0x1,0,20,{base+10}\n"
                              f"sample.exe,42,0x1,0,10,{base+20}\n"
                              f"other.exe,7,0x1,0,10,{base+30}\n"
                              f"sample.exe,42,0x1,0,30,{base+60}\n"
                              f"sample.exe,42,0x1,0,110,{base+195}\n"
                              f"sample.exe,42,0x1,1,20,{base+230}\n", encoding="utf-8-sig")
            command = [str(frames), str(clocks), str(cells), "-o", str(output)]
            frame_dates.main(command)
            good = output.read_bytes()
            stable, pause, transition, last = map(json.loads, good.splitlines())
            self.assertEqual(stable["date"]["day"], 31)
            self.assertEqual(stable["qpc_start"], base + 10)
            self.assertEqual(pause["match"], "transition")
            self.assertIsNone(pause["date"])
            self.assertEqual(transition["match"], "transition")
            self.assertIsNone(transition["date"])
            self.assertEqual(transition["after"]["date"]["month"], 2)
            self.assertEqual(last["match"], "unbracketed")
            self.assertIsNone(last["after"])
            cells.write_text(json.dumps(dict(interval, qpc_hz=999)), encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "frequencies"):
                frame_dates.main(command)
            self.assertEqual(output.read_bytes(), good)


if __name__ == "__main__":
    unittest.main()
