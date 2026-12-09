const API_URL = "https://www.omdbapi.com/";
const API_KEY = import.meta.env.VITE_OMDB_API_KEY;

async function fetchOmdb(params) {
    const url = new URL(API_URL);
    url.searchParams.set("apikey", API_KEY);
    for (const [key, value] of Object.entries(params)) {
        url.searchParams.set(key, value);
    }

    let data;
    try {
        const response = await fetch(url);
        data = await response.json();
    } catch {
        throw new Error("Erreur lors de la récupération des données de l'API");
    }

    if (data.Response === "False") {
        throw new Error(data.Error || "Aucun résultat trouvé pour la recherche");
    }
    return data;
}

export async function searchMovies(titre, page = 1, annee) {
    const params = { s: titre, type: "movie", page };

    if (annee) {
        params.y = annee;
    }

    return fetchOmdb(params);
}

export async function getMovie(id) {
    return fetchOmdb({ i: id, plot: "full" });
}
