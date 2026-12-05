/* HD Painting: business information in one place.
   Anything still null is shown on the site as "to be confirmed" so nothing is invented.
   Fill these in once the owner confirms them, then the placeholders disappear. */
window.HD = {
  name: 'HD Painting',
  phone: null,          // e.g. '(801) 555-0123'  (CONFIRM)
  email: null,          // e.g. 'info@hdpainting.com'  (CONFIRM)
  areas: null,          // e.g. ['Utah County', 'Salt Lake County']  (proposed market: Utah, CONFIRM)
  social: { instagram: null, facebook: null, google: null },  // full https links (CONFIRM)
  reviewLink: null,     // Google review link (CONFIRM)

  /* Real projects only. The first one is shown as the featured project; add more and they stack below it.
     Each photo: { src, room: { en, es } }. Wide photos (about 2:1) look best first and fourth. */
  projects: [
    {
      en: { title: 'Home interior project', text: 'Kitchen, entry, living room, bedroom, office and bath, finished in one warm, consistent palette with crisp white trim.' },
      es: { title: 'Proyecto de interiores', text: 'Cocina, entrada, sala, recámara, oficina y baño, terminados en una paleta cálida y uniforme con molduras blancas impecables.' },
      tags: { en: ['Residential', 'Interior', '6 spaces'], es: ['Residencial', 'Interior', '6 espacios'] },
      photos: [
        { src: 'img/work/living.webp', wide: true, room: { en: 'Living room', es: 'Sala' } },
        { src: 'img/work/kitchen.webp', room: { en: 'Kitchen', es: 'Cocina' } },
        { src: 'img/work/bath.webp', room: { en: 'Bathroom', es: 'Baño' } },
        { src: 'img/work/entry.webp', wide: true, room: { en: 'Entry', es: 'Entrada' } },
        { src: 'img/work/office.webp', room: { en: 'Home office', es: 'Oficina' } },
        { src: 'img/work/bedroom.webp', room: { en: 'Bedroom', es: 'Recámara' } }
      ]
    }
  ],

  /* Real before/after pairs only: { before: 'img/ba/1-before.webp', after: 'img/ba/1-after.webp', en: '', es: '' } */
  beforeAfter: [
    { before: 'img/hero/2-cabinets-1600.webp', after: 'img/hero/3-finished-1600.webp', en: 'Kitchen: from bare cabinet boxes to finished.', es: 'Cocina: de gabinetes sin terminar a terminada.' }
  ],

  /* Real customer reviews only, copied with permission: { name: 'First L.', text: '...', stars: 5, source: 'Google' } */
  reviews: [],

  /* Optional real hero photo. Until then the site uses the illustrated hero. */
  heroPhoto: null,

  /* true while the hero and before/after use sample "before" photos (drywall, unfinished cabinets).
     Set false once those are HD Painting's own: the small "Sample photos" labels disappear. Project photos never get the label. */
  sampleMedia: true
};
