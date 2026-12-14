import { getMovie, searchMovies } from "./api.js";

// Identifiants IMDb des films mis en avant sur la page d'accueil
const FILMS_TENDANCE = [
    "tt0120737",  // Le Seigneur des anneaux : La Communauté de l'anneau
    "tt0167261",  // Le Seigneur des anneaux : Les Deux Tours
    "tt0167260",  // Le Seigneur des anneaux : Le Retour du roi
    "tt0076759",  // Star Wars : Un nouvel espoir
    "tt0080684",  // Star Wars : L'Empire contre-attaque
    "tt0133093",  // Matrix
    "tt0088763",  // Retour vers le futur
    "tt0083658",  // Blade Runner
    "tt0103064",  // Terminator 2 : Le Jugement dernier
    "tt0107290",  // Jurassic Park
    "tt0087332",  // S.O.S. Fantômes
    "tt9362722",  // Spider-Man : Across the Spider-Verse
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
