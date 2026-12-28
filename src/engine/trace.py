import ast, sys, io, json, types, contextlib, builtins, reprlib, time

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
    history={}
    def take_input(prompt=''):
        try: value=next(inputs)
        except StopIteration: raise NeedInput(str(prompt)[:250])
        if prompt: print(prompt, value, sep='')
        return value
    def check(n,test):
        result=bool(test)
        branches[n]=result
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
    def push(n,title,desc,kind='line',rows=None,detail=''):
        nonlocal lastline
        lastline=n
        steps.append(dict(n=n,title=title,desc=desc,kind=kind,rows=rows if rows is not None else snapshot(),stack=labels[:] or ['main'],out=buf.getvalue(),detail=detail))
    def flush(f):
        if f not in pending: return
        n,before,outpos,called=pending.pop(f)
        raw=lines[n-1].strip()
        here=globs if f is frames[0] else f.f_locals
        after=visible(here)
        diff=[k for k in after if k not in before or after[k]!=before[k]]
        if n in branches:
            result=branches.pop(n)
            typ=raw.split(' ',1)[0]
            exp=raw[len(typ):].strip().rstrip(':')
            if raw.startswith('while'):
                counts[f,n]=counts.get((f,n),0)+int(result)
                title='Iterasi ke-'+str(counts[f,n]) if result else 'Perulangan selesai'
                reason='Jalankan isi perulangan.' if result else 'Python keluar dari perulangan.'
            else:
                title='Kondisi diperiksa'
                reason='Python menjalankan blok ini.' if result else 'Python melewati blok ini.'
            push(n,title,'Kondisi '+exp+' bernilai '+str(result)+'. '+reason,'branch')
        elif raw.startswith('for '):
            counts[f,n]=counts.get((f,n),0)+1
            name=raw[4:].split(' in ')[0].strip()
            msg=(name+' sekarang bernilai '+after[name]+'.') if name in after else 'Python mengambil nilai berikutnya.'
            push(n,'Iterasi ke-'+str(counts[f,n]),msg+' Isi perulangan dijalankan.','loop')
        elif raw.startswith(('def ','async def ')):
            fn=raw.split('def ',1)[-1].split('(')[0]
            push(n,'Fungsi disiapkan','Python menyimpan definisi '+fn+'(). Isinya baru berjalan saat fungsi dipanggil.','def')
        elif 'input(' in raw and diff:
            push(n,'Masukan diterima','Python menyimpan jawabanmu di variabel '+diff[0]+'.','set')
        elif buf.tell()>outpos:
            text=buf.getvalue()[outpos:].rstrip('\n')[:100]
            extra=' Nilai x tetap '+show(globs['x'])+'.' if 'x' in globs and 'angka' in after and 'x' not in diff else ''
            if raw.startswith('print('):
                arg=raw[6:].rsplit(')',1)[0].strip()
                desc='Python menampilkan nilai '+arg+', yaitu '+text+'.' if arg in after else 'Python mencetak '+(text or 'satu baris kosong')+' ke layar.'
            else: desc='Output bertambah saat baris ini dijalankan.'
            push(n,'Output ditampilkan',desc+extra,'print')
        elif diff:
            k=diff[0]
            if k in before:
                desc='Nilai '+k+' berubah dari '+before[k]+' menjadi '+after[k]+'.'
            else: desc='Python menyimpan nilai '+after[k]+' ke dalam variabel '+k+'.'
            if len(diff)>1: desc+=' Variabel lain yang berubah: '+', '.join(diff[1:5])+'.'
            push(n,'Nilai diperbarui' if k in before else 'Variabel dibuat',desc,'set')
        elif not called and not raw.startswith('return'):
            title,desc='Baris dijalankan','Python menjalankan perintah pada baris '+str(n)+'.'
            if raw.startswith(('import ','from ')): title,desc='Modul dimuat','Python menyiapkan modul untuk digunakan oleh program.'
            elif raw.startswith('break'): title,desc='Perulangan dihentikan','Python keluar dari perulangan saat menemui break.'
            elif raw.startswith('continue'): title,desc='Iterasi dilewati','Python melanjutkan ke iterasi berikutnya.'
            elif raw.startswith('else'): title,desc='Jalur alternatif','Kondisi sebelumnya tidak terpenuhi.'
            push(n,title,desc)
    def trace(f,event,arg):
        nonlocal lastline,failure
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
                push(cn,'Argumen disiapkan',text,'arg')
                labels.append(fn[:100])
            frames.append(f)
            if len(frames)>1:
                desc='Parameter '+', '.join(k+' menerima '+v for k,v in args.items())+'.' if args else 'Python masuk ke fungsi '+name+'().'
                if 'x' in globs and 'angka' in args: desc+=' Nilai x tetap '+show(globs['x'])+'.'
                push(n,'Fungsi dipanggil',desc,'call')
        elif event=='line':
            if f in errors:
                errors.pop(f)
                pending.pop(f,None)
                failure=None
            if f in pending:
                prev=pending[f][0]
                if lines[prev-1].strip().startswith('for ') and (n<=prev or len(lines[n-1])-len(lines[n-1].lstrip())<=len(lines[prev-1])-len(lines[prev-1].lstrip())):
                    pending.pop(f)
                    counts.pop((f,prev),None)
                    push(prev,'Perulangan selesai','Semua nilai sudah diproses. Python melanjutkan ke baris berikutnya.','loop')
                else: flush(f)
            lastline=n
            pending[f]=[n,visible(f.f_locals),buf.tell(),False]
        elif event=='exception':
            if f.f_code.co_name!='<module>' or arg[0] is not StopIteration:
                errors[f]=arg[1]
                if failure is None:
                    failure=(n,snapshot(),labels[:])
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
                    push(cn,'Fungsi selesai',msg,'return')
        return trace
    try:
        code=compile(ast.fix_missing_locations(Branches().visit(ast.parse(src,'main.py'))),'main.py','exec')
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
        push(n,'Terjadi error',desc,'error',rows,name+': '+str(exc)[:300])
    return json.dumps(dict(steps=steps),ensure_ascii=False)
