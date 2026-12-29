import ast, sys, io, json, types, contextlib, builtins, reprlib, time

# Value provenance for the learning panel. The AST identifies which operand
# is being read. A transparent probe observes the value produced by Python
# in the original evaluation order, including short circuits. No eval/replay.
class ValueTrace:
    operators = {
        ast.Add: '+', ast.Sub: '−', ast.Mult: '×', ast.Div: '/', ast.FloorDiv: '//',
        ast.Mod: '%', ast.Pow: '**', ast.Eq: '==', ast.NotEq: '!=', ast.Lt: '<',
        ast.Gt: '>', ast.LtE: '<=', ast.GtE: '>=', ast.In: 'in', ast.NotIn: 'not in',
        ast.Is: 'is', ast.IsNot: 'is not',
    }

    def __init__(self, tree, lines, env, show):
        self.lines = [line.encode('utf8') for line in lines]
        self.show = show
        self.env = env
        self.sites, self.probes, self.active, self.writes = {}, [], {}, {}
        # Keep the helper out of the user's namespace if they use a similar name.
        self.helper = '__aluri_read__'
        used = {node.id for node in ast.walk(tree) if isinstance(node, ast.Name)}
        while self.helper in used:
            self.helper += '_'
        env[self.helper] = self.observe
        by_line = {}
        for node in ast.walk(tree):
            if isinstance(node, ast.stmt):
                by_line.setdefault(node.lineno, []).append(node)
        for n, nodes in by_line.items():
            # A line event cannot disambiguate semicolon-separated statements.
            if len(nodes) == 1:
                self.prepare(n, nodes[0])

    def text(self, node):
        return self.lines[node.lineno - 1][node.col_offset:node.end_col_offset].decode('utf8')[:120]

    def prepare(self, n, stmt):
        target = None
        if isinstance(stmt, (ast.Assign, ast.AnnAssign, ast.AugAssign)):
            field = 'value'
            if isinstance(stmt, ast.Assign):
                if len(stmt.targets) != 1:
                    return
                target = stmt.targets[0]
            else:
                target = stmt.target
        elif isinstance(stmt, (ast.If, ast.While)):
            field = 'test'
        elif isinstance(stmt, ast.For):
            field, target = 'iter', stmt.target
        elif isinstance(stmt, ast.Return):
            field = 'value'
        elif isinstance(stmt, ast.Expr) and isinstance(stmt.value, ast.Call):
            field = 'value'
        else:
            return
        root = getattr(stmt, field)
        if root is None or root.end_lineno != n:
            return
        site = {'expression': self.text(root)}
        if isinstance(target, ast.Name):
            site['name'] = target.id
        if isinstance(stmt, ast.AugAssign) and isinstance(target, ast.Name):
            site['aug'] = self.operators.get(type(stmt.op))
            if site['aug']:
                site['assignment'] = {'×': '*', '−': '-'}.get(site['aug'], site['aug']) + '='
        if isinstance(stmt, ast.For):
            site['loop'] = True
        self.sites[n] = site
        setattr(stmt, field, self.wrap(root, site))
        # Retain a formatting recipe, not executable source, for simple math.
        if not site.get('loop'):
            site['formula'] = self.recipe(getattr(stmt, field))

    def wrap(self, node, site):
        if node is None:
            return None
        kind = None
        if isinstance(node, ast.Name) and isinstance(node.ctx, ast.Load):
            kind = 'name'
        elif isinstance(node, ast.Constant):
            kind = 'literal'
        elif isinstance(node, ast.UnaryOp):
            if isinstance(node.op, (ast.USub, ast.UAdd)) and isinstance(node.operand, ast.Constant):
                kind = 'literal'
            else:
                node.operand = self.wrap(node.operand, site)
        elif isinstance(node, ast.BinOp):
            node.left = self.wrap(node.left, site)
            node.right = self.wrap(node.right, site)
        elif isinstance(node, ast.Compare):
            node.left = self.wrap(node.left, site)
            node.comparators = [self.wrap(v, site) for v in node.comparators]
        elif isinstance(node, ast.BoolOp):
            node.values = [self.wrap(v, site) for v in node.values]
        elif isinstance(node, ast.IfExp):
            for field in ('test', 'body', 'orelse'):
                setattr(node, field, self.wrap(getattr(node, field), site))
        elif isinstance(node, ast.Call):
            if isinstance(node.func, ast.Attribute):
                node.func.value = self.wrap(node.func.value, site)
            node.args = [self.wrap(v, site) for v in node.args]
            for kw in node.keywords:
                kw.value = self.wrap(kw.value, site)
            kind = 'input' if isinstance(node.func, ast.Name) and node.func.id == 'input' else 'call'
        elif isinstance(node, ast.Subscript):
            node.value = self.wrap(node.value, site)
            node.slice = self.wrap(node.slice, site)
            kind = 'lookup'
        elif isinstance(node, (ast.List, ast.Tuple)):
            node.elts = [self.wrap(e, site) for e in node.elts]
        elif isinstance(node, ast.Dict):
            node.keys = [self.wrap(k, site) for k in node.keys]
            node.values = [self.wrap(v, site) for v in node.values]
        elif isinstance(node, ast.JoinedStr):
            for item in node.values:
                if isinstance(item, ast.FormattedValue):
                    item.value = self.wrap(item.value, site)
        else:
            # Leave other syntax (including comprehensions and lambdas) intact.
            site['partial'] = True
        if not kind:
            return node
        token = node.id if kind == 'name' else self.text(node)
        key = len(self.probes)
        self.probes.append((node.lineno, kind, token))
        wrapped = ast.Call(ast.Name(self.helper, ast.Load()), [ast.Constant(key), node], [])
        wrapped.probe = key
        return ast.copy_location(wrapped, node)

    def recipe(self, node):
        if hasattr(node, 'probe'):
            return [node.probe]
        if isinstance(node, ast.BinOp):
            left, right, op = node.left, node.right, node.op
        elif isinstance(node, ast.Compare) and len(node.ops) == 1:
            left, right, op = node.left, node.comparators[0], node.ops[0]
        else:
            return None
        symbol = self.operators.get(type(op))
        a, b = self.recipe(left), self.recipe(right)
        if not (symbol and a and b):
            return None
        def group(parts):
            return parts if len(parts) == 1 else ['('] + parts + [')']
        return group(a) + [' ' + symbol + ' '] + group(b)

    def start(self, frame, n, before):
        self.active[frame] = {'n': n, 'before': before, 'reads': {}, 'terms': []}
        site = self.sites.get(n, {})
        name = site.get('name')
        if site.get('aug') and name in before:
            self.add(frame, 'name', name, before[name])

    def scope(self, frame, token):
        if frame.f_locals is self.env:
            return None
        if token in frame.f_locals or token in frame.f_code.co_freevars:
            return frame
        return None

    def add(self, frame, kind, token, value):
        state = self.active[frame]
        term = dict(kind=kind, token=token, value=value)
        if kind == 'name':
            last = self.writes.get(self.scope(frame, token), {}).get(token)
            if last and value == last[1]:
                term['source'] = last[0]
        elif kind == 'call':
            returned = state.pop('returned', None)
            if returned and returned[1] == value and token.partition('(')[0] == returned[2]:
                term['source'] = returned[0]
        state['terms'].append(term)

    def observe(self, key, value):
        frame = sys._getframe(1)
        state = self.active.get(frame)
        if not state or type(key) is not int or not 0 <= key < len(self.probes):
            return value
        n, kind, token = self.probes[key]
        if n != state['n'] or len(state['terms']) >= 12:
            state['partial'] = True
            return value
        # Never run arbitrary repr/str methods for explanations. A mutable
        # container's "before" snapshot is safe only before any intervening call.
        if type(value) in (int, float, bool, complex, str, bytes, range, type(None)):
            if value is None and kind == 'call':
                return value
            shown = self.show(value)
        elif (kind == 'name' and type(value) in (list, tuple, dict, set)
              and not state.get('called') and token in state['before']):
            shown = state['before'][token]
        else:
            state['partial'] = True
            return value
        if kind == 'input' and not state.pop('has_input', False):
            kind = 'call'
        if kind in ('input', 'call'):
            state['called'] = True
        state['reads'][key] = shown
        self.add(frame, kind, token, shown)
        return value

    def facts(self, frame, *, result=None, name=None, error=False):
        state = self.active.get(frame)
        if not state:
            return None
        n = state['n']
        site = self.sites.get(n)
        if not site:
            return None
        fact = dict(line=n, expression=site['expression'], operands=state['terms'][:])
        if state.get('partial') or site.get('partial'):
            fact['partial'] = True
        if error:
            return fact
        if site.get('assignment'):
            fact['assignment'] = site['assignment']
        if name is not None:
            fact['name'] = name
            if name in state['before']:
                fact['old'] = state['before'][name]
        if result is not None:
            fact['result'] = result
        recipe = site.get('formula')
        if recipe and all(type(t) is str or t in state['reads'] for t in recipe):
            calc = ''.join(t if type(t) is str else state['reads'][t] for t in recipe)
            if site.get('aug') and 'old' in fact:
                rhs = '(' + calc + ')' if len(recipe) > 1 else calc
                calc = fact['old'] + ' ' + site['aug'] + ' ' + rhs
                fact['op'] = site['aug']
            elif len(recipe) > 1:
                fact['op'] = next(t.strip() for t in recipe if type(t) is str and t.startswith(' '))
            if 'op' in fact and len(calc) <= 180:
                fact['calculation'] = calc
        return fact

    def remember(self, frame, index, values):
        for name, value in values.items():
            self.writes.setdefault(self.scope(frame, name), {})[name] = (index, value)

    def leave(self, frame):
        self.active.pop(frame, None)
        self.writes.pop(frame, None)


class Limit(BaseException): pass
class NeedInput(BaseException): pass

class Output(io.StringIO):
    def write(self, s):
        if self.tell()+len(s)>16000:
            raise Limit("Output melebihi 16.000 karakter. Coba cetak lebih sedikit data.")
        return super().write(s)

# Record the result of a branch once, without evaluating the expression again.
class Branches(ast.NodeTransformer):
    def visit_If(self, node):
        self.generic_visit(node)
        node.test=ast.copy_location(ast.Call(ast.Name('__jejak_if__',ast.Load()),[ast.Constant(node.lineno),node.test],[]),node.test)
        return node
    visit_While=visit_If

# Read-only pseudocode. Generate one display row per original source line.
# The trace uses those exact line numbers, including skipped branches and loops.
# Keep unsupported syntax visible instead of making up a translation.
def pseudocode_for_tree(src, tree):
    rows = src.split('\n')
    result = [line if not line.strip() or line.lstrip().startswith('#')
              else line[:len(line)-len(line.lstrip())] + 'Python · ' + line.lstrip()
              for line in rows]
    statements = {}
    headers = {}
    for node in ast.walk(tree):
        if isinstance(node, (ast.stmt, ast.ExceptHandler)):
            statements.setdefault(node.lineno, []).append(node)
        # A keyword such as else has no independent AST statement.
        for field in ('orelse', 'finalbody'):
            branch = getattr(node, field, [])
            body = getattr(node, 'body', [])
            if not branch or not body or not isinstance(node, ast.stmt):
                continue
            if field == 'finalbody':
                label, keyword = 'SELALU JALANKAN', 'finally'
            elif isinstance(node, (ast.For, ast.AsyncFor, ast.While)):
                label, keyword = 'JIKA PERULANGAN SELESAI TANPA break', 'else'
            elif isinstance(node, ast.If):
                if isinstance(branch[0], ast.If) and rows[branch[0].lineno-1].lstrip().startswith('elif'):
                    continue
                label, keyword = 'JIKA TIDAK', 'else'
            elif isinstance(node, (ast.Try, ast.TryStar)):
                label, keyword = 'JIKA TIDAK ADA ERROR', 'else'
            else:
                continue
            indent = len(rows[node.lineno-1])-len(rows[node.lineno-1].lstrip())
            # Only look at the narrow region immediately before the suite, at the
            # header's original indentation, never text inside its statements.
            for n in range(branch[0].lineno-2, node.lineno-1, -1):
                raw = rows[n]
                if len(raw)-len(raw.lstrip()) == indent and raw.lstrip().split(':',1)[0].strip() == keyword:
                    headers[n+1] = label
                    break
    operators = {ast.Add: '+', ast.Sub: '-', ast.Mult: '*', ast.Div: '/',
                 ast.FloorDiv: '//', ast.Mod: '%', ast.Pow: '**',
                 ast.BitOr: '|', ast.BitAnd: '&', ast.BitXor: '^',
                 ast.LShift: '<<', ast.RShift: '>>', ast.MatMult: '@'}

    def expr(node):
        return ast.unparse(node) if node is not None else ''

    def call_args(node):
        parts = [expr(a) for a in node.args]
        parts += [(k.arg+'=' if k.arg else '**')+expr(k.value) for k in node.keywords]
        return ', '.join(parts)

    def describe(node, raw):
        if isinstance(node, ast.Assign):
            return 'Tetapkan ' + ', '.join(expr(x) for x in node.targets) + ' ← ' + expr(node.value)
        if isinstance(node, ast.AnnAssign):
            if node.value is None:
                return 'Deklarasikan ' + expr(node.target) + ': ' + expr(node.annotation)
            return 'Tetapkan ' + expr(node.target) + ' ← ' + expr(node.value)
        if isinstance(node, ast.AugAssign) and type(node.op) in operators:
            # Keep complex targets single, just as Python evaluates them once.
            target, op = expr(node.target), operators[type(node.op)]
            if isinstance(node.target, ast.Name):
                return 'Perbarui ' + target + ' ← ' + target + ' ' + op + ' (' + expr(node.value) + ')'
            return 'Perbarui ' + target + ' dengan ' + op + '= ' + expr(node.value)
        if isinstance(node, ast.If):
            return ('JIKA TIDAK, JIKA ' if raw.startswith('elif') else 'JIKA ') + expr(node.test) + ' MAKA'
        if isinstance(node, ast.For):
            return 'UNTUK ' + expr(node.target) + ' DALAM ' + expr(node.iter) + ' LAKUKAN'
        if isinstance(node, ast.While):
            return 'SELAMA ' + expr(node.test) + ' LAKUKAN'
        if isinstance(node, ast.FunctionDef):
            return 'FUNGSI ' + node.name + '(' + expr(node.args) + ')'
        if isinstance(node, ast.ClassDef):
            return 'KELAS ' + node.name + ('(' + ', '.join([expr(x) for x in node.bases] + [(x.arg+'=' if x.arg else '**')+expr(x.value) for x in node.keywords]) + ')' if node.bases or node.keywords else '')
        if isinstance(node, ast.Return):
            return 'KEMBALIKAN' + (' ' + expr(node.value) if node.value else '')
        if isinstance(node, ast.Break):
            return 'HENTIKAN perulangan'
        if isinstance(node, ast.Continue):
            return 'LANJUT ke iterasi berikutnya'
        if isinstance(node, ast.Pass):
            return 'LEWATI (tanpa tindakan)'
        if isinstance(node, ast.Expr) and isinstance(node.value, ast.Call):
            call = node.value
            if isinstance(call.func, ast.Name) and call.func.id == 'print':
                return 'TAMPILKAN ' + (call_args(call) or '(baris kosong)')
            return 'Panggil ' + expr(call)
        if isinstance(node, (ast.Import, ast.ImportFrom)):
            return 'IMPOR ' + expr(node)
        if isinstance(node, (ast.Try, ast.TryStar)):
            return 'COBA JALANKAN'
        if isinstance(node, ast.ExceptHandler):
            return 'JIKA ERROR' + (' ' + expr(node.type) if node.type else '') + (' SEBAGAI '+node.name if node.name else '')
        if isinstance(node, ast.Raise):
            return 'MUNCULKAN ERROR' + (' ' + expr(node.exc) if node.exc else '')
        if isinstance(node, ast.Delete):
            return 'HAPUS ' + ', '.join(expr(x) for x in node.targets)
        return 'Python · ' + raw

    for n, nodes in statements.items():
        # Same-line suites and semicolon-separated statements stay intact,
        # rather than silently dropping commands.
        if len(nodes) != 1:
            continue
        raw = rows[n-1].lstrip()
        indent = rows[n-1][:len(rows[n-1])-len(raw)]
        result[n-1] = indent + describe(nodes[0], raw)
    for n, label in headers.items():
        if n not in statements:
            raw = rows[n-1]
            result[n-1] = raw[:len(raw)-len(raw.lstrip())] + label
    return result

def trace_code(src,values=()):
    buf=Output()
    steps=[]
    pending={}
    branches={}
    counts={}
    frames=[]
    labels=[]
    lastline=1
    end=time.monotonic()+3.5
    lines=src.split('\n')
    inputs=iter(values)
    globs={'__name__':'__main__'}
    errors={}
    failure=None
    failure_facts=None
    pseudocode=None
    def take_input(prompt=''):
        try: value=next(inputs)
        except StopIteration: raise NeedInput(str(prompt)[:250])
        active = origin.active.get(sys._getframe(1))
        if active is not None:
            active['has_input'] = True
        if prompt: print(prompt, value, sep='')
        return value
    def check(n,test):
        result=bool(test)
        branches[sys._getframe(1),n]=result
        return result
    globs.update(__builtins__=dict(vars(builtins),input=take_input),__jejak_if__=check)
    def show(v):
        if type(v) in (bool,int,float,complex,str,bytes,list,dict,tuple,set,frozenset,range,type(None)):
            try: return reprlib.repr(v)[:120]
            except Exception: pass
        return '<'+type(v).__name__+'>'
    def visible(d):
        items={}
        for k,v in d.items():
            if k.startswith('__') or isinstance(v,(types.ModuleType,types.FunctionType,type,types.BuiltinFunctionType)): continue
            items[k]=show(v)
            if len(items)>=30: break
        return items
    def snapshot():
        rows=[]
        for k,v in visible(globs).items(): rows.append([k,v,'Global'])
        for i,f in enumerate(frames[1:],1):
            tag=f.f_code.co_name+'()'
            if sum(1 for j in frames[:i] if j.f_code.co_name==f.f_code.co_name): tag+=' · '+str(i)
            for k,v in visible(f.f_locals).items(): rows.append([k,v,tag])
        return rows[-45:]
    def push(n,title,desc,kind='line',rows=None,detail='',facts=None):
        nonlocal lastline
        lastline=n
        steps.append(dict(n=n,title=title,desc=desc,kind=kind,rows=rows if rows is not None else snapshot(),stack=labels[:] or ['main'],out=buf.getvalue(),detail=detail))
        if facts:
            steps[-1]['facts'] = facts

    def flush(f):
        if f not in pending: return
        n,before,outpos,called=pending.pop(f)
        raw=lines[n-1].strip()
        here=globs if f is frames[0] else f.f_locals
        after=visible(here)
        diff=[k for k in after if k not in before or after[k]!=before[k]]
        site=origin.sites.get(n,{})
        target=site.get('name')
        if target in after and not site.get('loop'):
            # The target may be unchanged, or a method may also mutate an operand.
            diff=[target]+[key for key in diff if key!=target]
        current=len(steps)
        if (f,n) in branches:
            result=branches.pop((f,n))
            typ=raw.split(' ',1)[0]
            exp=raw[len(typ):].strip().rstrip(':')
            if raw.startswith('while'):
                counts[f,n]=counts.get((f,n),0)+int(result)
                title='Iterasi ke-'+str(counts[f,n]) if result else 'Perulangan selesai'
                reason='Jalankan isi perulangan.' if result else 'Python keluar dari perulangan.'
            else:
                title='Kondisi diperiksa'
                reason='Python menjalankan blok ini.' if result else 'Python melewati blok ini.'
            push(n,title,'Kondisi '+exp+' bernilai '+str(result)+'. '+reason,'branch',
                 facts=origin.facts(f,result=str(result)))
        elif raw.startswith('for '):
            counts[f,n]=counts.get((f,n),0)+1
            name=raw[4:].split(' in ')[0].strip()
            msg=(name+' sekarang bernilai '+after[name]+'.') if name in after else 'Python mengambil nilai berikutnya.'
            facts=origin.facts(f, name=target, result=after.get(target))
            if facts:
                facts['iteration']=counts[f,n]
            push(n,'Iterasi ke-'+str(counts[f,n]),msg+' Isi perulangan dijalankan.','loop',facts=facts)
            if target in after:
                origin.remember(f,current,{target:after[target]})
        elif raw.startswith(('def ','async def ')):
            fn=raw.split('def ',1)[-1].split('(')[0]
            push(n,'Fungsi disiapkan','Python menyimpan definisi '+fn+'(). Isinya baru berjalan saat fungsi dipanggil.','def')
        elif any(t['kind']=='input' for t in origin.active[f]['terms']) and diff:
            push(n,'Masukan diterima','Python menyimpan hasil masukan di variabel '+diff[0]+'.','set',
                 facts=origin.facts(f,name=diff[0],result=after[diff[0]]))
        elif buf.tell()>outpos:
            text=buf.getvalue()[outpos:].rstrip('\n')[:100]
            extra=' Nilai x tetap '+show(globs['x'])+'.' if 'x' in globs and 'angka' in after and 'x' not in diff else ''
            if raw.startswith('print('):
                arg=raw[6:].rsplit(')',1)[0].strip()
                desc='Python menampilkan nilai '+arg+', yaitu '+text+'.' if arg in after else 'Python mencetak '+(text or 'satu baris kosong')+' ke layar.'
            else: desc='Output bertambah saat baris ini dijalankan.'
            push(n,'Output ditampilkan',desc+extra,'print',facts=origin.facts(f,result=text))
        elif diff:
            k=diff[0]
            if k in before:
                desc='Nilai '+k+' berubah dari '+before[k]+' menjadi '+after[k]+'.'
            else: desc='Python menyimpan nilai '+after[k]+' ke dalam variabel '+k+'.'
            if len(diff)>1: desc+=' Variabel lain yang berubah: '+', '.join(diff[1:5])+'.'
            if before.get(k) == after[k]:
                desc='Python menyimpan nilai yang sama di '+k+'.'
            facts=origin.facts(f,name=k,result=after[k])
            if facts and target != k:
                facts.pop('calculation',None)
                facts.pop('op',None)
                facts['mutation']=True
            push(n,'Nilai diperbarui' if k in before else 'Variabel dibuat',desc,'set',facts=facts)
        elif not called and not raw.startswith('return'):
            title,desc='Baris dijalankan','Python menjalankan perintah pada baris '+str(n)+'.'
            if raw.startswith(('import ','from ')): title,desc='Modul dimuat','Python menyiapkan modul untuk digunakan oleh program.'
            elif raw.startswith('break'): title,desc='Perulangan dihentikan','Python keluar dari perulangan saat menemui break.'
            elif raw.startswith('continue'): title,desc='Iterasi dilewati','Python melanjutkan ke iterasi berikutnya.'
            elif raw.startswith('else'): title,desc='Jalur alternatif','Kondisi sebelumnya tidak terpenuhi.'
            push(n,title,desc,facts=origin.facts(f))
        if len(steps) > current:
            origin.remember(f,current,{k:after[k] for k in diff})
        for key in before.keys()-after.keys():
            origin.writes.get(origin.scope(f,key),{}).pop(key,None)
    def trace(f,event,arg):
        nonlocal lastline,failure,failure_facts
        if f.f_code.co_filename!='main.py': return
        if len(steps)>=600 or time.monotonic()>end or len(frames)>40:
            raise Limit('Batas 600 langkah, 40 pemanggilan bertingkat, atau waktu eksekusi tercapai. Coba sederhanakan kodemu.')
        n=max(1,min(f.f_lineno,len(lines)))
        if event=='call':
            if not frames:
                labels.append('main')
            else:
                caller=frames[-1]
                cn=caller.f_lineno
                name=f.f_code.co_name
                args=visible(f.f_locals)
                vals=', '.join(args.values())
                fn=name+'('+vals+')'
                exp=lines[cn-1].strip()
                if caller in pending: pending[caller][3]=True
                if exp.startswith(name+'(') and args:
                    expr=exp[len(name)+1:].rsplit(')',1)[0]
                    text='Python menghitung '+expr+' dan mendapatkan '+vals+'.' if any(c in expr for c in '+-*/') else 'Python membaca '+expr+' dan mendapatkan nilai '+vals+'.'
                else: text='Python menyiapkan pemanggilan '+fn+'.'
                arg_facts=origin.facts(caller)
                if arg_facts:
                    arg_facts.update(function=name, arguments=args)
                push(cn,'Argumen disiapkan',text,'arg',facts=arg_facts)
                labels.append(fn[:100])
            frames.append(f)
            if len(frames)>1:
                desc='Parameter '+', '.join(k+' menerima '+v for k,v in args.items())+'.' if args else 'Python masuk ke fungsi '+name+'().'
                if 'x' in globs and 'angka' in args: desc+=' Nilai x tetap '+show(globs['x'])+'.'
                params=[dict(kind='parameter',token=k,value=v,source=len(steps)-1)
                        for k,v in list(args.items())[:12]]
                push(n,'Fungsi dipanggil',desc,'call',facts=dict(line=n,function=name,operands=params))
                origin.remember(f,len(steps)-1,args)
        elif event=='line':
            if f in errors:
                errors.pop(f)
                pending.pop(f,None)
                failure=None
                failure_facts=None
            if f in pending:
                prev=pending[f][0]
                if lines[prev-1].strip().startswith('for ') and (n<=prev or len(lines[n-1])-len(lines[n-1].lstrip())<=len(lines[prev-1])-len(lines[prev-1].lstrip())):
                    pending.pop(f)
                    counts.pop((f,prev),None)
                    push(prev,'Perulangan selesai','Semua nilai sudah diproses. Python melanjutkan ke baris berikutnya.','loop')
                else: flush(f)
            lastline=n
            before=visible(f.f_locals)
            pending[f]=[n,before,buf.tell(),False]
            origin.start(f,n,before)
        elif event=='exception':
            if f.f_code.co_name!='<module>' or arg[0] is not StopIteration:
                errors[f]=arg[1]
                if failure is None:
                    failure=(n,snapshot(),labels[:])
                    failure_facts=origin.facts(f,error=True)
        elif event=='return':
            if f not in errors:
                if f in pending and lines[pending[f][0]-1].strip().startswith('for '):
                    push(n,'Perulangan selesai','Semua nilai sudah diproses.','loop')
                else: flush(f)
            pending.pop(f,None)
            if len(frames)>1:
                key=labels.pop()
                frames.pop()
                if f not in errors:
                    parent=frames[-1]
                    cn=parent.f_lineno
                    if parent in pending: pending[parent][2]=buf.tell()
                    msg='Kembali ke baris '+str(cn)+'. '+('Nilai yang dikembalikan adalah '+show(arg)+'.' if arg is not None else 'Variabel lokal '+key.split('(')[0]+'() sudah keluar dari scope.')
                    value=show(arg)
                    facts=origin.facts(f,result=value) if lines[n-1].strip().startswith('return') else None
                    if not facts:
                        facts=dict(line=n,result=value,operands=[])
                    facts['function']=f.f_code.co_name
                    push(cn,'Fungsi selesai',msg,'return',facts=facts)
                    if parent in origin.active:
                        origin.active[parent]['returned']=(len(steps)-1,value,f.f_code.co_name)
            origin.leave(f)
        return trace
    try:
        tree=ast.parse(src,'main.py')
        try:
            pseudocode=pseudocode_for_tree(src,tree)
        except Exception:
            # Translation is optional; failure must not prevent execution.
            pass
        origin=ValueTrace(tree,lines,globs,show)
        code=compile(ast.fix_missing_locations(Branches().visit(tree)),'main.py','exec')
        with contextlib.redirect_stdout(buf):
            try:
                sys.settrace(trace)
                exec(code,globs)
            finally: sys.settrace(None)
        push(lastline,'Program selesai','Semua perintah sudah dijalankan. Kamu bisa mengulang atau menelusuri langkah sebelumnya.','done')
    except NeedInput as exc:
        return json.dumps(dict(prompt=str(exc)),ensure_ascii=False)
    except Limit as exc:
        push(lastline,'Batas eksekusi',str(exc),'error')
    except BaseException as exc:
        n=lastline
        rows=None
        if failure: n,rows,labels=failure
        if isinstance(exc,SyntaxError): n=max(1,min(exc.lineno or 1,len(lines)))
        name=type(exc).__name__
        desc={'ZeroDivisionError':'Pembaginya bernilai nol. Periksa nilai pembagi sebelum melakukan pembagian.',
        'NameError':'Python belum menemukan nama ini. Cek ejaan dan di mana variabel didefinisikan.',
        'IndexError':'Posisi yang diminta berada di luar rentang data.',
        'SyntaxError':'Python tidak bisa membaca susunan kode ini. Periksa tanda baca dan kurung.',
        'IndentationError':'Periksa jumlah spasi di awal baris ini.',
        'TypeError':'Tipe data atau argumen tidak cocok dengan operasi ini.',
        'KeyError':'Kunci yang diminta tidak ditemukan di dictionary.',
        'ValueError':'Nilai yang diberikan tidak sesuai dengan operasi ini.',
        'ModuleNotFoundError':'Modul ini tidak tersedia di Python versi browser.',
        'RecursionError':'Pemanggilan fungsi terlalu dalam. Periksa kondisi berhentinya.'}.get(name,'Eksekusi berhenti di baris '+str(n)+'. Periksa pesan Python dan langkah sebelumnya.')
        push(n,'Terjadi error',desc,'error',rows,name+': '+str(exc)[:300],facts=failure_facts)
    return json.dumps(dict(steps=steps,pseudocode=pseudocode),ensure_ascii=False)
