import { loadJson, loadJsonUrls } from './utils/fetch.js';
import { getNode, cloneTemplate, on } from './utils/dom.js';

// Thème : appliquer le choix enregistré
document.body.dataset.theme = localStorage.getItem('theme') || 'light';

// Thème : basculer au clic
on('#theme-toggle', 'click', () => {
  const theme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
  document.body.dataset.theme = theme;
  localStorage.setItem('theme', theme);
});

// Charger les films
const data = await loadJson('https://chabloz.eu/sw/films');
const films = data.results;

// Trier par numéro d'épisode
films.sort((a, b) => a.episode_id - b.episode_id);

// Créer un bloc par film
const movies = getNode('#movies');

for (const film of films) {
  const movie = cloneTemplate('#movie-template');

  movie.dataset.movieId = film.episode_id;
  movie.dataset.planets = JSON.stringify(film.planets);

  getNode('.movie-episode', movie).textContent = film.episode_id;
  getNode('.movie-name', movie).textContent = film.title;

  movies.append(movie);
}

// Cacher le "Chargement…"
getNode('#fetch-loader').hidden = true;

const loader = getNode('#fetch-loader');
let pending = 0; // nombre de chargements en cours

on('.btn-planets', 'click', async button => {
  const movie = button.closest('.movie');
  const list = getNode('.planets', movie);

  // Déjà chargé : on affiche ou on cache
  if (list.children.length > 0) {
    list.hidden = !list.hidden;
    return;
  }

  button.disabled = true;
  pending++;
  loader.hidden = false;

  const urls = JSON.parse(movie.dataset.planets);
  const planets = await loadJsonUrls(urls);
  planets.sort((a, b) => a.name.localeCompare(b.name));

  for (const planet of planets) {
    const item = cloneTemplate('#planet-template');
    getNode('.planet-name', item).textContent = planet.name;
    getNode('.planet-climate', item).textContent = planet.climate;
    getNode('.planet-diameter', item).textContent = planet.diameter;
    list.append(item);
  }

  button.disabled = false;
  pending--;
  loader.hidden = pending > 0;
});