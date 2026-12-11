import { getMovie, searchMovies } from "./api.js";

// Identifiants IMDb des films mis en avant sur la page d'accueil
const FILMS_TENDANCE = [
    "tt15239678", // Dune : Deuxième partie
    "tt15398776", // Oppenheimer
    "tt9362722",  // Spider-Man : Across the Spider-Verse
    "tt1517268",  // Barbie
    "tt1375666",  // Inception
    "tt0816692",  // Interstellar
];

const LONGUEUR_RESUME = 120;

const conteneurFilms = document.getElementById("films");
const message = document.getElementById("message");

// Raccourcit un texte sans couper un mot en deux et ajoute "..." à la fin
function raccourcir(texte, longueurMax) {
    if (texte.length <= longueurMax) {
        return texte;
    }
    const coupe = texte.slice(0, longueurMax);
    return coupe.slice(0, coupe.lastIndexOf(" ")) + "...";
}

// Construit la carte d'un film : poster, titre, résumé et lien vers la page de détail
function creerCarte(film) {
    const carte = document.createElement("article");
    carte.className = "carte-film";

    if (film.Poster !== "N/A") {
        const image = document.createElement("img");
        image.src = film.Poster;
        image.alt = `Affiche de ${film.Title}`;
        image.addEventListener("error", function () {
            const absente = document.createElement("div");
            absente.className = "affiche-absente";
            absente.textContent = "Pas d'affiche";
            image.replaceWith(absente);
        });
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

    if (film.Plot !== "N/A") {
        const resume = document.createElement("p");
        resume.className = "resume";
        resume.textContent = raccourcir(film.Plot, LONGUEUR_RESUME);
        carte.appendChild(resume);
    }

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

const boutonChargerPlus = document.getElementById("charger-plus");
let page = 1;
let nbFilms2024 = 0;

async function chargerFilms2024() {
    boutonChargerPlus.disabled = true;
    message.textContent = "Chargement des films...";

    try {
        const resultat = await searchMovies("love", page, 2024);

        for (let i = 0; i < resultat.Search.length; i++) {
            const film = await getMovie(resultat.Search[i].imdbID);
            conteneurFilms.appendChild(creerCarte(film));
            nbFilms2024 = nbFilms2024 + 1;
        }

        message.textContent = "";
        page = page + 1;

        if (nbFilms2024 >= resultat.totalResults) {
            boutonChargerPlus.hidden = true;
        }
    } catch (erreur) {
        message.textContent = "Impossible de charger plus de films.";
    }

    boutonChargerPlus.disabled = false;
}

boutonChargerPlus.addEventListener("click", chargerFilms2024);
