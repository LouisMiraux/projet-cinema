const message = document.getElementById("message");

// on lit l'identifiant du film dans l'adresse (movie.html?id=tt0133093)
const parametres = new URLSearchParams(window.location.search);
const id = parametres.get("id");

if (!id) {
  message.textContent = "Aucun film sélectionné. Retourne à la recherche pour en choisir un.";
} else {
  console.log("Identifiant du film :", id);
}