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

    def test_bundled_examples(self):
        examples = json.loads(Path("src/data/examples.json").read_text(encoding="utf-8"))
        for title, _, _, source, demo in examples:
            with self.subTest(example=title):
                result = run(source)
                if demo:
                    self.assertEqual(result["steps"][-1]["out"], demo[-1]["out"])
                    self.assertEqual(result["steps"][-1]["kind"], demo[-1]["kind"])
                else:
                    self.assertIn("prompt", result)


if __name__ == "__main__":
    unittest.main()
