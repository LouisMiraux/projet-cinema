const CLE_API = import.meta.env.VITE_OMDB_API_KEY;

const message = document.getElementById("message");
const fiche = document.getElementById("film");
const titre = document.getElementById("titre");
const affiche = document.getElementById("affiche");
const resume = document.getElementById("resume");
const genre = document.getElementById("genre");
const acteurs = document.getElementById("acteurs");

// on lit l'identifiant du film dans l'adresse (movie.html?id=tt0133093)
const parametres = new URLSearchParams(window.location.search);
const id = parametres.get("id");

// Appelle l'API OMDb pour un film précis, avec le grand résumé
async function chargerFilm(identifiant) {
  const url = `https://www.omdbapi.com/?apikey=${CLE_API}&i=${encodeURIComponent(identifiant)}&plot=full`;
  const reponse = await fetch(url);
  const donnees = await reponse.json();
  return donnees;
}

// L'API écrit "N/A" quand une information manque : on la remplace
function valeurOuDefaut(valeur, defaut) {
  if (!valeur || valeur === "N/A") {
    return defaut;
  }
  return valeur;
}

// Remplit la page avec les informations du film
function afficherFilm(film) {
  document.title = `${film.Title} - Cinéma`;
  titre.textContent = film.Title;

  if (film.Poster && film.Poster !== "N/A") {
    affiche.src = film.Poster;
    affiche.alt = `Affiche de ${film.Title}`;
    affiche.hidden = false;
    // si le lien de l'affiche est mort, on cache l'image
    affiche.addEventListener("error", () => {
      affiche.hidden = true;
    });
  } else {
    affiche.hidden = true;
  }

  resume.textContent = valeurOuDefaut(film.Plot, "Résumé non disponible.");
  genre.textContent = valeurOuDefaut(film.Genre, "Non renseigné");
  acteurs.textContent = valeurOuDefaut(film.Actors, "Non renseignés");

  fiche.hidden = false;
}

async function afficherPage() {
  if (!id) {
    message.textContent = "Aucun film sélectionné. Retourne à la recherche pour en choisir un.";
    return;
  }

  message.textContent = "Chargement du film...";

  try {
    const film = await chargerFilm(id);

    if (film.Response === "True") {
      message.textContent = "";
      afficherFilm(film);
    } else {
      message.textContent = "Film introuvable.";
    }
  } catch (erreur) {
    message.textContent = "Impossible de contacter le serveur.";
  }
}

afficherPage();
    