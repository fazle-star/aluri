"""Only trusted, local examples are executed by these tests."""
import json
import unittest
from pathlib import Path

from src.engine.trace import trace_code


def trace(source, values=()):
    return json.loads(trace_code(source, values))['steps']


class TestOrigins(unittest.TestCase):
    def test_edited_nested_arithmetic(self):
        rows = trace("biaya = 20.5\nbanyak = 3\nakhir = (biaya - 0.5) * banyak\nprint(akhir)")
        facts = rows[2]['facts']
        self.assertEqual(facts['calculation'], '(20.5 − 0.5) × 3')
        self.assertEqual(facts['result'], '60.0')
        self.assertEqual([v.get('source') for v in facts['operands']], [0, None, 1])
        self.assertEqual(rows[2]['out'], '')
        self.assertEqual(rows[3]['facts']['operands'][0]['source'], 2)
        self.assertEqual(rows[3]['out'], '60.0\n')

    def test_iteration_points_to_most_recent_write_even_when_equal(self):
        rows = trace('n = 0\nfor i in range(2):\n    n += i\nprint(n)')
        first, second = rows[2]['facts'], rows[4]['facts']
        self.assertEqual(first['calculation'], '0 + 0')
        self.assertEqual(second['old'], '0')
        self.assertEqual(second['calculation'], '0 + 1')
        self.assertEqual([v['source'] for v in second['operands']], [2, 3])
        self.assertEqual(rows[3]['facts']['iteration'], 2)
        self.assertEqual(rows[-1]['out'], '1\n')

    def test_calls_and_locals_have_separate_sources(self):
        rows = trace("x = 80\ndef dua(x):\n    x += 1\n    return x * 2\ny = dua(8)\nz = dua(8)\nprint(x,y,z)")
        self.assertEqual(rows[-1]['out'], '80 18 18\n')
        updates = [s['facts'] for s in rows if s['n'] == 3]
        self.assertNotEqual(updates[0]['operands'][0]['source'], updates[1]['operands'][0]['source'])
        for update in updates:
            owner = rows[update['operands'][0]['source']]
            self.assertEqual(owner['kind'], 'call')
            self.assertEqual(update['old'], '8')
            arg = owner['facts']['operands'][0]
            self.assertEqual(arg['value'], '8')
            self.assertEqual(rows[arg['source']]['kind'], 'arg')
        self.assertEqual(rows[-2]['facts']['operands'][0]['source'], 0)
        result = next(
            s['facts'] for s in rows if s.get('facts', {}).get('name') == 'y')
        returned = rows[result['operands'][-1]['source']]
        self.assertEqual(returned['kind'], 'return')
        self.assertEqual(returned['facts']['calculation'], '9 × 2')

    def test_no_extra_calls_or_skipped_reads(self):
        rows = trace("data = [3, 4]\nx = data.pop()\nif x == 4 or data.pop():\n    print(data)")
        self.assertEqual(rows[-1]['out'], '[3]\n')
        self.assertEqual(rows[1]['facts']['name'], 'x')
        self.assertEqual(rows[1]['facts']['operands'][-1]['value'], '4')
        self.assertEqual(rows[2]['facts']['result'], 'True')
        self.assertEqual([t['token'] for t in rows[2]['facts']['operands']], ['x','4'])
        self.assertEqual(rows[3]['facts']['operands'][0]['source'], 1)

    def test_user_input_unicode_and_lookup(self):
        rows = trace("nama = input('Nama? ')\nkamus = {'é': nama}\nisi = kamus['é']\nprint(isi)", ['Rani'])
        self.assertEqual(rows[0]['facts']['operands'][-1]['kind'], 'input')
        self.assertEqual(rows[2]['facts']['operands'][-1]['kind'], 'lookup')
        self.assertEqual(rows[2]['facts']['operands'][-1]['token'], "kamus['é']")
        self.assertEqual(rows[-1]['out'], 'Nama? Rani\nRani\n')

    def test_error_retains_operands_without_a_fake_result(self):
        error = trace('n = 0\nprint(5 / n)')[-1]
        self.assertEqual(error['kind'], 'error')
        self.assertNotIn('result', error['facts'])
        self.assertEqual(error['facts']['operands'][-1]['source'], 0)

    def test_long_and_unsupported_expressions_remain_bounded(self):
        rows = trace('data = [' + ','.join(map(str, range(50))) + ']\nx = [i for i in data]\nprint(len(x))')
        self.assertEqual(len(rows[0]['facts']['operands']), 12)
        self.assertTrue(rows[0]['facts']['partial'])
        self.assertEqual(rows[-1]['out'], '50\n')
        self.assertNotIn('facts', trace('x=2; y=x+3')[0])

    def test_examples_are_recordings_of_same_engine(self):
        path = Path(__file__).resolve().parents[1] / 'src/data/examples.json'
        for title, _, _, program, saved in json.loads(path.read_text(encoding='utf8')):
            if not saved:
                continue
            with self.subTest(example=title):
                rows = trace(program)
                self.assertEqual(rows, saved)
                for i, step in enumerate(rows):
                    for term in step.get('facts', {}).get('operands', []):
                        if 'source' in term:
                            self.assertTrue(0 <= term['source'] < i)
