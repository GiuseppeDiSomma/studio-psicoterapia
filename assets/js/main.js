/* Studio Psicoterapia – interazioni (nessuna libreria esterna) */
(function () {
	'use strict';

	var header = document.querySelector('[data-sp-header]');
	var burger = document.querySelector('[data-sp-burger]');
	var nav = document.querySelector('[data-sp-nav]');
	var mobilebar = document.querySelector('.sp-mobilebar');

	/* Menu smartphone */
	function setMenu(open) {
		if (!header || !burger) return;
		header.classList.toggle('is-open', open);
		burger.setAttribute('aria-expanded', open ? 'true' : 'false');
		document.body.classList.toggle('sp-lock', open);
	}
	if (burger) {
		burger.addEventListener('click', function () {
			setMenu(!header.classList.contains('is-open'));
		});
	}
	if (nav) {
		nav.addEventListener('click', function (e) {
			if (e.target.closest('a')) setMenu(false);
		});
	}
	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape') setMenu(false);
	});
	window.addEventListener('resize', function () {
		if (window.innerWidth >= 960) setMenu(false);
	});

	/* Header che diventa pieno quando si scorre + barra contatti mobile */
	var ticking = false;
	function onScroll() {
		var y = window.scrollY || window.pageYOffset;
		if (header) header.classList.toggle('is-scrolled', y > 40);
		if (mobilebar) mobilebar.classList.toggle('is-visible', y > window.innerHeight * 0.5);
		ticking = false;
	}
	window.addEventListener('scroll', function () {
		if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
	}, { passive: true });
	onScroll();

	/* Video del mare in copertina (caricato solo se serve) */
	var vbox = document.querySelector('[data-sp-video]');
	var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var saveData = navigator.connection && navigator.connection.saveData;
	if (vbox && !reduce && !saveData && (vbox.getAttribute('data-mobile') === '1' || window.innerWidth >= 760)) {
		var v = document.createElement('video');
		v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
		v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
		v.preload = 'auto';
		v.src = vbox.getAttribute('data-sp-video');
		v.addEventListener('canplay', function () {
			var pr = v.play();
			if (pr && pr.then) { pr.then(function () { v.classList.add('is-ready'); }).catch(function () {}); }
			else { v.classList.add('is-ready'); }
		});
		vbox.appendChild(v);
		/* mette in pausa il video quando non è visibile (risparmia batteria) */
		if ('IntersectionObserver' in window) {
			new IntersectionObserver(function (en) {
				if (en[0].isIntersecting) { v.play().catch(function () {}); } else { v.pause(); }
			}).observe(vbox);
		}
	}

	/* Mare illustrato: gabbiano e coda di balena che compaiono ogni tanto */
	var sea = document.querySelector('[data-sp-sea]');
	if (sea && !reduce) {
		var rnd = function (a, b) { return a + Math.random() * (b - a); };
		var seaVisible = true;
		if ('IntersectionObserver' in window) {
			new IntersectionObserver(function (en) { seaVisible = en[0].isIntersecting; }).observe(sea);
		}
		var restart = function (el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

		var gull = sea.querySelector('[data-sp-gull]');
		if (gull) {
			var flyGull = function () {
				if (seaVisible && !document.hidden) {
					var small = window.innerWidth < 760;
					gull.style.top = rnd(small ? 10 : 8, small ? 30 : 34) + '%';
					gull.style.width = Math.round(rnd(small ? 30 : 38, small ? 42 : 58)) + 'px';
					gull.style.setProperty('--fly', rnd(small ? 9 : 13, small ? 13 : 20).toFixed(1) + 's');
					gull.classList.toggle('is-rtl', Math.random() < 0.5);
					restart(gull, 'is-flying');
				}
				setTimeout(flyGull, rnd(14000, 26000));
			};
			setTimeout(flyGull, 2500);
		}

		var tail = sea.querySelector('[data-sp-tail]');
		if (tail) {
			var showTail = function () {
				if (seaVisible && !document.hidden) {
					tail.style.setProperty('--x', rnd(67, 77).toFixed(1) + '%'); // dove ci sono i riflessi del sole
					restart(tail, 'is-up');
				}
				setTimeout(showTail, rnd(18000, 32000));
			};
			setTimeout(showTail, 6000);
		}
	}

	/* Stelle per la scena notturna (posizioni casuali, solo nella parte alta del cielo) */
	var stars = document.querySelector('[data-sp-stars]');
	if (stars) {
		var count = window.innerWidth < 760 ? 34 : 60, html = '';
		for (var s = 0; s < count; s++) {
			var x = (Math.random() * 100).toFixed(1), yy = (Math.random() * 92).toFixed(1);
			if (x > 62 && x < 86 && yy < 40) continue; // lascia libera la zona della luna
			html += '<i' + (Math.random() < 0.15 ? ' class="is-big"' : '') + ' style="left:' + x + '%;top:' + yy + '%;animation-delay:-' + (Math.random() * 4).toFixed(1) + 's;animation-duration:' + (2.5 + Math.random() * 3).toFixed(1) + 's"></i>';
		}
		stars.innerHTML = html;
	}

	/* Anno nel piè di pagina */
	var year = document.querySelector('[data-sp-year]');
	if (year) year.textContent = new Date().getFullYear();

	/* Comparsa morbida delle sezioni */
	var reveals = document.querySelectorAll('.sp-reveal');
	if ('IntersectionObserver' in window) {
		var io = new IntersectionObserver(function (entries) {
			entries.forEach(function (en) {
				if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
			});
		}, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
		reveals.forEach(function (el) { io.observe(el); });
	} else {
		reveals.forEach(function (el) { el.classList.add('is-in'); });
	}

	/* Galleria: apre le foto a schermo intero (scorrimento con frecce o swipe) */
	var links = Array.prototype.slice.call(document.querySelectorAll('[data-sp-lightbox]'));
	if (!links.length || typeof HTMLDialogElement === 'undefined') return;

	var dlg = document.createElement('dialog');
	dlg.className = 'sp-lightbox';
	dlg.setAttribute('aria-label', 'Foto dello studio');
	dlg.innerHTML =
		'<div class="sp-lightbox__inner"><img alt=""></div>' +
		'<button type="button" class="sp-lightbox__btn sp-lightbox__close" aria-label="Chiudi">×</button>' +
		(links.length > 1
			? '<button type="button" class="sp-lightbox__btn sp-lightbox__prev" aria-label="Foto precedente">‹</button>' +
			  '<button type="button" class="sp-lightbox__btn sp-lightbox__next" aria-label="Foto successiva">›</button>'
			: '');
	document.body.appendChild(dlg);

	var img = dlg.querySelector('img');
	var current = 0;
	function show(i) {
		current = (i + links.length) % links.length;
		var thumb = links[current].querySelector('img');
		img.src = links[current].href;
		img.alt = thumb ? thumb.alt : '';
	}
	links.forEach(function (a, i) {
		a.addEventListener('click', function (e) {
			e.preventDefault();
			show(i);
			dlg.showModal();
		});
	});
	dlg.addEventListener('click', function (e) {
		if (e.target.closest('.sp-lightbox__close') || e.target === dlg || e.target.classList.contains('sp-lightbox__inner')) dlg.close();
		if (e.target.closest('.sp-lightbox__prev')) show(current - 1);
		if (e.target.closest('.sp-lightbox__next')) show(current + 1);
	});
	dlg.addEventListener('keydown', function (e) {
		if (e.key === 'ArrowLeft') show(current - 1);
		if (e.key === 'ArrowRight') show(current + 1);
	});
	var startX = null;
	dlg.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
	dlg.addEventListener('touchend', function (e) {
		if (startX === null) return;
		var dx = e.changedTouches[0].clientX - startX;
		if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
		startX = null;
	});
})();
