"""Tes lokal memakai contoh tepercaya saja. Jangan jalankan kiriman pengunjung di server."""
import json
import unittest
from pathlib import Path

from src.engine.trace import trace_code


def run(source, inputs=()):
    return json.loads(trace_code(source, inputs))


class TestTrace(unittest.TestCase):
    def test_scope_and_output(self):
        rows = run("def mesin(angka):\n    print(angka)\n\nx = 5\nmesin(x + 10)\nmesin(x)")["steps"]
        self.assertEqual(rows[3]["out"], "")
        self.assertEqual(rows[4]["out"], "15\n")
        self.assertIn(["x", "5", "Global"], rows[4]["rows"])
        self.assertIn(["angka", "15", "mesin()"], rows[4]["rows"])
        self.assertEqual(rows[-1]["out"], "15\n5\n")

    def test_loop_and_branch(self):
        rows = run("for i in range(3):\n    if i > 0:\n        print(i)")["steps"]
        self.assertEqual(sum(s["kind"] == "branch" for s in rows), 3)
        self.assertEqual(rows[-1]["out"], "1\n2\n")

    def test_input(self):
        source = 'nama = input("Nama? ")\nprint(nama)'
        self.assertEqual(run(source)["prompt"], "Nama? ")
        self.assertTrue(run(source, ["Fazle"])["steps"][-1]["out"].endswith("Fazle\n"))

    def test_error_line(self):
        error = run("n = 0\nprint(1 / n)")["steps"][-1]
        self.assertEqual(error["n"], 2)
        self.assertIn("ZeroDivisionError", error["detail"])

    def test_limit(self):
        last = run("while True:\n    pass")["steps"][-1]
        self.assertEqual(last["title"], "Batas eksekusi")

    def test_pseudocode_tracks_original_lines(self):
        source = "nilai = 7\nif nilai > 5:\n    print(nilai)\nelse:\n    print(0)\nfor i in range(2):\n    nilai += i\nprint(nilai)"
        result = run(source)
        pseudo = result["pseudocode"]
        self.assertEqual(len(pseudo), len(source.splitlines()))
        self.assertEqual(pseudo[0], "Tetapkan nilai ← 7")
        self.assertEqual(pseudo[1], "JIKA nilai > 5 MAKA")
        self.assertEqual(pseudo[3], "JIKA TIDAK")
        self.assertEqual(pseudo[5], "UNTUK i DALAM range(2) LAKUKAN")
        self.assertTrue(all(1 <= s["n"] <= len(pseudo) for s in result["steps"]))
        self.assertNotIn(5, [s["n"] for s in result["steps"]])
        self.assertEqual(result["steps"][-1]["out"], "7\n8\n")

    def test_pseudocode_complex_or_invalid(self):
        source = "a = (\n    1 + 2\n)\nfor i in range(1):\n    pass\nelse:\n    print(a)\nx=1; y=2"
        pseudo = run(source)["pseudocode"]
        self.assertEqual(len(pseudo), len(source.splitlines()))
        self.assertIn("Python ·", pseudo[1])
        self.assertEqual(pseudo[5], "JIKA PERULANGAN SELESAI TANPA break")
        self.assertIn("x=1; y=2", pseudo[7])
        self.assertIsNone(run("if :")["pseudocode"])

    def test_bundled_examples(self):
        examples = json.loads(Path("src/data/examples.json").read_text(encoding="utf-8"))
        bundled = json.loads(Path("src/data/pseudocode.json").read_text(encoding="utf-8"))
        for i, (title, _, _, source, demo) in enumerate(examples):
            with self.subTest(example=title):
                result = run(source)
                if demo:
                    self.assertEqual(result["pseudocode"], bundled[i])
                    self.assertEqual(result["steps"][-1]["out"], demo[-1]["out"])
                    self.assertEqual(result["steps"][-1]["kind"], demo[-1]["kind"])
                else:
                    self.assertIn("prompt", result)


if __name__ == "__main__":
    unittest.main()
