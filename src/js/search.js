import { searchMovies } from "./api.js";

const DELAI = 300; // millisecondes entre la dernière lettre et l'appel à l'API

const barreRecherche = document.getElementById("barre-recherche");
const message = document.getElementById("message");
const conteneurResultats = document.getElementById("resultats");
const boutonChargerPlus = document.getElementById("charger-plus");

let minuteur = null;

// état de la recherche en cours (utile pour le bouton « Charger plus »)
let titreActuel = "";
let pageActuelle = 1;
let totalResultats = 0;
let nbAffiches = 0;

// Bloc affiché quand un film n'a pas d'affiche
function creerAfficheAbsente() {
  const absente = document.createElement("div");
  absente.className = "affiche-absente";
  absente.textContent = "Pas d'affiche";
  return absente;
}

// Construit la carte d'un film : poster, titre et lien vers la page de détail
function creerCarte(film) {
  const carte = document.createElement("article");
  carte.className = "carte-film";

  if (film.Poster !== "N/A") {
    const image = document.createElement("img");
    image.alt = `Affiche de ${film.Title}`;
    // si le lien de l'affiche est mort, on affiche le bloc de remplacement
    image.addEventListener("error", () => {
      image.replaceWith(creerAfficheAbsente());
    });
    image.src = film.Poster;
    carte.appendChild(image);
  } else {
    carte.appendChild(creerAfficheAbsente());
  }

  const titre = document.createElement("h2");
  titre.textContent = film.Title;
  carte.appendChild(titre);

  const lien = document.createElement("a");
  lien.href = `movie.html?id=${encodeURIComponent(film.imdbID)}`;
  lien.textContent = "En savoir plus";
  carte.appendChild(lien);

  return carte;
}

// Affiche des films : remplace la liste, ou l'ajoute à la suite si ajouter vaut true
function afficherResultats(films, ajouter = false) {
  if (!ajouter) {
    conteneurResultats.replaceChildren();
  }
  films.forEach((film) => {
    conteneurResultats.appendChild(creerCarte(film));
  });
}

// Le bouton n'apparaît que s'il reste des films à charger
function mettreAJourBouton() {
  boutonChargerPlus.hidden = nbAffiches >= totalResultats;
}

// Remet la recherche à zéro (rien d'affiché, bouton caché)
function reinitialiser() {
  titreActuel = "";
  pageActuelle = 1;
  totalResultats = 0;
  nbAffiches = 0;
  conteneurResultats.replaceChildren();
  boutonChargerPlus.hidden = true;
}

// Traduit l'erreur renvoyée par api.js en message lisible
function messageErreur(erreur, titre) {
  if (erreur.message === "Too many results.") {
    return "Trop de résultats, précise ta recherche.";
  }
  if (erreur.message === "Movie not found!") {
    return `Aucun film trouvé pour « ${titre} ».`;
  }
  return "Une erreur est survenue, réessaie.";
}

// Se déclenche à chaque lettre tapée, sans recharger la page
barreRecherche.addEventListener("input", () => {
  // on annule l'attente précédente : on repart de zéro à chaque lettre
  clearTimeout(minuteur);

  // pendant la frappe, le bouton de l'ancienne recherche disparaît
  boutonChargerPlus.hidden = true;

  const titre = barreRecherche.value.trim();

  // en dessous de 2 lettres, on vide tout et on ne cherche pas
  if (titre.length < 2) {
    message.textContent = "";
    reinitialiser();
    return;
  }

  // on attend 300 ms sans nouvelle lettre avant d'appeler l'API
  minuteur = setTimeout(async () => {
    message.textContent = "Recherche en cours...";

    try {
      const donnees = await searchMovies(titre, 1);

      // si l'utilisateur a continué à taper, cette réponse est périmée
      if (titre !== barreRecherche.value.trim()) {
        return;
      }

      message.textContent = "";
      titreActuel = titre;
      pageActuelle = 1;
      totalResultats = Number(donnees.totalResults);
      nbAffiches = donnees.Search.length;
      afficherResultats(donnees.Search);
      mettreAJourBouton();
    } catch (erreur) {
      if (titre !== barreRecherche.value.trim()) {
        return;
      }
      reinitialiser();
      message.textContent = messageErreur(erreur, titre);
    }
  }, DELAI);
});

// Clic sur « Charger plus » : on demande la page suivante et on l'ajoute
boutonChargerPlus.addEventListener("click", async () => {
  const titreDemande = titreActuel;

  // on bloque le bouton pour éviter les doubles clics
  boutonChargerPlus.disabled = true;
  boutonChargerPlus.textContent = "Chargement...";

  try {
    const donnees = await searchMovies(titreDemande, pageActuelle + 1);

    // la recherche a changé pendant le chargement : on ignore cette page
    if (titreDemande !== titreActuel) {
      return;
    }

    pageActuelle += 1;
    nbAffiches += donnees.Search.length;
    afficherResultats(donnees.Search, true);
    mettreAJourBouton();
  } catch (erreur) {
    message.textContent = "Impossible de charger plus de résultats.";
  } finally {
    boutonChargerPlus.disabled = false;
    boutonChargerPlus.textContent = "Charger plus";
  }
});
