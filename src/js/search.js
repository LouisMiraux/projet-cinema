const CLE_API = import.meta.env.VITE_OMDB_API_KEY;
const DELAI = 300; // millisecondes entre la dernière lettre et l'appel à l'API

const barreRecherche = document.getElementById("barre-recherche");

let minuteur = null;

// Appelle l'API OMDb pour un titre et une page donnés
async function chercherFilms(titre, page = 1) {
  const url = `https://www.omdbapi.com/?apikey=${CLE_API}&s=${encodeURIComponent(titre)}&page=${page}`;
  const reponse = await fetch(url);
  const donnees = await reponse.json();
  return donnees;
}

// Se déclenche à chaque lettre tapée, sans recharger la page
barreRecherche.addEventListener("input", () => {
  // on annule l'attente précédente : on repart de zéro à chaque lettre
  clearTimeout(minuteur);

  const titre = barreRecherche.value.trim();

  // en dessous de 2 lettres, on ne cherche pas
  if (titre.length < 2) {
    return;
  }

  // on attend 300 ms sans nouvelle lettre avant d'appeler l'API
  minuteur = setTimeout(async () => {
    const donnees = await chercherFilms(titre);
    console.log(donnees);
  }, DELAI);
});