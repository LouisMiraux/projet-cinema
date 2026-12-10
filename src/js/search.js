const CLE_API = import.meta.env.VITE_OMDB_API_KEY;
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

// Appelle l'API OMDb pour un titre et une page donnés
async function chercherFilms(titre, page = 1) {
  const url = `https://www.omdbapi.com/?apikey=${CLE_API}&s=${encodeURIComponent(titre)}&page=${page}`;
  const reponse = await fetch(url);
  const donnees = await reponse.json();
  return donnees;
}

// Construit la carte d'un film : poster, titre et lien vers la page de détail
function creerCarte(film) {
  const lien = document.createElement("a");
  lien.href = `movie.html?id=${film.imdbID}`;
  lien.className = "carte-film";

  if (film.Poster !== "N/A") {
    const image = document.createElement("img");
    image.src = film.Poster;
    image.alt = `Affiche de ${film.Title}`;
    lien.appendChild(image);
  } else {
    const absente = document.createElement("div");
    absente.className = "affiche-absente";
    absente.textContent = "Pas d'affiche";
    lien.appendChild(absente);
  }

  const titre = document.createElement("p");
  titre.textContent = film.Title;
  lien.appendChild(titre);

  return lien;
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
      const donnees = await chercherFilms(titre);

      // si l'utilisateur a continué à taper, cette réponse est périmée
      if (titre !== barreRecherche.value.trim()) {
        return;
      }

      if (donnees.Response === "True") {
        message.textContent = "";
        titreActuel = titre;
        pageActuelle = 1;
        totalResultats = Number(donnees.totalResults);
        nbAffiches = donnees.Search.length;
        afficherResultats(donnees.Search);
        mettreAJourBouton();
      } else {
        reinitialiser();
        if (donnees.Error === "Too many results.") {
          message.textContent = "Trop de résultats, précise ta recherche.";
        } else if (donnees.Error === "Movie not found!") {
          message.textContent = `Aucun film trouvé pour « ${titre} ».`;
        } else {
          message.textContent = "Une erreur est survenue, réessaie.";
        }
      }
    } catch (erreur) {
      message.textContent = "Impossible de contacter le serveur.";
    }
  }, DELAI);
});

// Clic sur « Charger plus » : on demande la page suivante et on l'ajoute
boutonChargerPlus.addEventListener("click", async () => {
  // on bloque le bouton pour éviter les doubles clics
  boutonChargerPlus.disabled = true;
  boutonChargerPlus.textContent = "Chargement...";

  try {
    const donnees = await chercherFilms(titreActuel, pageActuelle + 1);

    if (donnees.Response === "True") {
      pageActuelle += 1;
      nbAffiches += donnees.Search.length;
      afficherResultats(donnees.Search, true);
      mettreAJourBouton();
    } else {
      message.textContent = "Impossible de charger plus de résultats.";
    }
  } catch (erreur) {
    message.textContent = "Impossible de contacter le serveur.";
  } finally {
    boutonChargerPlus.disabled = false;
    boutonChargerPlus.textContent = "Charger plus";
  }
});