import { getMovie } from "./api.js";

const message = document.getElementById("message");
const fiche = document.getElementById("film");
const titre = document.getElementById("titre");
const affiche = document.getElementById("affiche");
const resume = document.getElementById("resume");
const genre = document.getElementById("genre");
const acteurs = document.getElementById("acteurs");
const listeNotes = document.getElementById("notes");
const dvd = document.getElementById("dvd");

// on lit l'identifiant du film dans l'adresse (movie.html?id=tt0133093)
const parametres = new URLSearchParams(window.location.search);
const id = parametres.get("id");

const MOIS = {
  Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06",
  Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12",
};

// L'API écrit "N/A" quand une information manque : on la remplace
function valeurOuDefaut(valeur, defaut) {
  if (!valeur || valeur === "N/A") {
    return defaut;
  }
  return valeur;
}

// Transforme "21 Sep 1999" (ou "1999-09-21") en "21/09/1999"
function formaterDateFr(texte) {
  const anglais = /^(\d{1,2}) (\w{3}) (\d{4})$/.exec(texte);
  if (anglais && MOIS[anglais[2]]) {
    return `${anglais[1].padStart(2, "0")}/${MOIS[anglais[2]]}/${anglais[3]}`;
  }

  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texte);
  if (iso) {
    return `${iso[3]}/${iso[2]}/${iso[1]}`;
  }

  return texte;
}

// Affiche la liste des notes (IMDb, Rotten Tomatoes, Metacritic...)
function afficherNotes(notes) {
  listeNotes.replaceChildren();

  if (!notes || notes.length === 0) {
    const vide = document.createElement("li");
    vide.textContent = "Aucune note disponible.";
    listeNotes.appendChild(vide);
    return;
  }

  notes.forEach((note) => {
    const ligne = document.createElement("li");
    ligne.textContent = `${note.Source} : ${note.Value}`;
    listeNotes.appendChild(ligne);
  });
}

// Remplit la page avec les informations du film
function afficherFilm(film) {
  document.title = `${film.Title} - Cinéma`;
  titre.textContent = film.Title;

  if (film.Poster && film.Poster !== "N/A") {
    affiche.alt = `Affiche de ${film.Title}`;
    // si le lien de l'affiche est mort, on cache l'image
    affiche.addEventListener("error", () => {
      affiche.hidden = true;
    });
    affiche.src = film.Poster;
    affiche.hidden = false;
  } else {
    affiche.hidden = true;
  }

  resume.textContent = valeurOuDefaut(film.Plot, "Résumé non disponible.");
  genre.textContent = valeurOuDefaut(film.Genre, "Non renseigné");
  acteurs.textContent = valeurOuDefaut(film.Actors, "Non renseignés");

  afficherNotes(film.Ratings);

  const dateDvd = valeurOuDefaut(film.DVD, "");
  dvd.textContent = dateDvd ? formaterDateFr(dateDvd) : "Non renseignée";

  fiche.hidden = false;
}

async function afficherPage() {
  if (!id) {
    message.textContent = "Aucun film sélectionné. Retourne à la recherche pour en choisir un.";
    return;
  }

  message.textContent = "Chargement du film...";

  try {
    const film = await getMovie(id);
    message.textContent = "";
    afficherFilm(film);
  } catch (erreur) {
    message.textContent = "Film introuvable ou service indisponible.";
  }
}

afficherPage();
