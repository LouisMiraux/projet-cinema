import { getMovie } from "./api.js";

// Identifiants IMDb des films mis en avant sur la page d'accueil
const FILMS_TENDANCE = [
    "tt15239678", // Dune : Deuxième partie
    "tt15398776", // Oppenheimer
    "tt9362722",  // Spider-Man : Across the Spider-Verse
    "tt1517268",  // Barbie
    "tt1375666",  // Inception
    "tt0816692",  // Interstellar
];

const conteneurFilms = document.getElementById("films");
const message = document.getElementById("message");

// Construit la carte d'un film : poster, titre et lien vers la page de détail
function creerCarte(film) {
    const carte = document.createElement("article");
    carte.className = "carte-film";

    if (film.Poster !== "N/A") {
        const image = document.createElement("img");
        image.src = film.Poster;
        image.alt = `Affiche de ${film.Title}`;
        carte.appendChild(image);
    } else {
        const absente = document.createElement("div");
        absente.className = "affiche-absente";
        absente.textContent = "Pas d'affiche";
        carte.appendChild(absente);
    }

    const titre = document.createElement("h2");
    titre.textContent = film.Title;
    carte.appendChild(titre);

    const lien = document.createElement("a");
    lien.href = `movie.html?id=${film.imdbID}`;
    lien.textContent = "En savoir plus";
    carte.appendChild(lien);

    return carte;
}

// Charge les films tendance et les ajoute à la page
async function afficherFilmsTendance() {
    message.textContent = "Chargement des films...";

    try {
        const films = await Promise.all(FILMS_TENDANCE.map((id) => getMovie(id)));

        films.forEach((film) => {
            conteneurFilms.appendChild(creerCarte(film));
        });
        message.textContent = "";
    } catch (erreur) {
        message.textContent = erreur.message;
    }
}

afficherFilmsTendance();
