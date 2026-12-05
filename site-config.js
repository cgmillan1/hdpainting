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

  /* Real project photos only. Each: { src: 'img/work/kitchen-1.webp', cat: 'interior|exterior|cabinets|commercial|fence', en: 'caption', es: 'leyenda' } */
  gallery: [
    { src: 'img/hero/3-finished-900.webp', cat: 'interior', en: 'Kitchen project', es: 'Proyecto de cocina' }
  ],

  /* Real before/after pairs only: { before: 'img/ba/1-before.webp', after: 'img/ba/1-after.webp', en: '', es: '' } */
  beforeAfter: [
    { before: 'img/hero/2-cabinets-1600.webp', after: 'img/hero/3-finished-1600.webp', en: 'Kitchen: from bare cabinet boxes to finished.', es: 'Cocina: de gabinetes sin terminar a terminada.' }
  ],

  /* Real customer reviews only, copied with permission: { name: 'First L.', text: '...', stars: 5, source: 'Google' } */
  reviews: [],

  /* Optional real hero photo. Until then the site uses the illustrated hero. */
  heroPhoto: null,

  /* true while the hero, before/after and gallery use sample photos. Set false once they are HD Painting's own projects:
     the small "Sample photos" labels disappear. */
  sampleMedia: true
};
