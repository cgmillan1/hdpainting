"""Build index.html (English) and es.html (Spanish) for HD Painting from one template."""
import json, os, html

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'site')
BASE = 'https://cgmillan1.github.io/hdpainting/'  # change when the real domain is ready

S = {
 'en': dict(
  title='HD Painting | Interior & Exterior Painting in Utah',
  desc='HD Painting: professional interior, exterior and cabinet painting for homes and businesses in Utah. Request a free estimate.',
  skip='Skip to content', nHome='Home', nServ='Services', nWork='Our Work', nAbout='About Us', nContact='Contact', nCta='Get a Free Estimate', other='Español', otherHref='es.html', menu='Menu',
  eyebrow='Residential & commercial painting',
  h1a='Beautiful Spaces.', h1b='Exceptional Finishes.',
  lead='Transform your home with professional painting and exceptional attention to detail.',
  cta1='Get a Free Estimate', cta2='View Our Work',
  heroNote='Sample photos', stg=('Drywall','Cabinets','Finished'), replay='Replay the transformation', skipIntro='Skip intro',
  servEy='What we do', servH='Painting services', servP='From one room to the whole exterior, every job gets the same careful prep and clean finish.',
  svc=[('interior','Interior Painting','Walls, ceilings, trim and doors with clean lines and low-mess prep.'),
       ('exterior','Exterior Painting','Siding, trim, soffits and fascia, prepped and protected for Utah weather.'),
       ('cabinets','Cabinet Painting','Refresh kitchen and bath cabinets with a smooth, durable finish.'),
       ('commercial','Commercial Painting','Offices, retail and rentals, scheduled around your business.'),
       ('fence','Fence & Deck Staining','Stain and seal fences and decks so the wood looks good longer.'),
       ('drywall','Drywall Repair','Patch holes, cracks and dings so the paint goes on flawless.')],
  svcQuote='Request this service',
  baEy='Before & after', baH='See the difference', baP='Drag the handle to compare.',
  baBefore='Before', baAfter='After', baRange='Compare before and after',
  baNote='Sample photos. Real HD Painting projects will appear here.',
  whyEy='Why HD Painting', whyH='Precision in every stroke',
  why=[('detail','Attention to detail','Careful prep, sharp lines and a final walkthrough before we call it done.'),
       ('talk','Clear communication','You know the schedule, the colors and the next step at every stage.'),
       ('quality','Quality workmanship','Proper surface prep and quality products for a finish that lasts.'),
       ('home','Respect for your home','Floors and furniture covered, work areas cleaned up every day.')],
  galEy='Our work', galH='Featured project', galAll='All', viewAll='View all photos', ctaTileH='Your home could be next', ctaTileP='Tell us about your project.', lbClose='Close', lbPrev='Previous photo', lbNext='Next photo', photos='photos',
  cats=[('interior','Interior'),('exterior','Exterior'),('cabinets','Cabinets'),('commercial','Commercial'),('fence','Fence & Deck')],
  galEmpty='Project photo coming soon',
  procEy='How it works', procH='Our process',
  proc=[('Estimate request','Tell us about your project online or by phone.'),
        ('Consultation','We visit, measure, talk colors and give you a clear estimate.'),
        ('Preparation','We protect your space, then clean, patch, sand and prime.'),
        ('Painting','Even coats, clean lines and a tidy site every day.'),
        ('Final walkthrough','We review every detail with you before we finish.')],
  revEy='Reviews', revH='What our customers say',
  revEmpty='Reviews from real HD Painting customers will appear here.', revWrite='Leave a review',
  aboutEy='About us', aboutH='A painting company built on care and detail',
  aboutP='HD Painting helps homeowners, property managers and contractors get a clean, lasting finish. We keep you informed, respect your home and treat every wall like it matters.',
  aboutTbc='Company story, years in business and team details: to be confirmed with the owner.',
  estEy='Free estimate', estH='Get your free estimate',
  estP='Tell us about your project. We will contact you to schedule a visit.',
  fName='Full name', fPhone='Phone', fEmail='Email', fAddr='Project address', fSvc='Service', fSvcPick='Choose a service', fMsg='Describe your project', fMsgPh='Rooms, approximate size, colors, timeline...', fPics='Add photos (optional, up to 5)', fSend='Send my request', fOr='Phone or email is required.',
  sOther='Other',
  ftServ='Services', ftNav='Explore', ftContact='Contact', ftAreas='Service areas', ftFollow='Follow us', ftTeam='Team login', ftPriv='Privacy', ftTerms='Terms', ftRights='All rights reserved.',
  tbc='To be confirmed', privHref='privacy.html', termsHref='terms.html', sticky='Free Estimate',
 ),
 'es': dict(
  title='HD Painting | Pintura interior y exterior en Utah',
  desc='HD Painting: pintura profesional de interiores, exteriores y gabinetes para casas y negocios en Utah. Pida un presupuesto gratis.',
  skip='Ir al contenido', nHome='Inicio', nServ='Servicios', nWork='Nuestro trabajo', nAbout='Nosotros', nContact='Contacto', nCta='Presupuesto gratis', other='English', otherHref='./', menu='Menú',
  eyebrow='Pintura residencial y comercial',
  h1a='Espacios hermosos.', h1b='Acabados excepcionales.',
  lead='Transforme su hogar con pintura profesional y una atención excepcional al detalle.',
  cta1='Pida un presupuesto gratis', cta2='Vea nuestro trabajo',
  heroNote='Fotos de muestra', stg=('Drywall','Gabinetes','Terminado'), replay='Ver la transformación otra vez', skipIntro='Saltar intro',
  servEy='Lo que hacemos', servH='Servicios de pintura', servP='Desde un cuarto hasta todo el exterior, cada trabajo recibe la misma preparación cuidadosa y un acabado limpio.',
  svc=[('interior','Pintura interior','Paredes, techos, molduras y puertas con líneas limpias y sin desorden.'),
       ('exterior','Pintura exterior','Siding, molduras, aleros y fascias, preparados y protegidos para el clima de Utah.'),
       ('cabinets','Pintura de gabinetes','Renueve los gabinetes de cocina y baño con un acabado liso y duradero.'),
       ('commercial','Pintura comercial','Oficinas, locales y rentas, en horarios que se ajustan a su negocio.'),
       ('fence','Cercas y decks','Tinte y sellador para cercas y decks, para que la madera luzca bien por más tiempo.'),
       ('drywall','Reparación de drywall','Resanamos hoyos, grietas y golpes para que la pintura quede perfecta.')],
  svcQuote='Pedir este servicio',
  baEy='Antes y después', baH='Vea la diferencia', baP='Arrastre el control para comparar.',
  baBefore='Antes', baAfter='Después', baRange='Comparar antes y después',
  baNote='Fotos de muestra. Aquí aparecerán proyectos reales de HD Painting.',
  whyEy='Por qué HD Painting', whyH='Precisión en cada pincelada',
  why=[('detail','Atención al detalle','Preparación cuidadosa, líneas precisas y una revisión final antes de terminar.'),
       ('talk','Comunicación clara','Usted sabe el horario, los colores y el siguiente paso en cada etapa.'),
       ('quality','Trabajo de calidad','Buena preparación de superficies y productos de calidad para un acabado que dura.'),
       ('home','Respeto por su hogar','Pisos y muebles cubiertos, y el área de trabajo limpia cada día.')],
  galEy='Nuestro trabajo', galH='Proyecto destacado', galAll='Todos', viewAll='Ver todas las fotos', ctaTileH='Su casa puede ser la siguiente', ctaTileP='Cuéntenos de su proyecto.', lbClose='Cerrar', lbPrev='Foto anterior', lbNext='Foto siguiente', photos='fotos',
  cats=[('interior','Interior'),('exterior','Exterior'),('cabinets','Gabinetes'),('commercial','Comercial'),('fence','Cercas y decks')],
  galEmpty='Foto del proyecto próximamente',
  procEy='Cómo trabajamos', procH='Nuestro proceso',
  proc=[('Solicitud de presupuesto','Cuéntenos de su proyecto en línea o por teléfono.'),
        ('Consulta','Lo visitamos, medimos, hablamos de colores y le damos un presupuesto claro.'),
        ('Preparación','Protegemos su espacio, luego limpiamos, resanamos, lijamos y aplicamos primer.'),
        ('Pintura','Capas parejas, líneas limpias y el área ordenada cada día.'),
        ('Revisión final','Revisamos cada detalle con usted antes de terminar.')],
  revEy='Reseñas', revH='Lo que dicen nuestros clientes',
  revEmpty='Aquí aparecerán reseñas de clientes reales de HD Painting.', revWrite='Deje una reseña',
  aboutEy='Nosotros', aboutH='Una empresa de pintura hecha con cuidado y detalle',
  aboutP='HD Painting ayuda a dueños de casa, administradores de propiedades y contratistas a lograr un acabado limpio y duradero. Lo mantenemos informado, respetamos su hogar y tratamos cada pared como si importara.',
  aboutTbc='Historia de la empresa, años de experiencia y equipo: por confirmar con el dueño.',
  estEy='Presupuesto gratis', estH='Pida su presupuesto gratis',
  estP='Cuéntenos de su proyecto. Lo contactaremos para agendar una visita.',
  fName='Nombre completo', fPhone='Teléfono', fEmail='Correo', fAddr='Dirección del proyecto', fSvc='Servicio', fSvcPick='Elija un servicio', fMsg='Describa su proyecto', fMsgPh='Cuartos, tamaño aproximado, colores, fechas...', fPics='Agregar fotos (opcional, hasta 5)', fSend='Enviar mi solicitud', fOr='Se necesita teléfono o correo.',
  sOther='Otro',
  ftServ='Servicios', ftNav='Explorar', ftContact='Contacto', ftAreas='Áreas de servicio', ftFollow='Síganos', ftTeam='Acceso del equipo', ftPriv='Privacidad', ftTerms='Términos', ftRights='Todos los derechos reservados.',
  tbc='Por confirmar', privHref='privacidad.html', termsHref='terminos.html', sticky='Presupuesto gratis',
 )}

ICONS = {
 'interior': '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><rect x="10" y="14" width="4" height="6"/>',
 'exterior': '<rect x="4" y="3" width="13" height="6" rx="2"/><path d="M17 6h2a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-7v3"/><rect x="10" y="14" width="4" height="7" rx="1"/>',
 'cabinets': '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 3v18M9 10v3M15 10v3"/>',
 'commercial': '<rect x="5" y="3" width="10" height="18"/><path d="M15 9h4v12H5M8 7h1M11 7h1M8 11h1M11 11h1M8 15h1M11 15h1"/>',
 'fence': '<path d="M4 21V7l2-3 2 3v14M10 21V7l2-3 2 3v14M16 21V7l2-3 2 3v14M2 11h20M2 17h20"/>',
 'drywall': '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="m9 9 2 3-2 3M15 8l-2 4 2 4"/>',
 'detail': '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M8.5 11l2 2 3.5-4"/>',
 'talk': '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/><path d="M8 11h8M8 14h5"/>',
 'quality': '<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
 'home': '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M12 19s-3.5-2-3.5-4.2A1.8 1.8 0 0 1 12 14a1.8 1.8 0 0 1 3.5.8C15.5 17 12 19 12 19Z"/>',
}
def icon(k, cls='ic'): return f'<svg class="{cls}" viewBox="0 0 24 24" aria-hidden="true">{ICONS[k]}</svg>'

def hero_svg():
    """Sunset over the mountains and a house that gets painted (before layer is primer gray)."""
    def house(p):  # p: palette dict
        return f'''
      <path d="M980 560 L1180 400 L1380 560 Z" fill="{p['roof']}"/>
      <rect x="1010" y="555" width="340" height="215" fill="{p['wall']}"/>
      <path d="M1010 585h340M1010 615h340M1010 645h340M1010 675h340M1010 705h340M1010 735h340" stroke="{p['line']}" stroke-width="2"/>
      <path d="M965 568 L1180 395 L1395 568" fill="none" stroke="{p['trim']}" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/>
      <rect x="1155" y="470" width="50" height="50" fill="{p['glass']}" stroke="{p['trim']}" stroke-width="7"/>
      <path d="M1180 470v50M1155 495h50" stroke="{p['trim']}" stroke-width="4"/>
      <rect x="1040" y="600" width="90" height="80" fill="{p['glass']}" stroke="{p['trim']}" stroke-width="8"/>
      <path d="M1085 600v80" stroke="{p['trim']}" stroke-width="4"/>
      <rect x="1230" y="600" width="90" height="80" fill="{p['glass']}" stroke="{p['trim']}" stroke-width="8"/>
      <path d="M1275 600v80" stroke="{p['trim']}" stroke-width="4"/>
      <rect x="1148" y="640" width="64" height="130" rx="3" fill="{p['door']}" stroke="{p['trim']}" stroke-width="8"/>
      <circle cx="1198" cy="708" r="4" fill="{p['trim']}"/>
      <rect x="1350" y="610" width="190" height="160" fill="{p['wall']}"/>
      <path d="M1340 615 L1440 560 L1550 615" fill="{p['roof']}" stroke="{p['trim']}" stroke-width="10" stroke-linejoin="round"/>
      <rect x="1375" y="650" width="140" height="120" fill="{p['garage']}" stroke="{p['trim']}" stroke-width="8"/>
      <path d="M1375 680h140M1375 710h140M1375 740h140" stroke="{p['trim']}" stroke-width="3" opacity=".7"/>'''
    after = dict(roof='#0F2B4A', wall='#24649A', line='#1E5585', trim='#FFFFFF', glass='#FFD58A', door='#F58232', garage='#F2F4F7')
    before = dict(roof='#3C4652', wall='#A8A59C', line='#97948B', trim='#C9C5BB', glass='#7E8790', door='#8E8A81', garage='#B4B1A8')
    return f'''<svg class="heroArt" viewBox="0 0 1600 830" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#081B30"/><stop offset=".28" stop-color="#15385E"/>
        <stop offset=".46" stop-color="#2F6FA6"/><stop offset=".6" stop-color="#F58232"/><stop offset=".72" stop-color="#FFBE45"/>
      </linearGradient>
      <clipPath id="paintClip"><rect id="paintRect" x="940" y="380" width="0" height="420"/></clipPath>
    </defs>
    <rect width="1600" height="900" fill="url(#hsky)"/>
    <circle cx="1210" cy="640" r="120" fill="#FFBE45" opacity=".35"/>
    <path d="M0 720 L180 520 L300 610 L470 430 L640 640 L760 560 L900 690 L1040 470 L1200 600 L1330 500 L1600 700 L1600 900 L0 900 Z" fill="#2B5D8C" opacity=".55"/>
    <path d="M-20 760 L240 560 L360 650 L560 470 L760 700 L900 620 L1120 760 L1300 560 L1460 680 L1620 600 L1620 900 L-20 900 Z" fill="#163E66"/>
    <path d="M560 470 L612 520 L590 515 L566 540 L545 518 L520 506 Z M1300 560 L1338 596 L1320 593 L1302 610 L1286 596 L1268 590 Z" fill="#fff" opacity=".85"/>
    <path d="M0 800 L20 760 L36 790 L56 740 L76 790 L96 755 L116 800 L760 800 L780 750 L800 790 L822 735 L846 790 L866 760 L890 800 L1600 800 L1600 900 L0 900 Z" fill="#0B2440"/>
    <rect y="768" width="1600" height="132" fill="#0A1F36"/>
    <g class="before">{house(before)}</g>
    <g class="after" clip-path="url(#paintClip)">{house(after)}</g>
    <g class="roller" id="roller" transform="translate(940 0)">
      <rect x="-9" y="380" width="18" height="400" rx="9" fill="#F58232"/>
      <rect x="-3" y="360" width="6" height="30" fill="#FFBE45"/>
    </g>
    <rect y="768" width="1600" height="6" fill="#F58232" opacity=".9"/>
  </svg>'''

def room_svg(state):
    """Interior wall for the before/after slider (illustration)."""
    if state == 'before':
        wall, trim, floor, extra = '#CDBF9F', '#D9CDB0', '#8C7458', '''
        <path d="M150 210 q30 -8 55 6 M520 160 l40 30 M600 300 q20 10 45 0" stroke="#A8996F" stroke-width="5" fill="none" opacity=".7"/>
        <rect x="610" y="190" width="70" height="46" fill="#BFB08C" opacity=".8"/>
        <circle cx="200" cy="320" r="10" fill="#9E8F68" opacity=".6"/><circle cx="460" cy="120" r="7" fill="#9E8F68" opacity=".6"/>'''
    else:
        wall, trim, floor, extra = '#1E4E7A', '#FFFFFF', '#8C7458', '''
        <rect x="560" y="120" width="140" height="95" rx="4" fill="#F7F8FA" stroke="#FFBE45" stroke-width="6"/>
        <path d="M572 200 l40 -45 30 32 18 -18 28 31 Z" fill="#24649A"/>
        <rect x="120" y="300" width="18" height="90" rx="6" fill="#F58232"/><circle cx="129" cy="285" r="34" fill="#3F7D4A"/>'''
    return f'''<svg viewBox="0 0 800 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="800" height="480" fill="{wall}"/>{extra}
      <rect x="260" y="80" width="230" height="250" fill="#BFD7EA" stroke="{trim}" stroke-width="16"/>
      <path d="M375 80v250M260 205h230" stroke="{trim}" stroke-width="9"/>
      <rect x="240" y="330" width="270" height="18" fill="{trim}"/>
      <rect y="392" width="800" height="22" fill="{trim}"/>
      <rect y="414" width="800" height="66" fill="{floor}"/>
    </svg>'''

def intro_svg():
    v = open(os.path.join(OUT, 'brand', 'hd-emblem.svg')).read()
    v = v.replace('<?xml version="1.0"?>', '')
    for a, b in (('id="sky"', 'id="isky"'), ('url(#sky)', 'url(#isky)'), ('id="stroke"', 'id="istroke"'), ('url(#stroke)', 'url(#istroke)'), ('id="c"', 'id="ic"'), ('url(#c)', 'url(#ic)')):
        v = v.replace(a, b)
    v = v.replace('role="img" aria-label="HD Painting"', 'aria-hidden="true" focusable="false"').replace('<title>HD Painting</title>', '')
    v = v.replace('<circle cx="120" cy="120" r="116"', '<circle class="iDisc" cx="120" cy="120" r="116"', 1)
    v = v.replace('<circle cx="120" cy="120" r="108" fill="none"', '<circle class="iRing" pathLength="1" cx="120" cy="120" r="108" fill="none"', 1)
    v = v.replace('<g clip-path="url(#ic)">', '<g class="iScene"><g clip-path="url(#ic)">', 1)
    k = v.index('</g>', v.index('class="iScene"')); v = v[:k] + '</g></g>' + v[k + 4:]
    v = v.replace('<path d="M74 120', '<g class="iHouse"><path d="M74 120', 1)
    i = v.index('<path d="', v.index('stroke-width="1.8"/>')) ; v = v[:i] + '</g><g class="iWord">' + v[i:]
    j = v.rindex('<path d="M70 214'); v = v[:j] + '</g><g class="iBrush">' + v[j:]
    v = v.replace('</svg>', '</g></svg>')
    return v

def page(lang):
    s = S[lang]; e = html.escape
    other_lang = 'es' if lang == 'en' else 'en'
    url = BASE + ('' if lang == 'en' else 'es.html')
    svc_cards = ''.join(f'''
        <li class="svc rv"><span class="icw">{icon(k)}</span><h3>{e(t)}</h3><p>{e(d)}</p>
          <a class="more" href="#estimate" data-svc="{k}">{e(s['svcQuote'])} <span aria-hidden="true">&rarr;</span></a></li>''' for k, t, d in s['svc'])
    why_cards = ''.join(f'<li class="rv"><span class="icw sm">{icon(k)}</span><div><h3>{e(t)}</h3><p>{e(d)}</p></div></li>' for k, t, d in s['why'])
    chips = f'<button type="button" class="chip" aria-pressed="true" data-cat="all">{e(s["galAll"])}</button>' + ''.join(
        f'<button type="button" class="chip" aria-pressed="false" data-cat="{k}">{e(v)}</button>' for k, v in s['cats'])
    steps = ''.join(f'<li class="rv"><span class="num">{i+1}</span><h3>{e(t)}</h3><p>{e(d)}</p></li>' for i, (t, d) in enumerate(s['proc']))
    svc_opts = ''.join(f'<option value="{k}">{e(t)}</option>' for k, t, _ in s['svc']) + f'<option value="other">{e(s["sOther"])}</option>'
    foot_svc = ''.join(f'<li><a href="#services">{e(t)}</a></li>' for _, t, _ in s['svc'])
    ld = {"@context": "https://schema.org", "@type": "HousePainter", "name": "HD Painting", "url": BASE,
          "logo": BASE + "brand/hd-emblem-512.png", "image": BASE + "brand/hd-emblem-512.png",
          "slogan": "Precision in Every Stroke", "areaServed": {"@type": "State", "name": "Utah"},
          "knowsLanguage": ["en", "es"],
          "makesOffer": [{"@type": "Offer", "itemOffered": {"@type": "Service", "name": t}} for _, t, _ in S['en']['svc']]}
    strings = {k: s[k] for k in ('viewAll', 'ctaTileH', 'ctaTileP', 'photos', 'nCta', 'heroNote', 'tbc', 'galEmpty', 'baBefore', 'baAfter', 'fName', 'fOr', 'revEmpty')}
    return f'''<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(s['title'])}</title>
<meta name="description" content="{e(s['desc'])}">
<meta name="theme-color" content="#081B30">
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="en" href="{BASE}">
<link rel="alternate" hreflang="es" href="{BASE}es.html">
<link rel="alternate" hreflang="x-default" href="{BASE}">
<meta property="og:type" content="website">
<meta property="og:title" content="{e(s['title'])}">
<meta property="og:description" content="{e(s['desc'])}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}brand/hd-emblem-512.png">
<meta property="og:locale" content="{'en_US' if lang == 'en' else 'es_US'}">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="preload" href="fonts/montserrat-latin-800-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="fonts/hd.css?v=1">
<link rel="stylesheet" href="site.css?v=3">
<link rel="preload" as="image" href="img/hero/1-drywall-1600.webp" imagesrcset="img/hero/1-drywall-900.webp 900w, img/hero/1-drywall-1600.webp 1600w" imagesizes="100vw">
<script>try{{var d=document.documentElement;if(/[?&]nointro/.test(location.search)||sessionStorage.getItem('hdIntro')||matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('noIntro');sessionStorage.setItem('hdIntro','1')}}catch(e){{}}</script>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head>
<body>
<div class="intro" id="intro" title="{e(s['skipIntro'])}">{intro_svg()}</div>
<a class="skip" href="#main">{e(s['skip'])}</a>
<header class="nav clear" id="top">
  <div class="wrap navIn">
    <a class="logo" href="{'./' if lang == 'en' else 'es.html'}" aria-label="HD Painting, {e(s['nHome'])}"><img class="lgDark" src="brand/hd-logo-horizontal.svg" alt="HD Painting" width="250" height="44"><img class="lgLight" src="brand/hd-logo-horizontal-white.svg" alt="" width="250" height="44"></a>
    <nav id="navLinks" aria-label="Main">
      <a href="#top">{e(s['nHome'])}</a><a href="#services">{e(s['nServ'])}</a><a href="#projects">{e(s['nWork'])}</a><a href="#about">{e(s['nAbout'])}</a><a href="#contact">{e(s['nContact'])}</a>
      <a class="lang" href="{s['otherHref']}" hreflang="{other_lang}" lang="{other_lang}">{e(s['other'])}</a>
    </nav>
    <a class="btn cta navCta" href="#estimate">{e(s['nCta'])}</a>
    <button class="burger" type="button" aria-expanded="false" aria-controls="navLinks" aria-label="{e(s['menu'])}"><span></span><span></span><span></span></button>
  </div>
</header>
<main id="main">

<section class="hero" aria-labelledby="heroH">
  <div class="heroBg" id="heroBg">
    <div class="heroDrift" id="heroDrift">
      <div class="stage s1"><img src="img/hero/1-drywall-1600.webp" srcset="img/hero/1-drywall-900.webp 900w, img/hero/1-drywall-1600.webp 1600w" sizes="100vw" alt="" fetchpriority="high"></div>
      <div class="stage s2"><img src="img/hero/2-cabinets-1600.webp" srcset="img/hero/2-cabinets-900.webp 900w, img/hero/2-cabinets-1600.webp 1600w" sizes="100vw" alt="" decoding="async"></div>
      <div class="stage s3"><img src="img/hero/3-finished-1600.webp" srcset="img/hero/3-finished-900.webp 900w, img/hero/3-finished-1600.webp 1600w" sizes="100vw" alt="" decoding="async"></div>
    </div>
    <div class="roller" id="roller" aria-hidden="true"></div>
  </div>
  <div class="heroShade" aria-hidden="true"></div>
  <div class="wrap heroIn">
    <p class="eyebrow light">{e(s['eyebrow'])}</p>
    <h1 id="heroH"><span>{e(s['h1a'])}</span> <span class="hl">{e(s['h1b'])}</span></h1>
    <p class="lead">{e(s['lead'])}</p>
    <div class="ctas"><a class="btn cta lg glow" href="#estimate">{e(s['cta1'])}</a><a class="btn ghost lg" href="#projects">{e(s['cta2'])}</a></div>
  </div>
  <div class="heroFoot wrap">
    <ol class="stages" id="stages" aria-hidden="true"><li class="on">{e(s['stg'][0])}</li><li>{e(s['stg'][1])}</li><li>{e(s['stg'][2])}</li></ol>
    <button class="replay" id="replay" type="button" aria-label="{e(s['replay'])}" title="{e(s['replay'])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg></button>
    <span class="artNote" id="artNote">{e(s['heroNote'])}</span>
  </div>
</section>

<section class="sec" id="services" aria-labelledby="servH">
  <div class="wrap">
    <div class="head rv"><p class="eyebrow">{e(s['servEy'])}</p><h2 id="servH">{e(s['servH'])}</h2><p>{e(s['servP'])}</p></div>
    <ul class="svcGrid">{svc_cards}
    </ul>
  </div>
</section>

<section class="sec alt" id="work" aria-labelledby="baH">
  <div class="wrap baWrap">
    <div class="head rv"><p class="eyebrow">{e(s['baEy'])}</p><h2 id="baH">{e(s['baH'])}</h2><p>{e(s['baP'])}</p></div>
    <div class="ba rv" id="ba" style="--x:50%">
      <div class="baLayer baBefore" id="baB">{room_svg('before')}</div>
      <div class="baLayer baAfter" id="baA">{room_svg('after')}</div>
      <span class="baTag l">{e(s['baBefore'])}</span><span class="baTag r">{e(s['baAfter'])}</span>
      <div class="baHandle" aria-hidden="true"><span></span></div>
      <input type="range" min="0" max="100" value="50" aria-label="{e(s['baRange'])}" id="baRange">
    </div>
    <p class="note" id="baNote">{e(s['baNote'])}</p>
  </div>
</section>

<section class="sec" aria-labelledby="whyH">
  <div class="wrap whyWrap">
    <div class="head rv"><p class="eyebrow">{e(s['whyEy'])}</p><h2 id="whyH">{e(s['whyH'])}</h2></div>
    <ul class="why">{why_cards}</ul>
  </div>
</section>

<section class="sec alt" id="projects" aria-labelledby="galH">
  <div class="wrap">
    <div class="head rv"><p class="eyebrow">{e(s['galEy'])}</p><h2 id="galH">{e(s['galH'])}</h2></div>
    <div id="projectsList"></div>
  </div>
</section>
<dialog class="lb" id="lb" aria-label="{e(s['galH'])}">
  <figure><img id="lbImg" alt=""><figcaption><b id="lbRoom"></b><span id="lbCount"></span></figcaption></figure>
  <button class="lbBtn lbX" type="button" data-lb="close" aria-label="{e(s['lbClose'])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
  <button class="lbBtn lbP" type="button" data-lb="prev" aria-label="{e(s['lbPrev'])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button>
  <button class="lbBtn lbN" type="button" data-lb="next" aria-label="{e(s['lbNext'])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>
</dialog>

<section class="sec dark" aria-labelledby="procH">
  <div class="wrap">
    <div class="head rv"><p class="eyebrow light">{e(s['procEy'])}</p><h2 id="procH">{e(s['procH'])}</h2></div>
    <ol class="steps">{steps}</ol>
  </div>
</section>

<section class="sec" id="about" aria-labelledby="aboutH">
  <div class="wrap about">
    <div class="rv"><p class="eyebrow">{e(s['aboutEy'])}</p><h2 id="aboutH">{e(s['aboutH'])}</h2><p>{e(s['aboutP'])}</p></div>
    <img class="rv" src="brand/hd-emblem.svg" alt="" width="320" height="320" loading="lazy">
  </div>
</section>

<section class="sec alt" aria-labelledby="revH">
  <div class="wrap">
    <div class="head rv"><p class="eyebrow">{e(s['revEy'])}</p><h2 id="revH">{e(s['revH'])}</h2></div>
    <div class="reviews" id="reviews"></div>
    <p class="center"><a class="btn line" id="revWrite" href="#" hidden>{e(s['revWrite'])}</a></p>
  </div>
</section>

<section class="sec est" id="estimate" aria-labelledby="estH">
  <div class="wrap estWrap">
    <div class="estCopy rv">
      <p class="eyebrow light">{e(s['estEy'])}</p><h2 id="estH">{e(s['estH'])}</h2><p>{e(s['estP'])}</p>
      <ul class="estContact" id="contact"></ul>
    </div>
    <form class="card form rv" id="estf" novalidate>
      <label>{e(s['fName'])}<input name="name" autocomplete="name" required></label>
      <div class="two">
        <label>{e(s['fPhone'])}<input name="phone" type="tel" autocomplete="tel" inputmode="tel"></label>
        <label>{e(s['fEmail'])}<input name="email" type="email" autocomplete="email"></label>
      </div>
      <p class="hint">{e(s['fOr'])}</p>
      <label>{e(s['fAddr'])}<input name="city" autocomplete="street-address"></label>
      <label>{e(s['fSvc'])}<select name="service" id="fsvc"><option value="">{e(s['fSvcPick'])}</option>{svc_opts}</select></label>
      <label>{e(s['fMsg'])}<textarea name="message" rows="4" placeholder="{e(s['fMsgPh'])}"></textarea></label>
      <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
      <label class="picBtn"><input type="file" id="fpics" accept="image/*" multiple> <span aria-hidden="true">+</span> {e(s['fPics'])}</label>
      <ul class="picList" id="picList"></ul>
      <p class="err" id="ferr" role="alert"></p>
      <button class="btn cta lg full" type="submit">{e(s['fSend'])}</button>
      <div class="ok" id="fok" role="status" hidden></div>
    </form>
  </div>
</section>
</main>

<footer class="foot">
  <div class="wrap footGrid">
    <div><img src="brand/hd-logo-horizontal-white.svg" alt="HD Painting" width="230" height="40" loading="lazy"><p class="tag">{e(s['whyH'])}</p></div>
    <div><h3>{e(s['ftNav'])}</h3><ul><li><a href="#services">{e(s['nServ'])}</a></li><li><a href="#projects">{e(s['nWork'])}</a></li><li><a href="#about">{e(s['nAbout'])}</a></li><li><a href="#estimate">{e(s['nCta'])}</a></li></ul></div>
    <div><h3>{e(s['ftServ'])}</h3><ul>{foot_svc}</ul></div>
    <div><h3>{e(s['ftContact'])}</h3><ul id="footContact"></ul><h3>{e(s['ftAreas'])}</h3><ul id="footAreas"></ul><h3>{e(s['ftFollow'])}</h3><ul class="soc" id="footSoc"></ul></div>
  </div>
  <div class="wrap footBot"><span>&copy; <span id="yr"></span> HD Painting. {e(s['ftRights'])}</span><span><a href="{s['privHref']}">{e(s['ftPriv'])}</a> · <a href="{s['termsHref']}">{e(s['ftTerms'])}</a> · <a href="admin.html">{e(s['ftTeam'])}</a></span></div>
</footer>
<a class="sticky btn cta" href="#estimate" id="sticky">{e(s['sticky'])}</a>

<script>window.T={json.dumps(strings, ensure_ascii=False)};window.LANG="{lang}";</script>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/dist/umd/supabase.js" integrity="sha384-uteMfOloLDGt042uDz+xHGF3ym63/WQ6rFq7murQRG8Ih7QrXGEGNtWd8688sb4O" crossorigin="anonymous" defer></script>
<script src="config.js?v=1" defer></script>
<script src="errlog.js?v=1" defer></script>
<script src="api.js?v=1" defer></script>
<script src="site-config.js?v=3" defer></script>
<script src="site.js?v=3" defer></script>
</body>
</html>
'''

for lang, fn in (('en', 'index.html'), ('es', 'es.html')):
    open(os.path.join(OUT, fn), 'w').write(page(lang))
print('built index.html and es.html')
