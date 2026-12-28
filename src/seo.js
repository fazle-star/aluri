// Vite builds each page with these tags. The live editor reuses them on tab changes.
const home = 'https://aluri.web.id/'
const site = {
  '@type': 'WebSite',
  '@id': home + '#website',
  name: 'aluri',
  url: home,
  inLanguage: 'id',
}

export function pageHead(guide) {
  const url = guide ? home + 'panduan/' : home
  const title = guide
    ? 'Panduan aluri — Cara Menelusuri Kode Python'
    : 'aluri — Visualisasi Kode Python Langkah demi Langkah'
  const description = guide
    ? 'Ikuti contoh menghitung harga dua porsi makanan. Pelajari cara menjalankan kode di aluri, membaca nilai variabel, dan menebak hasil print().'
    : 'Telusuri kode Python baris demi baris di aluri. Amati perubahan variabel, ikuti pemanggilan fungsi, dan tebak output langsung di browser.'
  const page = {
    '@type': guide ? 'WebPage' : 'WebApplication',
    name: guide ? 'Panduan aluri' : 'aluri',
    url,
    description,
    inLanguage: 'id',
    isPartOf: { '@id': site['@id'] },
    ...(guide ? {} : { applicationCategory: 'EducationalApplication', operatingSystem: 'Any' }),
  }
  const schema = JSON.stringify({ '@context': 'https://schema.org', '@graph': [site, page] })
  return { title, url, description, schema }
}

export function updateHead(guide) {
  const { title, url, description, schema } = pageHead(guide)
  document.title = title
  document.querySelector('link[rel="canonical"]').href = url
  document.querySelector('meta[name="description"]').content = description
  document.querySelector('meta[property="og:title"]').content = title
  document.querySelector('meta[property="og:description"]').content = description
  document.querySelector('meta[property="og:url"]').content = url
  document.getElementById('site-schema').textContent = schema
}
