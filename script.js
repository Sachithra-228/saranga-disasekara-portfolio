// Saranga Disasekara — "The Saranga Sessions"
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------- loader ---------- */
  const loader = $('#loader');
  const began = performance.now();
  const LOAD_MS = reduce ? 300 : 2200;
  const closeLoader = () => loader.classList.add('gone');
  setTimeout(() => loader.classList.add('drop'), 150);
  const timer = setInterval(() => {
    const p = clamp((performance.now() - began) / LOAD_MS);
    $('#pct').textContent = Math.round(p * 100);
    if (p === 1) { clearInterval(timer); setTimeout(closeLoader, reduce ? 0 : 400); }
  }, 60);
  $('#skip').addEventListener('click', closeLoader);

  /* ---------- hero record: spins by itself, and by hand ---------- */
  const record = $('#record'), face = $('#face');
  // the sleeve text turns with the record; the face stays upright
  const rotate = () => { record.style.rotate = `${angle}deg`; face.style.rotate = `${-angle}deg`; };
  let angle = 0, speed = reduce ? 0 : .35, held = null, flick = 0;
  const angleAt = e => {
    const r = record.getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
  };
  record.addEventListener('pointerdown', e => {
    held = angleAt(e);
    flick = 0;
    record.setPointerCapture(e.pointerId);
  });
  record.addEventListener('pointermove', e => {
    if (held === null) return;
    const now = angleAt(e);
    const d = ((now - held + 540) % 360) - 180;
    held = now;
    angle += d;
    flick = d;
    rotate();
  });
  const release = () => { if (held !== null && !reduce) speed = clamp(flick, -25, 25) || speed; held = null; };
  record.addEventListener('pointerup', release);
  record.addEventListener('pointercancel', release);
  (function turn() {
    if (held === null && !reduce) {
      speed += (.35 - speed) * .025;
      angle += speed;
      rotate();
    }
    requestAnimationFrame(turn);
  })();

  /* ---------- reveal + counters ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -50px 0px' });
  $$('.reveal').forEach(el => io.observe(el));
  const counter = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    counter.unobserve(e.target);
    if (reduce) return;
    const el = e.target, end = +el.dataset.count, suffix = el.dataset.suffix || '';
    const digits = String(end).includes('.') ? 1 : 0;
    const from = end > 1900 ? 1970 : 0, t0 = performance.now();
    (function run(now) {
      const p = clamp((now - t0) / 1300);
      el.textContent = (from + (end - from) * (1 - Math.pow(1 - p, 3))).toFixed(digits) + suffix;
      if (p < 1) requestAnimationFrame(run);
    })(t0);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => counter.observe(el));

  /* ---------- liner notes ---------- */
  const story = [
    ['A musical house', '1983', 'Born on 31 January in Kalubowila, to singer Narada Disasekara and radio host and actress Tileka Ranasinghe. The actor Douglas Ranasinghe is his uncle.', 'portrait'],
    ['Camera, aged ten', 'Age 10', 'He acts in the short film Marana Samapthiya, and goes on to television commercials and radio work.', 'suit-3'],
    ['The degree', 'Studies', 'Thurstan College in Colombo, then computer science at Northumbria University in Newcastle.', 'suit-1'],
    ['First on the big screen', '2003', 'A small part in Irasma. Nil Diya Yahana later gives him his first major film role.', 'evening'],
    ['The people choose him', '2011 on', 'Most Popular Actor at the Sumathi Awards, then at the Raigam Tele\'es, and more wins after that.', 'suit-2'],
    ['On stage', 'Theatre', 'He acts in the stage plays Silgath Kokku, Mee Harak and Pirimiyekgen Paminillak.', 'laugh'],
    ['A new duet', '2020', 'He marries actress Dinakshie Priyasad. Together they run the YouTube channel Saranga - Dinakshie Online.', 'duo-3'],
  ];
  const trackImg = $('#trackImg');
  const tracks = story.map(([name, when, text, img], i) => {
    const li = document.createElement('li');
    li.className = 'reveal';
    li.innerHTML = `<button type="button" aria-expanded="false"><span class="no">A${i + 1}</span><span class="name">${name}</span><span class="when">${when}</span></button><div class="body"><p>${text}</p></div>`;
    $('button', li).addEventListener('click', () => openTrack(i));
    $('#tracks').append(li);
    io.observe(li);
    return li;
  });
  function openTrack(i) {
    tracks.forEach((li, n) => {
      li.classList.toggle('open', n === i);
      $('button', li).setAttribute('aria-expanded', n === i);
    });
    const src = `assets/img/${story[i][3]}.jpg`;
    if (trackImg.getAttribute('src') !== src) {
      trackImg.src = src;
      trackImg.classList.remove('swap');
      void trackImg.offsetWidth;
      trackImg.classList.add('swap');
    }
    trackImg.alt = story[i][0];
  }
  openTrack(0);

  /* ---------- record crate ---------- */
  // [year, title, role, artwork, trailer id]
  const films = [
    [2026, 'Adaraneeya Tharuwak', 'as Nikalesh / Siril', 'c-tharuwak', 's9kep4mLfj0'],
    [2025, 'Clarence: Rhythm of the Guitar', 'as Annesley Malewana', 'c-clarence', 'iJuykWYYvdI'],
    [2024, 'Wishma', ''],
    [2022, 'Ashawari', "as Ranesh's uncle"],
    [2019, 'Rush', 'as Rushantha "Shan"', 'c-rush', 'CDTt8jtpo8g'],
    [2019, 'Sangile', 'as Sundaraa'],
    [2018, 'Sarungal', 'as Bhanuka', 'c-sarungal', 'Boc8xUwvGbs'],
    [2018, 'Nidahase Piya DS', 'as S. W. R. D. Bandaranaike', 'c-nidahase', 'oPRiVRaCVmk'],
    [2016, 'Ape Kaalaye Patachara', 'as Jeewantha'],
    [2016, 'July 7', 'as Saranga'],
    [2015, 'Maharaja Gemunu', 'as Saddha Tissa', 'c-gemunu', 'aggKC_crQ_o'],
    [2014, 'Rupantharana', 'as Captain Suraweera', 'c-rupa', 'KD4TlLwUzXg'],
    [2013, 'Sri Siddhartha Gautama', 'as Channa', 'c-gautama', '-RC6fMuzVgU'],
    [2013, "It's a Matter of Love", 'as Malan'],
    [2012, 'Super Six', 'as Jude'],
    [2011, 'Suseema', 'as Asela'],
    [2008, 'Nil Diya Yahana', 'as Shanuka'],
    [2003, 'Irasma', "as Irasma's elder cousin"],
  ];
  const hue = i => (14 + i * 47) % 360;
  const stage = $('#stage'), cover = $('#cover');
  let film = 0;
  const sleeves = films.map(([year, title], i) => {
    const li = document.createElement('li');
    li.innerHTML = `<button type="button" style="--h:${hue(i)}"><b>${title}</b><small>${year}</small></button>`;
    $('button', li).addEventListener('click', () => {
      showFilm(i);
      if (innerWidth <= 960) stage.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
    $('#bin').append(li);
    return $('button', li);
  });
  function showFilm(i) {
    film = (i + films.length) % films.length;
    const [year, title, role, art, video] = films[film];
    stage.style.setProperty('--h', hue(film));
    cover.classList.toggle('has-art', !!art);
    cover.innerHTML = art
      ? `<small>${year}</small><img src="assets/img/${art}.jpg" alt="Trailer artwork for ${title}"><small>Saranga Disasekara</small>`
      : `<span class="rings"></span><small>Saranga Disasekara · ${year}</small><strong>${title}</strong>`;
    $('#discYear').textContent = year;
    $('#fYear').textContent = year;
    $('#fTitle').textContent = title;
    $('#fRole').textContent = role;
    $('#fPlay').hidden = !video;
    sleeves.forEach((b, n) => b.setAttribute('aria-current', n === film));
    stage.classList.remove('in');
    void stage.offsetWidth;
    stage.classList.add('in');
  }
  $('#fPrev').addEventListener('click', () => showFilm(film - 1));
  $('#fNext').addEventListener('click', () => showFilm(film + 1));
  $('#fPlay').addEventListener('click', () => playVideo(films[film][4], films[film][1]));
  showFilm(0);

  /* ---------- tv dial ---------- */
  const roles = { 'Haara Kotiya': 'as Lara Kumara', 'Take Care': 'as Wasala', 'Bonda Meedum': 'as Dhanuka Rambukwella', 'Mini Gan Dela': 'as Stephen', 'Ran Samanalayo': 'as Nilanga', 'Ganga Addara': 'as Ranjit' };
  const dramas = ['Haara Kotiya', 'Agni Piyapath', 'Ahankara Nagare', 'Akuru Maki Na', 'Alawanthi', 'Alu Baduna', 'Batahira Ahasa', 'Binara Mali', 'Bonda Meedum', 'Chanchala Rekha', 'Daam', 'Eran Landu', 'Ganga Addara', 'Take Care', 'Hansa Pihatu', 'Hedi', 'Hithuwakkari', 'Hiru Awidin', 'Husma Watena Mal', 'Kalu Kurulla', 'Kotipathiyo', 'Lansupathiniyo', 'Mini Gan Dela', 'Muthu Palasa', 'Nirasha', 'Oba Enna Awith Yanna', 'Paba', 'Pabasara', 'Pipi Piyum', 'Ran Samanalayo', 'R.A.T', 'Renagala Walawwa', 'Sandawatha Seya', 'Sandupama', 'Sansarini', 'Salli Pokuru', 'Sasara Bendi Bemi', 'Sulanga Matha Mohothak', 'Wassanaye Premaya', 'Wes'];
  const tuner = $('#tuner'), screen = $('#screen');
  tuner.max = dramas.length - 1;
  function tune(i) {
    const name = dramas[i], at = i / (dramas.length - 1);
    tuner.value = i;
    tuner.setAttribute('aria-valuetext', name);
    $('#needle').style.left = `${at * 100}%`;
    $('#freq').textContent = `${(88 + at * 20).toFixed(1)} FM`;
    $('#dTitle').textContent = name;
    $('#dRole').textContent = roles[name] || 'television drama';
    $$('#presets button').forEach(b => b.setAttribute('aria-pressed', b.textContent === name));
    screen.classList.remove('static');
    void screen.offsetWidth;
    screen.classList.add('static');
  }
  Object.keys(roles).forEach(name => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = name;
    b.addEventListener('click', () => tune(dramas.indexOf(name)));
    $('#presets').append(b);
  });
  tuner.addEventListener('input', () => tune(+tuner.value));
  // the scale itself can be dragged too
  const scale = $('#scale');
  const seek = e => {
    const r = scale.getBoundingClientRect();
    tune(Math.round(clamp((e.clientX - r.left) / r.width) * (dramas.length - 1)));
  };
  scale.style.cursor = 'ew-resize';
  scale.style.touchAction = 'none';
  scale.addEventListener('pointerdown', e => { scale.setPointerCapture(e.pointerId); seek(e); });
  scale.addEventListener('pointermove', e => { if (scale.hasPointerCapture(e.pointerId)) seek(e); });
  tune(0);

  /* ---------- photo wall ---------- */
  const photos = [
    ['suit-2', 'Cream suit'], ['portrait', 'You, yes you'], ['xmas-2', 'Christmas with Dinakshie'], ['duo-3', 'Side by side'],
    ['mirror-1', 'Mirror, mirror'], ['lakeside', 'By the water'], ['suit-1', 'A quiet moment'], ['xmas-1', 'The carousel'],
    ['duo-1', 'In cream and rose'], ['laugh', 'All smiles'], ['xmas-3', 'December lights'], ['suit-3', 'Leaning in'],
    ['at-home', 'At home'], ['duo-4', 'Look this way'], ['evening', 'Evening out'], ['duo-2', 'Forehead to forehead'],
    ['mirror-2', 'Dressed in gold'], ['xmas-4', 'Slow dance'],
  ];
  // two columns on small screens, four on wide ones; every photo is in one of them
  const count = innerWidth <= 960 ? 2 : 4;
  const columns = Array.from({ length: count }, (_, c) => photos.map((p, i) => [...p, i]).filter((p, i) => i % count === c));
  columns.forEach((list, c) => {
    const col = document.createElement('div');
    col.className = c % 2 ? 'col down' : 'col';
    col.style.setProperty('--t', `${[46, 58, 50, 62][c] * (count === 2 ? 1.8 : 1)}s`);
    // two copies make the loop seamless; the copy is hidden from keyboard and screen readers
    for (let copy = 0; copy < (reduce ? 1 : 2); copy++) {
      list.forEach(([file, caption, index]) => {
        const b = document.createElement('button');
        b.type = 'button';
        if (copy) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }
        b.innerHTML = `<img src="assets/img/${file}.jpg" alt="${caption}">`;
        b.addEventListener('click', () => openPhoto(index));
        col.append(b);
      });
    }
    $('#columns').append(col);
  });

  /* ---------- viewer ---------- */
  const box = $('#box'), boxBody = $('#boxBody');
  let current = 0;
  function openPhoto(i) {
    current = (i + photos.length) % photos.length;
    const [file, caption] = photos[current];
    box.classList.remove('video');
    boxBody.innerHTML = `<img src="assets/img/${file}.jpg" alt="${caption}"><p>${caption}</p>`;
    if (!box.open) box.showModal();
  }
  function playVideo(id, title) {
    box.classList.add('video');
    boxBody.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${title}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe><p>${title} · <a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">Watch on YouTube ↗</a></p>`;
    box.showModal();
  }
  $$('[data-video]').forEach(b => b.addEventListener('click', () => playVideo(b.dataset.video, b.dataset.title)));
  $('#boxPrev').addEventListener('click', () => openPhoto(current - 1));
  $('#boxNext').addEventListener('click', () => openPhoto(current + 1));
  $('#boxX').addEventListener('click', () => box.close());
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('close', () => (boxBody.innerHTML = ''));
  box.addEventListener('keydown', e => {
    if (box.classList.contains('video')) return;
    if (e.key === 'ArrowLeft') openPhoto(current - 1);
    if (e.key === 'ArrowRight') openPhoto(current + 1);
  });

  /* ---------- active link + mobile menu ---------- */
  const links = $$('#nav a');
  function onScroll() {
    let active = null;
    links.forEach(a => { if ($(a.getAttribute('href')).getBoundingClientRect().top < innerHeight * .5) active = a; });
    links.forEach(a => a.classList.toggle('active', a === active));
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const menu = $('#menu'), nav = $('#nav');
  const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  links.forEach(a => a.addEventListener('click', () => setMenu(false)));
})();
