const API_BASE = "https://api.inaturalist.org/v1";

const form = document.querySelector("#place-form");
const input = document.querySelector("#place-input");
const placesContainer = document.querySelector("#places");
const resultsContainer = document.querySelector("#results");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const searchTerm = input.value.trim();
  if (!searchTerm) return;

  placesContainer.innerHTML = "Searching places...";
  resultsContainer.innerHTML = "";

  const places = await searchPlaces(searchTerm);
  displayPlaces(places);
});

async function searchPlaces(searchTerm) {
  const url = `${API_BASE}/search?q=${(searchTerm)}&sources=places`;

  const response = await fetch(url);
  const data = await response.json();

  return data.results || [];
}

function displayPlaces(places) {
  if (places.length === 0) {
    placesContainer.innerHTML = "<p>Bad search term</p>";
    return;
  }

  placesContainer.innerHTML = places
    .map((placeResult) => {
      const place = placeResult.record;

      return `
        <button class="place-btn" data-place-id="${place.id}">
          <h3>${place.display_name || place.name}</h3>
        </button>
      `;
    })
    .join("");

  document.querySelectorAll(".place-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const placeId = button.dataset.placeId;
      getIdentifications(placeId);
    });
  });
}

async function getIdentifications(placeId) {

  const url = `${API_BASE}/identifications/species_counts?place_id=${placeId}&per_page=20`;

  const response = await fetch(url);
  const data = await response.json();

  displayIdentifications(data.results || []);
}

function displayIdentifications(identifications) {
  if (identifications.length === 0) {
    return;
  }

  resultsContainer.innerHTML = identifications
    .map((item) => {
      const taxon = item.taxon;
      const image =
        taxon.default_photo?.medium_url ||"";

      return `
        <article class="card">
          <img src="${image}" alt="${taxon.name}" />
          <div class="card-content">
            <h3>${taxon.preferred_common_name}</h3>
            <p>${taxon.name}</p>
            <p>${item.count} identifications</p>
          </div>
        </article>
      `;
    })
    .join("");
}