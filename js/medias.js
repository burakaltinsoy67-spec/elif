// Boucles muettes : elles se chargent et tournent seulement quand on les voit.
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!calme) {
  const vue = new IntersectionObserver((l) => l.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting) v.play().catch(() => {}); else v.pause();
  }), { threshold: 0.25 });
  document.querySelectorAll('video.boucle').forEach((v) => vue.observe(v));
}
// Présentation avec la voix d'Elif : au clic seulement.
const cadre = document.querySelector('.presentation');
const film = cadre.querySelector('video');
cadre.querySelector('button').addEventListener('click', () => {
  cadre.classList.add('lance');
  film.controls = true;
  film.play();
  film.focus();
});
film.addEventListener('ended', () => { cadre.classList.remove('lance'); film.controls = false; film.load(); });
