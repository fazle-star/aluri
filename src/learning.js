// The worker sends plain values and earlier step numbers. This module only
// formats that record. It never parses, executes, or sends code elsewhere.
export function explainStep(steps, index) {
  const step = steps[index]
  const facts = step?.facts
  if (!facts) return null
  const operands = []
  for (const term of facts.operands) {
    const source = term.source
    const last = Number.isInteger(source) && source >= 0 && source < index ? steps[source] : null
    const origin = last
      ? { index: source, line: last.n, calculation: last.facts?.calculation, kind: last.kind }
      : null
    if (
      !operands.some(
        (t) =>
          t.kind === term.kind &&
          t.token === term.token &&
          t.value === term.value &&
          t.source === term.source,
      )
    ) {
      operands.push({ ...term, origin })
    }
  }
  return { ...facts, operands }
}

export function predictionAt(steps, i) {
  const s = steps[i]
  const previous = steps[i - 1]?.out ?? ''
  return !!s && s.kind === 'print' && s.out.length > previous.length && s.out.startsWith(previous)
}

export function nextPrediction(steps, pos) {
  for (let i = pos + 1; i < steps.length; i++) if (predictionAt(steps, i)) return i
  return -1
}

const hints = {
  '−': 'Kurangi nilai di sebelah kiri tanda minus dengan angka di sebelah kanannya.',
  '×': 'Kalikan kedua nilai. Kerjakan bagian dalam kurung lebih dulu.',
  '+': 'Periksa kedua nilai yang digabungkan oleh tanda tambah.',
  '/': 'Bagi nilai di kiri dengan pembagi di kanan.',
  '//': 'Perhatikan pembagian bulat. Hasilnya dibulatkan ke bawah.',
  '%': 'Perhatikan sisa pembagian kedua bilangan.',
  '**': 'Pangkatkan nilai di kiri dengan nilai di kanan.',
}
export function predictionHints(program, steps, i) {
  const line = program.split('\n')[steps[i].n - 1]?.trim() ?? ''
  const name = /^print\(\s*([a-zA-Z_]\w*)\s*\)$/.exec(line)?.[1]
  const source = explainStep(steps, i)?.operands.find(
    (t) => t.kind === 'name' && t.token === name,
  )?.source
  const previous = explainStep(steps, source)
  const first = name
    ? 'Lihat nama di dalam print(). Python akan menampilkan nilai terakhir yang tersimpan di ' +
      name +
      '.'
    : 'Baca bagian di dalam tanda kurung print(). Apa yang akan terlihat di layar saat bagian itu dijalankan?'
  const second =
    previous?.name === name && hints[previous?.op]
      ? 'Ingat operasi di baris ' + previous.line + '. ' + hints[previous.op]
      : 'Ikuti urutan eksekusinya. Tulis hanya hasil yang akan dicetak pada langkah ini, tanpa nama variabel atau tanda kutip pembungkus.'
  return [first, second]
}

function location(term) {
  const ref = term.origin
  return ref ? 'baris ' + ref.line + ' (langkah ' + (ref.index + 1) + ')' : null
}

export function describeTerm(term, info) {
  const { kind, token, value, origin } = term
  switch (kind) {
    case 'literal':
      return 'Literal yang ditulis langsung di baris ' + info.line + '.'
    case 'input':
      return 'Jawaban yang dimasukkan saat input() dijalankan.'
    case 'lookup':
      return 'Nilai yang dibaca dari ' + token + '.'
    case 'call':
      return 'Hasil pemanggilan ' + token + '.'
    case 'parameter':
      return 'Nilai parameter ' + token + ' saat fungsi dipanggil.'
    default: {
      const label = token === info.name && value === info.old ? 'Nilai lama ' : 'Nilai '
      return (
        label +
        token +
        (origin?.calculation ? ' dari ' + origin.calculation : '') +
        '.' +
        (origin ? '' : ' Baris asal belum bisa dipastikan.')
      )
    }
  }
}

function explainTerm(term, info) {
  const { kind, value, token } = term
  if (kind === 'literal') {
    return (
      token +
      ' ditulis langsung oleh pembuat program di baris ' +
      info.line +
      '. Nilai seperti ini disebut literal. Python membacanya langsung tanpa mencari variabel. Alasan memilih nilai itu tidak bisa dipastikan dari langkah ini.'
    )
  }
  if (kind === 'input')
    return (
      'Nilai ' +
      value +
      ' berasal dari jawaban saat input() di baris ' +
      info.line +
      '. Python menerima masukan sebagai teks sebelum konversi apa pun.'
    )
  if (kind === 'lookup')
    return (
      'Python membaca ' +
      token +
      ' di baris ' +
      info.line +
      ' dan mendapatkan ' +
      value +
      '. Indeks atau kunci di dalam kurung siku menentukan bagian yang dibaca.'
    )
  const place = location(term)
  if (kind === 'call')
    return (
      'Pemanggilan ' +
      token +
      ' menghasilkan ' +
      value +
      '.' +
      (place ? ' Lihat saat pemanggilan ini selesai di ' + place + '.' : '')
    )
  if (kind === 'parameter')
    return (
      'Saat ' +
      info.function +
      ' dipanggil, parameter ' +
      token +
      ' menerima ' +
      value +
      '. Nilai ini berlaku di dalam pemanggilan tersebut.' +
      (place ? ' Argumennya disiapkan di ' + place + '.' : '')
    )
  const intro = token + ' bernilai ' + value + ' saat dibaca.'
  if (!place)
    return intro + ' Rekaman belum cukup untuk memastikan di baris mana nilai tersebut disimpan.'
  const reason =
    term.origin.kind === 'call'
      ? 'Parameter ini menerima nilainya di '
      : term.origin.kind === 'loop'
        ? 'Nilai ini diambil pada iterasi di '
        : 'Nilai ini tersimpan di '
  return (
    intro +
    ' ' +
    reason +
    place +
    (term.origin.calculation ? ', dari ' + term.origin.calculation : '') +
    '.'
  )
}

export function stepSummary(info, step) {
  const { name, old, result, expression, calculation, operands = [] } = info || {}
  const formula = calculation && result !== undefined ? calculation + ' = ' + result + '. ' : ''
  switch (step.kind) {
    case 'set': {
      if (!name || result === undefined) return step.desc
      if (info.mutation)
        return (
          'Setelah baris ' +
          step.n +
          ' berjalan, isi ' +
          name +
          ' menjadi ' +
          result +
          '.' +
          (old !== undefined ? ' Sebelumnya, isinya ' + old + '.' : '')
        )
      const prior = operands.find((t) => t.token === name && t.origin)
      const from = prior
        ? 'Sebelumnya, ' + name + ' bernilai ' + prior.value + ' dari ' + location(prior) + '. '
        : ''
      const action = formula
        ? 'Python menghitung ' + formula
        : expression
          ? 'Python membaca ' + expression + '. '
          : ''
      const ending =
        old === undefined
          ? '.'
          : old === result
            ? '. Nilainya tetap sama.'
            : ', menggantikan ' + old + '.'
      return (
        from +
        action +
        'Tanda ' +
        (info.assignment || '=') +
        ' menyimpan ' +
        result +
        ' di ' +
        name +
        ending
      )
    }
    case 'branch':
      return info
        ? 'Python memeriksa ' +
            (calculation || expression) +
            '. Hasilnya ' +
            result +
            '. ' +
            (result === 'True' ? 'Python masuk ke blok ini.' : 'Python melewati blok ini.')
        : step.desc
    case 'loop':
      return info?.iteration && name && result !== undefined
        ? 'Pada iterasi ke-' +
            info.iteration +
            ', Python mengambil nilai berikutnya dari ' +
            expression +
            ' dan menyimpan ' +
            result +
            ' di ' +
            name +
            '.' +
            (old !== undefined ? ' Sebelumnya ' + name + ' bernilai ' + old + '.' : '')
        : step.desc
    case 'print':
      return info && result !== undefined
        ? 'Baris ' +
            step.n +
            ' menjalankan ' +
            expression +
            '. ' +
            (result
              ? 'Teks yang ditambahkan ke Output adalah ' + result + '.'
              : 'Python mencetak baris kosong.')
        : step.desc
    case 'return':
      return info
        ? 'Fungsi ' +
            info.function +
            ' selesai di baris ' +
            info.line +
            '. ' +
            formula +
            'Nilai ' +
            result +
            ' dikembalikan ke pemanggil di baris ' +
            step.n +
            '.'
        : step.desc
    case 'arg': {
      const values = Object.entries(info?.arguments || {})
        .map(([key, val]) => key + ' = ' + val)
        .join(', ')
      return values
        ? 'Python menyiapkan ' +
            info.function +
            '() di baris ' +
            step.n +
            '. Nilai untuk pemanggilan ini adalah ' +
            values +
            '.'
        : step.desc
    }
    case 'error':
      return (step.detail?.split(':')[0] || step.title) + ' di baris ' + step.n + '. ' + step.desc
    default:
      return step.desc
  }
}

function mainQuestion(info, step) {
  const name = info?.name
  switch (step.kind) {
    case 'set':
      return !name
        ? 'Nilai mana yang berubah?'
        : info.old === undefined
          ? 'Bagaimana nilai ' + name + ' didapat?'
          : info.old === info.result
            ? 'Kenapa ' + name + ' tetap sama?'
            : 'Kenapa ' + name + ' berubah?'
    case 'branch':
      return info
        ? 'Kenapa kondisi ini bernilai ' + info.result + '?'
        : 'Jalur mana yang dijalankan?'
    case 'loop':
      return info?.iteration
        ? 'Apa yang terjadi di iterasi ke-' + info.iteration + '?'
        : 'Kenapa perulangannya selesai?'
    case 'call':
      return 'Apa yang diterima ' + (info?.function || 'fungsi ini') + '()?'
    case 'return':
      return 'Apa yang dikembalikan ' + (info?.function || 'fungsi ini') + '()?'
    case 'arg':
      return 'Bagaimana argumen disiapkan?'
    case 'print':
      return 'Kenapa output ini muncul?'
    case 'error':
      return 'Kenapa program berhenti di baris ' + step.n + '?'
    case 'def':
      return 'Kapan isi fungsi dijalankan?'
    case 'done':
      return 'Apa yang terjadi setelah langkah terakhir?'
    default:
      return 'Apa yang terjadi di langkah ini?'
  }
}

export function questionsFor(info, step, nextLine) {
  const topics = new Map()
  const terms = info?.operands ?? []
  const primary = mainQuestion(info, step)
  const answer = stepSummary(info, step)
  const addTerm = (term) => {
    const label = {
      literal: term.value + ' dari mana?',
      input: 'Dari mana nilai input()?',
      lookup: 'Bagaimana ' + term.token + ' dibaca?',
      call: 'Apa hasil ' + term.token + '?',
      parameter: 'Dari mana parameter ' + term.token + '?',
      name: 'Dari mana nilai ' + term.token + '?',
    }[term.kind]
    if (label && !topics.has(label)) topics.set(label, explainTerm(term, info))
  }
  if (step.kind === 'set' && !info?.mutation) {
    const literal = terms.find((t) => t.kind === 'literal')
    if (literal) addTerm(literal)
  }
  topics.set(primary, answer)
  for (const t of terms) addTerm(t)
  if (!step.out && step.kind !== 'error') {
    const reason =
      step.kind === 'set'
        ? 'Menyimpan nilai ke variabel tidak otomatis mencetaknya. '
        : 'Belum ada teks yang dicetak dalam rekaman ini. '
    topics.set(
      'Kenapa output masih kosong?',
      reason +
        (nextLine
          ? 'Output baru terisi saat perintah cetak di baris ' + nextLine + ' dijalankan.'
          : 'Tidak ada langkah cetak berikutnya yang terekam.'),
    )
  }
  if (nextLine)
    topics.set(
      'Kapan prediksi muncul?',
      'Jika Mode Prediksi aktif, aluri berhenti tepat sebelum perintah cetak di baris ' +
        nextLine +
        '. Gunakan Lanjut atau Putar untuk mencapai soal. Jawab atau lewati untuk melihat outputnya.',
    )
  return [...topics]
}

// Find a relevant recorded explanation locally. A miss must not invent an answer.
export function matchQuestion(questions, query) {
  const words = (s) => s.toLowerCase().match(/[\p{L}\p{N}_]+/gu) ?? []
  const tokens = words(query).filter(
    (t) =>
      ![
        'apa',
        'kenapa',
        'mengapa',
        'kok',
        'gimana',
        'bagaimana',
        'ini',
        'itu',
        'di',
        'dari',
        'mana',
        'nilai',
        'yang',
        'ya',
        'sih',
        'asal',
        'asalnya',
        'angka',
      ].includes(t),
  )
  if (!tokens.length) return -1
  return questions.findIndex(([q]) => {
    const list = words(q)
    return tokens.every((t) => list.includes(t))
  })
}
