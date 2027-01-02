const dansk = document.documentElement.lang === "da";
const sprogLink = document.querySelector(".sprog a");
const andetSprog = sprogLink ? sprogLink.getAttribute("href") : "";

// Viser kun det punkt, der står efter # i adressen
function visPunkt() {
  const id = location.hash.slice(1) || "start";
  const valgt = document.getElementById(id) || document.getElementById("start");
  const punkt = valgt.closest("section");

  for (const section of document.querySelectorAll("section")) {
    section.hidden = section !== punkt;
  }

  // Markerer hovedemne og underemne, og folder underemnerne ud
  const hovedemne = punkt.dataset.menu || punkt.id;
  for (const link of document.querySelectorAll(".menu a")) {
    const href = link.getAttribute("href");
    link.classList.toggle("aktiv", href === "#" + hovedemne || href === "#" + valgt.id || href === "#" + punkt.id);
  }
  for (const under of document.querySelectorAll(".under")) {
    under.hidden = under.dataset.under !== hovedemne;
  }

  // Siden "Godt at vide" har sine egne farver
  document.body.classList.toggle("pink", punkt.dataset.tema === "pink");

  // CV og ansøgning: viser kun den person og det trin, man er på
  const trinsider = punkt.querySelectorAll(".trinside");
  const trin = valgt.closest(".trinside") || valgt.querySelector(".trinside");
  for (const side of trinsider) { side.hidden = side !== trin; }
  for (const person of punkt.querySelectorAll(".forloeb")) { person.hidden = !person.contains(trin); }
  for (const link of punkt.querySelectorAll(".trin a")) {
    const her = trin && link.hash === "#" + trin.id;
    link.classList.toggle("her", her);
    if (her) { link.parentElement.scrollLeft = link.offsetLeft - link.parentElement.offsetLeft - (link.parentElement.clientWidth - link.offsetWidth) / 2; }
  }

  // Folder den boks ud, man har valgt i menuen
  if (valgt.tagName === "DETAILS") {
    for (const boks of punkt.querySelectorAll("details")) {
      boks.open = boks === valgt;
    }
  }

  // Så man bliver på samme punkt, når man skifter sprog
  if (sprogLink) { sprogLink.href = andetSprog + "#" + id; }
  window.scrollTo(0, 0);
  if (valgt.tagName === "DETAILS") { valgt.scrollIntoView({ block: "start" }); }
  else if (valgt.classList.contains("trinside")) {
    const bjaelke = [...punkt.querySelectorAll(".trin")].find(function (b) { return b.offsetParent; });
    if (bjaelke) { bjaelke.scrollIntoView({ block: "start" }); }
  }
}
window.addEventListener("hashchange", visPunkt);
visPunkt();

// Browseren ruller selv ned til punktet, når siden er hentet. Så vis det igen fra toppen
window.addEventListener("load", function () { setTimeout(visPunkt, 0); });

// Hvis man trykker på det samme menupunkt igen
for (const link of document.querySelectorAll(".menu a")) {
  link.addEventListener("click", function () {
    if (link.hash === location.hash) { visPunkt(); }
  });
}

// Kopierer teksten, der står lige over knappen
async function kopier(knap) {
  const foer = dansk ? "Kopiér" : "Copy";
  try {
    await navigator.clipboard.writeText(knap.previousElementSibling.textContent);
    knap.textContent = dansk ? "Kopieret!" : "Copied!";
  } catch (fejl) {
    knap.textContent = dansk ? "Markér teksten og kopiér selv" : "Select the text and copy it yourself";
  }
  setTimeout(function () { knap.textContent = foer; }, 2000);
}

// Marker den knap, man har trykket på
function marker(knap) {
  for (const k of knap.parentElement.children) { k.classList.toggle("her", k === knap); }
}

document.addEventListener("click", function (tryk) {
  const knap = tryk.target.closest("button");
  if (!knap) { return; }
  const side = knap.closest(".trinside");

  // Skift mellem delene: profilen, projektet osv.
  if (knap.dataset.del) {
    const nr = Number(knap.dataset.del);
    side.querySelectorAll(".part").forEach(function (del, i) { del.hidden = i !== nr; });
    marker(side.querySelectorAll(".dele button")[nr]);
    side.querySelector(".dele").scrollIntoView({ block: "start" });
  }

  // "Vis den forbedrede"
  if (knap.classList.contains("vis")) {
    const del = knap.closest(".part");
    del.querySelector(".efter").hidden = false;
    del.querySelector(".hvad").hidden = false;
    knap.hidden = true;
    del.querySelector(".efter h3").focus({ preventScroll: true });
    if (innerWidth <= 900) { del.querySelector(".efter").scrollIntoView({ block: "start", behavior: "smooth" }); }
  }

  // Før og efter på mobil
  if (knap.dataset.cv) {
    side.querySelector(".hele").dataset.v = knap.dataset.cv;
    marker(knap);
  }
});

// Højdepunkter på mobil: åbner som en story
const story = document.querySelector(".story");
const billeder = story.querySelectorAll(".billede");
const frem = story.querySelector(".frem");
const tilbage = story.querySelector(".til");
const hoejdepunkt = document.querySelector(".hp");
let nr = 0;

function visBillede() {
  billeder.forEach(function (billede, i) { billede.hidden = i !== nr; });
  story.querySelectorAll(".streger i").forEach(function (streg, i) { streg.classList.toggle("set", i <= nr); });
  story.querySelector(".linje b").textContent = billeder[nr].dataset.titel;
  tilbage.style.visibility = nr > 0 ? "visible" : "hidden";
  frem.textContent = nr === billeder.length - 1 ? story.dataset.luk : story.dataset.naeste;
}
hoejdepunkt.addEventListener("click", function () { nr = 0; visBillede(); story.showModal(); });
frem.addEventListener("click", function () {
  if (nr === billeder.length - 1) { story.close(); } else { nr = nr + 1; visBillede(); }
});
tilbage.addEventListener("click", function () { nr = nr - 1; visBillede(); });
story.querySelector(".luk").addEventListener("click", function () { story.close(); });
story.addEventListener("close", function () { hoejdepunkt.classList.add("set"); });
for (const link of story.querySelectorAll("a")) { link.addEventListener("click", function () { story.close(); }); }
