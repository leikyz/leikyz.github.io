// Every video shows its thumbnail and a play button; a click anywhere starts it.
// YouTube: the real player is only loaded on click. Local videos: the native controls appear once playing.
document.querySelectorAll('.yt').forEach(box => {
  const start = () => {
    if (box.classList.contains('is-loading') || box.classList.contains('is-on')) return;
    box.classList.add('is-loading');
    const done = () => { box.classList.remove('is-loading'); box.classList.add('is-on'); };
    const video = box.querySelector('video');
    if (video) {
      video.addEventListener('playing', done, { once: true });
      video.muted = false;
      video.controls = true;
      video.play().catch(() => { video.muted = true; video.play(); });
      return;
    }
    const id = box.dataset.yt;
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
    f.title = box.getAttribute('aria-label') || 'YouTube';
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    f.allowFullscreen = true;
    f.addEventListener('load', done);
    box.appendChild(f);
  };
  box.addEventListener('click', start);
  if (box.tagName !== 'BUTTON') box.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && !box.classList.contains('is-on')) { e.preventDefault(); start(); }
  });

  // maxresdefault does not exist for every video; YouTube then serves a 120px placeholder.
  const img = box.querySelector('img');
  if (img && box.dataset.yt) img.addEventListener('load', () => {
    if (img.naturalWidth <= 120 && !img.dataset.fallback) {
      img.dataset.fallback = '1';
      img.src = `https://i.ytimg.com/vi/${box.dataset.yt}/hqdefault.jpg`;
    }
  });
});
