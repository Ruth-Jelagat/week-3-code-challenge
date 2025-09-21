const BASE_URL = "http://localhost:3000";

const filmsList = document.getElementById("films");
const details = document.querySelector(".movie-details");

document.addEventListener("DOMContentLoaded", () => {
  fetchMovies();
});

function fetchMovies() {
  fetch(`${BASE_URL}/films`)
    .then(res => res.json())
    .then(movies => {
      filmsList.innerHTML = ""; 
      movies.forEach(movie => renderMovieInSidebar(movie));
      if (movies.length > 0) showMovieDetails(movies[0]);
    })
    .catch(err => console.error("Error fetching movies:", err));
}

function renderMovieInSidebar(movie) {
  const li = document.createElement("li");
  li.textContent = movie.title;

  // Mark sold-out movies
  if (movie.capacity - movie.tickets_sold <= 0) {
    li.classList.add("sold-out");
  }

  li.addEventListener("click", () => showMovieDetails(movie));

  // Delete button for removing movies
  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "❌";
  deleteBtn.className = "delete-btn";
  deleteBtn.addEventListener("click", e => {
    e.stopPropagation(); 
    deleteMovie(movie.id, li);
  });

  li.appendChild(deleteBtn);
  filmsList.appendChild(li);
}

//this is used to show the details of a clicked movie
function showMovieDetails(movie) {
  const availableTickets = movie.capacity - movie.tickets_sold;

  details.innerHTML = `
    <img src="${movie.poster}" alt="${movie.title} Poster">
    <h2>${movie.title}</h2>
    <p><strong>Runtime:</strong> ${movie.runtime} mins</p>
    <p><strong>Showtime:</strong> ${movie.showtime}</p>
    <p><strong>Description:</strong> ${movie.description}</p>
    <p><strong>Available Tickets:</strong> <span id="available-tickets">${availableTickets}</span></p>
    <button id="buy-ticket-btn" ${availableTickets === 0 ? "disabled" : ""}>
      ${availableTickets === 0 ? "Sold Out" : "Buy Ticket"}
    </button>
  `;

  //this shows that the buy button only works if tickets available
  const buyBtn = document.getElementById("buy-ticket-btn");
  if (availableTickets > 0) {
    buyBtn.addEventListener("click", () => buyTicket(movie));
  }
}

//this is for buying a ticket
function buyTicket(movie) {
  const availableTickets = movie.capacity - movie.tickets_sold;
  if (availableTickets <= 0) return;

  const newTicketsSold = movie.tickets_sold + 1;

  //this updates tickets on server
  fetch(`${BASE_URL}/films/${movie.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tickets_sold: newTicketsSold })
  })
    .then(res => res.json())
    .then(updatedMovie => {
      movie.tickets_sold = updatedMovie.tickets_sold; 

      // Also log the ticket purchase
      return fetch(`${BASE_URL}/tickets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          film_id: movie.id,
          number_of_tickets: 1
        })
      }).then(() => updatedMovie);
    })
    .then(updatedMovie => {
      showMovieDetails(updatedMovie); 
      refreshSidebar();               
    })
    .catch(err => console.error("Error buying ticket:", err));
}

//delete a movie
function deleteMovie(id, liElement) {
  fetch(`${BASE_URL}/films/${id}`, { method: "DELETE" })
    .then(() => {
      liElement.remove(); 
      details.innerHTML = "<h2>Movie deleted</h2>";
    })
    .catch(err => console.error("Error deleting movie:", err));
}

//refresh sidebar after updates
function refreshSidebar() {
  fetchMovies();
}
