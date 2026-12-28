require("dotenv").config();
const { getTmdbClient } = require("../utils/getTmdbClient");
const { getGenreList } = require("./getGenreList");
const { getCatalogPreview } = require("./getCatalogPreview");
const {
  isMovieReleasedInRegion,
  isMovieReleasedDigitally,
  isTvSeriesReleasedEnough,
  isTvEpisodeOldEnough,
  parseReleaseMinDays,
  parseTvSeriesMinDays,
  parseTvEpisodeMinDays,
  TV_AIR_INFO
} = require("./releaseFilter");
const { rateLimitedMapFiltered } = require("../utils/rateLimiter");

async function getTrending(type, language, page, genre, config) {
  const moviedb = getTmdbClient(config);
  const genreList = await getGenreList(language, type, config);
  const media_type = type === "series" ? "tv" : type;

  const isStrictMode = (config.strictRegionFilter === "true" || config.strictRegionFilter === true);
  const isDigitalFilterMode = (config.digitalReleaseFilter === "true" || config.digitalReleaseFilter === true);
  const isTvSeriesFilterMode = (config.tvSeriesReleaseFilter === "true" || config.tvSeriesReleaseFilter === true);
  const isTvEpisodeFilterMode = (config.tvEpisodeReleaseFilter === "true" || config.tvEpisodeReleaseFilter === true);
  const region = language && language.split('-')[1] ? language.split('-')[1] : null;
  const today = new Date().toISOString().split('T')[0];
  const movieMinDays = parseReleaseMinDays(config);
  const tvSeriesMinDays = parseTvSeriesMinDays(config);
  const tvEpisodeMinDays = parseTvEpisodeMinDays(config);

  if (type === "movie") {
    console.log(`[releaseFilter] trending digital=${isDigitalFilterMode} minDays=${movieMinDays} strict=${isStrictMode}`);
  }
  if (type === "series") {
    console.log(`[releaseFilter] trending tvSeries=${isTvSeriesFilterMode} tvEpisodes=${isTvEpisodeFilterMode} tvSeriesMinDays=${tvSeriesMinDays} tvEpisodeMinDays=${tvEpisodeMinDays} strict=${isStrictMode}`);
  }
  const needsExtraFetch = (type === "movie" && (isStrictMode || isDigitalFilterMode)) ||
    (type === "series" && (isTvSeriesFilterMode || isTvEpisodeFilterMode));

  const MIN_RESULTS = 20;
  const PAGES_TO_FETCH = needsExtraFetch ? 3 : 1; // Reduced from 5 to 3 to minimize API calls

  // Helper function to fetch and filter one page
  async function fetchAndFilterPage(pageNum) {
    const parameters = {
      media_type,
      time_window: genre ? genre.toLowerCase() : "day",
      language,
      page: pageNum,
    };

    const res = await moviedb.trending(parameters);
    let results = res.results;

    // Filters run on the raw TMDB results (whose `id` is always the TMDB id) so they
    // keep working even when "Return IMDb ID" rewrites meta.id to an IMDb id (tt...).

    // Apply strict region filtering for movies
    if (isStrictMode && region && type === "movie") {
      results = await rateLimitedMapFiltered(
        results,
        async (item) => {
          const tmdbId = item.id ? parseInt(String(item.id).replace('tmdb:', ''), 10) : null;
          if (!tmdbId) return item; // Keep if no ID

          const released = await isMovieReleasedInRegion(tmdbId, region, config);
          return released ? item : null;
        },
        { batchSize: 5, delayMs: 200 }
      );
    }

    // Apply digital release filter for movies (independent from strict mode)
    // It applies on top of the strict region filter when both are enabled
    if (isDigitalFilterMode && type === "movie") {
      const beforeDigital = results.length;
      results = await rateLimitedMapFiltered(
        results,
        async (item) => {
          const tmdbId = item.id ? parseInt(String(item.id).replace('tmdb:', ''), 10) : null;
          if (!tmdbId) return item; // Keep if no ID

          const released = await isMovieReleasedDigitally(tmdbId, config);
          return released ? item : null;
        },
        { batchSize: 5, delayMs: 200 }
      );

      console.log(`[releaseFilter] trending digital filter kept ${results.length}/${beforeDigital} (minDays=${movieMinDays})`);
    }

    // TV series filter (new series): runs on raw TMDB results (first_air_date)
    if (type === "series" && isTvSeriesFilterMode) {
      const beforeTvSeries = results.length;
      results = results.filter((item) => isTvSeriesReleasedEnough(item.first_air_date, today, tvSeriesMinDays));
      console.log(`[releaseFilter] trending tv series filter kept ${results.length}/${beforeTvSeries} (minDays=${tvSeriesMinDays})`);
    }

    let metas = await rateLimitedMapFiltered(
      results,
      item => getCatalogPreview(moviedb, item, type, language, genreList, config),
      { batchSize: 5, delayMs: 200 }
    );

    // TV episodes/seasons filter: uses the symbol-keyed air info attached by getCatalogPreview
    if (type === "series" && isTvEpisodeFilterMode) {
      const beforeTvEpisodes = metas.length;
      metas = metas.filter((meta) => isTvEpisodeOldEnough(meta[TV_AIR_INFO], today, tvEpisodeMinDays));
      console.log(`[releaseFilter] trending tv episode/season filter kept ${metas.length}/${beforeTvEpisodes} (minDays=${tvEpisodeMinDays})`);
    }

    return metas;
  }

  try {
    const startPage = parseInt(page) || 1;

    // Fetch all pages in parallel for better performance
    const pagePromises = [];
    for (let i = 0; i < PAGES_TO_FETCH; i++) {
      pagePromises.push(fetchAndFilterPage(startPage + i));
    }

    const pageResults = await Promise.all(pagePromises);

    // Combine results, removing duplicates
    let metas = [];
    for (const pageMetas of pageResults) {
      for (const meta of pageMetas) {
        if (!metas.find(m => m.id === meta.id)) {
          metas.push(meta);
        }
      }
      // Stop early if we have enough results
      if (metas.length >= MIN_RESULTS) break;
    }

    // If no results, return a placeholder to prevent iOS from bugging
    if (metas.length === 0) {
      const host = process.env.HOST_NAME ? process.env.HOST_NAME.replace(/\/$/, '') : '';
      const posterUrl = `${host}/no-content.png?v=${Date.now()}`;
      return {
        metas: [{
          id: "tmdb:no-content",
          type: type,
          name: "No Content Available",
          poster: posterUrl,
          background: posterUrl,
          description: "No trending content found. Please try again later.",
          genres: ["No Results"]
        }]
      };
    }

    // Limit to 20 results max
    return { metas: metas.slice(0, 20) };
  } catch (error) {
    console.error(error);
    const host = process.env.HOST_NAME ? process.env.HOST_NAME.replace(/\/$/, '') : '';
    const posterUrl = `${host}/no-content.png?v=${Date.now()}`;
    return {
      metas: [{
        id: "tmdb:no-content",
        type: type,
        name: "Error Loading Content",
        poster: posterUrl,
        background: posterUrl,
        description: "An error occurred while loading content. Please try again.",
        genres: ["Error"]
      }]
    };
  }
}

module.exports = { getTrending };
