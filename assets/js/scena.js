/* Studio Psicoterapia – scena del mare in base all'ora
 *
 * Calcola alba e tramonto veri di Napoli per il giorno di oggi (cambiano con
 * le stagioni) e confronta l'orario con l'ora del visitatore:
 *   alba     → da 40 min prima a 80 min dopo il sorgere del sole
 *   giorno   → fino a 80 min prima del tramonto
 *   tramonto → da 80 min prima a 35 min dopo il tramonto
 *   notte    → il resto
 *
 * Per vedere una scena a scelta: aggiungere all'indirizzo ?scena=alba
 * (oppure giorno, tramonto, notte).
 *
 * Gira nel <head>, prima che la pagina compaia, così non c'è "salto" di colori.
 */
(function (w, d) {
	'use strict';
	var LAT = 40.85, LON = 14.27; // Napoli
	var SCENE = ['alba', 'giorno', 'tramonto', 'notte'];
	var rad = Math.PI / 180;

	/* alba e tramonto (equazione del sorgere del sole), in millisecondi UTC */
	function sunTimes(date) {
		var J = date.getTime() / 86400000 + 2440587.5;
		var n = Math.ceil(J - 2451545.0 + 0.0008);
		var Js = n - LON / 360;
		var M = (357.5291 + 0.98560028 * Js) % 360;
		var C = 1.9148 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad) + 0.0003 * Math.sin(3 * M * rad);
		var L = (M + C + 180 + 102.9372) % 360;
		var Jt = 2451545.0 + Js + 0.0053 * Math.sin(M * rad) - 0.0069 * Math.sin(2 * L * rad);
		var dec = Math.asin(Math.sin(L * rad) * Math.sin(23.4397 * rad));
		var cosW = (Math.sin(-0.833 * rad) - Math.sin(LAT * rad) * Math.sin(dec)) / (Math.cos(LAT * rad) * Math.cos(dec));
		var W = Math.acos(Math.max(-1, Math.min(1, cosW))) / rad;
		var toMs = function (j) { return (j - 2440587.5) * 86400000; };
		return { rise: toMs(Jt - W / 360), set: toMs(Jt + W / 360) };
	}

	/* minuti dalla mezzanotte, nell'ora di Napoli */
	function romeMinutes(ms) {
		try {
			var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ms));
			var h = 0, m = 0;
			parts.forEach(function (p) { if (p.type === 'hour') h = +p.value; if (p.type === 'minute') m = +p.value; });
			return h * 60 + m;
		} catch (e) { return null; }
	}

	function sceneFor(now) {
		var t = now.getHours() * 60 + now.getMinutes(); // ora del visitatore
		var s = sunTimes(now);
		var rise = romeMinutes(s.rise), set = romeMinutes(s.set);
		if (rise === null || set === null || isNaN(rise) || isNaN(set)) { rise = 7 * 60; set = 18 * 60; }
		if (t >= rise - 40 && t < rise + 80) return 'alba';
		if (t >= rise + 80 && t < set - 80) return 'giorno';
		if (t >= set - 80 && t < set + 35) return 'tramonto';
		return 'notte';
	}

	function forced() {
		var m = /[?&]scena=([a-z]+)/.exec(w.location.search);
		return m && SCENE.indexOf(m[1]) > -1 ? m[1] : null;
	}

	function apply() {
		var s = forced() || sceneFor(new Date());
		if (d.documentElement.getAttribute('data-scena') !== s) {
			d.documentElement.setAttribute('data-scena', s);
			var meta = d.querySelector('meta[name="theme-color"]');
			var col = { alba: '#34506e', giorno: '#3f86a8', tramonto: '#2c5a6a', notte: '#0b1a2b' }[s];
			if (meta) meta.setAttribute('content', col);
		}
		return s;
	}

	w.spScena = { apply: apply, sceneFor: sceneFor, sunTimes: sunTimes };
	apply();
	/* se la pagina resta aperta, la scena cambia da sola al momento giusto */
	setInterval(apply, 60000);
})(window, document);
