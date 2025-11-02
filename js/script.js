// js/script.js
document.addEventListener("DOMContentLoaded", function () {
  // API Configuration
  const API_KEY = "YOUR_API_KEY"; // Ganti dengan API key Anda
  const BASE_URL = "https://api.themoviedb.org/3";
  const IMG_BASE_URL = "https://image.tmdb.org/t/p/w500";
  const BACKDROP_BASE_URL = "https://image.tmdb.org/t/p/original";

  // DOM Elements
  const featuredMoviesEl = document.getElementById("featuredMovies");
  const popularMoviesEl = document.getElementById("popularMovies");
  const topRatedMoviesEl = document.getElementById("topRatedMovies");
  const upcomingMoviesEl = document.getElementById("upcomingMovies");
  const searchInput = document.getElementById("searchInput");
  const searchButton = document.getElementById("searchButton");
  const movieModal = document.getElementById("movieModal");
  const modalBody = document.getElementById("modalBody");
  const closeModal = document.querySelector(".close-modal");
  const themeToggle = document.getElementById("themeToggle");

  // State
  let currentTheme = "dark";

  // Initialize App
  init();

  function init() {
    loadMovies();
    setupEventListeners();
  }

  function setupEventListeners() {
    // Search functionality
    searchButton.addEventListener("click", handleSearch);
    searchInput.addEventListener("keypress", function (e) {
      if (e.key === "Enter") {
        handleSearch();
      }
    });

    // Modal functionality
    closeModal.addEventListener("click", () => {
      movieModal.style.display = "none";
    });

    window.addEventListener("click", (e) => {
      if (e.target === movieModal) {
        movieModal.style.display = "none";
      }
    });

    // Theme toggle
    themeToggle.addEventListener("click", toggleTheme);
  }

  function toggleTheme() {
    currentTheme = currentTheme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", currentTheme);

    const icon = themeToggle.querySelector("i");
    if (currentTheme === "dark") {
      icon.className = "fas fa-moon";
    } else {
      icon.className = "fas fa-sun";
    }
  }

  async function loadMovies() {
    try {
      // Show loading states
      showLoading(featuredMoviesEl);
      showLoading(popularMoviesEl);
      showLoading(topRatedMoviesEl);
      showLoading(upcomingMoviesEl);

      // Fetch movies from different categories
      const [featured, popular, topRated, upcoming] = await Promise.all([
        fetchMovies("/movie/now_playing"),
        fetchMovies("/movie/popular"),
        fetchMovies("/movie/top_rated"),
        fetchMovies("/movie/upcoming"),
      ]);

      // Render movies
      renderMovies(featured.results, featuredMoviesEl, "Film Unggulan");
      renderMovies(popular.results, popularMoviesEl, "Populer Saat Ini");
      renderMovies(topRated.results, topRatedMoviesEl, "Rating Tertinggi");
      renderMovies(upcoming.results, upcomingMoviesEl, "Segera Tayang");
    } catch (error) {
      console.error("Error loading movies:", error);
      showError(featuredMoviesEl, "Gagal memuat film. Silakan coba lagi.");
      showError(popularMoviesEl, "Gagal memuat film. Silakan coba lagi.");
      showError(topRatedMoviesEl, "Gagal memuat film. Silakan coba lagi.");
      showError(upcomingMoviesEl, "Gagal memuat film. Silakan coba lagi.");
    }
  }

  async function fetchMovies(endpoint) {
    const url = `${BASE_URL}${endpoint}?api_key=${API_KEY}&language=id-ID&page=1`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  }

  function renderMovies(movies, container, fallbackTitle) {
    // Clear loading/error state
    container.innerHTML = "";

    if (!movies || movies.length === 0) {
      container.innerHTML = `<div class="no-movies">Tidak ada film untuk ditampilkan.</div>`;
      return;
    }

    // Limit to 8 movies per section
    const moviesToShow = movies.slice(0, 8);

    moviesToShow.forEach((movie) => {
      const movieCard = createMovieCard(movie);
      container.appendChild(movieCard);
    });
  }

  function createMovieCard(movie) {
    const card = document.createElement("div");
    card.className = "movie-card";
    card.addEventListener("click", () => showMovieDetails(movie.id));

    const posterUrl = movie.poster_path
      ? `${IMG_BASE_URL}${movie.poster_path}`
      : "https://via.placeholder.com/300x450/1a1a1a/ffffff?text=No+Image";

    const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "N/A";
    const year = movie.release_date
      ? new Date(movie.release_date).getFullYear()
      : "TBA";

    card.innerHTML = `
            <img src="${posterUrl}" alt="${movie.title}" class="movie-poster" loading="lazy">
            <div class="movie-info">
                <h3 class="movie-title">${movie.title}</h3>
                <div class="movie-meta">
                    <span class="year">${year}</span>
                    <span class="rating"><i class="fas fa-star"></i> ${rating}</span>
                </div>
            </div>
        `;

    return card;
  }

  async function showMovieDetails(movieId) {
    try {
      // Show loading in modal
      modalBody.innerHTML =
        '<div class="loading"><div class="spinner"></div></div>';
      movieModal.style.display = "block";

      // Fetch movie details
      const movie = await fetchMovieDetails(movieId);

      // Render movie details
      renderMovieDetails(movie);
    } catch (error) {
      console.error("Error loading movie details:", error);
      modalBody.innerHTML =
        '<div class="error">Gagal memuat detail film. Silakan coba lagi.</div>';
    }
  }

  async function fetchMovieDetails(movieId) {
    const url = `${BASE_URL}/movie/${movieId}?api_key=${API_KEY}&language=id-ID&append_to_response=credits`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  }

  function renderMovieDetails(movie) {
    const posterUrl = movie.poster_path
      ? `${IMG_BASE_URL}${movie.poster_path}`
      : "https://via.placeholder.com/300x450/1a1a1a/ffffff?text=No+Image";

    const backdropUrl = movie.backdrop_path
      ? `${BACKDROP_BASE_URL}${movie.backdrop_path}`
      : "";

    const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "N/A";
    const year = movie.release_date
      ? new Date(movie.release_date).getFullYear()
      : "TBA";
    const runtime = movie.runtime
      ? `${movie.runtime} menit`
      : "Tidak diketahui";
    const budget = movie.budget
      ? `$${movie.budget.toLocaleString()}`
      : "Tidak diketahui";
    const revenue = movie.revenue
      ? `$${movie.revenue.toLocaleString()}`
      : "Tidak diketahui";

    // Get director
    const director = movie.credits.crew.find(
      (person) => person.job === "Director"
    );
    const directorName = director ? director.name : "Tidak diketahui";

    // Get top 5 cast members
    const cast = movie.credits.cast
      .slice(0, 5)
      .map((person) => person.name)
      .join(", ");

    modalBody.innerHTML = `
            <div class="movie-detail">
                <div class="movie-detail-poster">
                    <img src="${posterUrl}" alt="${movie.title}">
                </div>
                <div class="movie-detail-info">
                    <h2 class="movie-detail-title">${movie.title}</h2>
                    <div class="movie-detail-meta">
                        <span class="movie-detail-rating"><i class="fas fa-star"></i> ${rating}</span>
                        <span class="year">${year}</span>
                        <span class="runtime">${runtime}</span>
                    </div>
                    <p class="movie-detail-overview">${
                      movie.overview || "Tidak ada deskripsi tersedia."
                    }</p>
                    
                    <div class="movie-detail-genres">
                        ${movie.genres
                          .map(
                            (genre) =>
                              `<span class="genre-tag">${genre.name}</span>`
                          )
                          .join("")}
                    </div>
                    
                    <div class="movie-detail-additional">
                        <div class="detail-item">
                            <strong>Sutradara:</strong> ${directorName}
                        </div>
                        <div class="detail-item">
                            <strong>Pemain:</strong> ${
                              cast || "Tidak diketahui"
                            }
                        </div>
                        <div class="detail-item">
                            <strong>Anggaran:</strong> ${budget}
                        </div>
                        <div class="detail-item">
                            <strong>Pendapatan:</strong> ${revenue}
                        </div>
                        <div class="detail-item">
                            <strong>Status:</strong> ${movie.status}
                        </div>
                    </div>
                </div>
            </div>
        `;

    // Set background image if available
    if (backdropUrl) {
      modalBody.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.9)), url(${backdropUrl})`;
      modalBody.style.backgroundSize = "cover";
      modalBody.style.backgroundPosition = "center";
    }
  }

  async function handleSearch() {
    const query = searchInput.value.trim();

    if (!query) {
      alert("Silakan masukkan kata kunci pencarian");
      return;
    }

    try {
      // Show loading in all sections
      showLoading(featuredMoviesEl);
      showLoading(popularMoviesEl);
      showLoading(topRatedMoviesEl);
      showLoading(upcomingMoviesEl);

      // Update section titles
      document.querySelectorAll(".section-title").forEach((title) => {
        title.textContent = `Hasil Pencarian: "${query}"`;
      });

      // Fetch search results
      const searchResults = await fetchSearchResults(query);

      // Render search results in all sections
      renderMovies(searchResults.results, featuredMoviesEl, "Hasil Pencarian");
      renderMovies(searchResults.results, popularMoviesEl, "Hasil Pencarian");
      renderMovies(searchResults.results, topRatedMoviesEl, "Hasil Pencarian");
      renderMovies(searchResults.results, upcomingMoviesEl, "Hasil Pencarian");
    } catch (error) {
      console.error("Error searching movies:", error);
      showError(
        featuredMoviesEl,
        "Gagal melakukan pencarian. Silakan coba lagi."
      );
    }
  }

  async function fetchSearchResults(query) {
    const url = `${BASE_URL}/search/movie?api_key=${API_KEY}&language=id-ID&query=${encodeURIComponent(
      query
    )}&page=1`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  }

  function showLoading(container) {
    container.innerHTML =
      '<div class="loading"><div class="spinner"></div></div>';
  }

  function showError(container, message) {
    container.innerHTML = `<div class="error">${message}</div>`;
  }

  // Fallback data for demo purposes (if API key is not provided)
  function getFallbackMovies() {
    return {
      results: [
        {
          id: 1,
          title: "Avengers: Endgame",
          poster_path: "/or06FN3Dka5tukK1e9sl16pB3iy.jpg",
          vote_average: 8.3,
          release_date: "2019-04-24",
        },
        {
          id: 2,
          title: "Joker",
          poster_path: "/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg",
          vote_average: 8.2,
          release_date: "2019-10-02",
        },
        {
          id: 3,
          title: "Parasite",
          poster_path: "/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg",
          vote_average: 8.6,
          release_date: "2019-05-30",
        },
        {
          id: 4,
          title: "The Dark Knight",
          poster_path: "/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
          vote_average: 8.5,
          release_date: "2008-07-16",
        },
        {
          id: 5,
          title: "Inception",
          poster_path: "/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
          vote_average: 8.4,
          release_date: "2010-07-15",
        },
        {
          id: 6,
          title: "Pulp Fiction",
          poster_path: "/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg",
          vote_average: 8.5,
          release_date: "1994-09-10",
        },
        {
          id: 7,
          title: "The Shawshank Redemption",
          poster_path: "/hBcY0fEy9bnZXozqBuWpXeCxWOm.jpg",
          vote_average: 9.3,
          release_date: "1994-09-23",
        },
        {
          id: 8,
          title: "The Godfather",
          poster_path: "/3bhkrj58Vtu7enYsRolD1fZdja1.jpg",
          vote_average: 9.2,
          release_date: "1972-03-14",
        },
      ],
    };
  }

  // If no API key is provided, use fallback data
  if (API_KEY === "YOUR_API_KEY") {
    // Override fetch functions to use fallback data
    window.fetchMovies = function () {
      return Promise.resolve(getFallbackMovies());
    };

    window.fetchMovieDetails = function (movieId) {
      const movie = getFallbackMovies().results.find((m) => m.id === movieId);
      return Promise.resolve({
        ...movie,
        overview:
          "Ini adalah deskripsi contoh untuk film. Di aplikasi nyata, deskripsi ini akan diambil dari API.",
        runtime: 142,
        budget: 200000000,
        revenue: 2797800564,
        status: "Released",
        genres: [
          { id: 28, name: "Action" },
          { id: 12, name: "Adventure" },
          { id: 878, name: "Science Fiction" },
        ],
        credits: {
          crew: [{ job: "Director", name: "John Doe" }],
          cast: [
            { name: "Actor One" },
            { name: "Actor Two" },
            { name: "Actor Three" },
            { name: "Actor Four" },
            { name: "Actor Five" },
          ],
        },
      });
    };

    window.fetchSearchResults = function (query) {
      const filteredResults = getFallbackMovies().results.filter((movie) =>
        movie.title.toLowerCase().includes(query.toLowerCase())
      );
      return Promise.resolve({ results: filteredResults });
    };
  }
});
