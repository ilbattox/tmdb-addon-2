/**
 * Centralized release date checking with Redis caching
 * This module caches TMDB release dates API calls to improve performance
 */
require("dotenv").config();
const { getTmdbClient } = require("../utils/getTmdbClient");
const { cache } = require("./getCache");

const RELEASE_KEY_PREFIX = 'tmdb-addon|release';
const RELEASE_TTL = 6 * 60 * 60; // 6 hours in seconds
const DIGITAL_RELEASE_TYPES = [4, 5, 6]; // Digital, Physical, TV
const THEATRICAL_RELEASE_TYPE = 3;

/**
 * Parse the minimum number of days since release from the addon config.
 * 0 (or missing/invalid) disables the minimum age threshold.
 * @param {Object} [config={}] - Addon configuration
 * @returns {number} - Minimum days since release
 */
function parseReleaseMinDays(config = {}) {
    const raw = config.digitalReleaseMinDays;
    const days = parseInt(raw, 10);
    return Number.isFinite(days) && days > 0 ? days : 0;
}

function getDateDaysAgo(today, days) {
    const date = new Date(`${today}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() - days);
    return date.toISOString().split('T')[0];
}

/**
 * Find the earliest release date (YYYY-MM-DD) matching the given release types across all regions
 * @param {Object} releaseDates - TMDB movieReleaseDates response
 * @param {number[]} releaseTypes - TMDB release types to consider
 * @returns {string|null} - Earliest release date or null
 */
function getEarliestReleaseDate(releaseDates, releaseTypes) {
    let earliest = null;

    for (const regionData of releaseDates.results) {
        if (!regionData.release_dates) continue;

        for (const rd of regionData.release_dates) {
            if (!rd.release_date || !releaseTypes.includes(rd.type)) continue;

            const releaseDate = rd.release_date.split('T')[0];
            if (!earliest || releaseDate < earliest) {
                earliest = releaseDate;
            }
        }
    }

    return earliest;
}

/**
 * Check if a release date is in the past and at least minDays old.
 * @param {string|null} releaseDate - Release date (YYYY-MM-DD)
 * @param {string} today - Today's date (YYYY-MM-DD)
 * @param {number} minDays - Minimum days since release (0 = no threshold)
 * @returns {boolean}
 */
function isReleaseOldEnough(releaseDate, today, minDays) {
    if (!releaseDate || releaseDate > today) return false;
    if (minDays <= 0) return true;
    return releaseDate <= getDateDaysAgo(today, minDays);
}

/**
 * Get release dates for a movie (with Redis caching)
 * @param {number} movieId - TMDB movie ID
 * @param {Object} [config={}] - Addon configuration
 * @returns {Promise<Object|null>} - Release dates data or null
 */
async function getReleaseDates(movieId, config = {}) {
    const cacheKey = `${RELEASE_KEY_PREFIX}:${movieId}`;

    // Try to get from cache first
    if (cache) {
        try {
            const cached = await cache.get(cacheKey);
            if (cached) {
                return cached;
            }
        } catch (error) {
            console.error(`Cache get error for ${cacheKey}:`, error.message);
        }
    }

    // Fetch from API
    try {
        const moviedb = getTmdbClient(config);
        const releaseDates = await moviedb.movieReleaseDates({ id: movieId });

        // Store in cache
        if (cache && releaseDates) {
            try {
                await cache.set(cacheKey, releaseDates, { ttl: RELEASE_TTL });
            } catch (error) {
                console.error(`Cache set error for ${cacheKey}:`, error.message);
            }
        }

        return releaseDates;
    } catch (error) {
        console.error(`Error fetching release dates for movie ${movieId}:`, error.message);
        return null;
    }
}

/**
 * Check if a movie has been released in a specific region (Digital/Physical/TV only)
 * @param {number} movieId - TMDB movie ID
 * @param {string} region - ISO 3166-1 country code (e.g., 'IT')
 * @param {string} region - ISO 3166-1 country code (e.g., 'IT')
 * @param {Object} [config={}] - Addon configuration
 * @returns {Promise<boolean>} - true if released in region, false otherwise
 */
async function isMovieReleasedInRegion(movieId, region, config = {}) {
    try {
        const today = new Date().toISOString().split('T')[0];
        const releaseDates = await getReleaseDates(movieId, config);

        if (!releaseDates || !releaseDates.results) return true;

        const regionRelease = releaseDates.results.find(r => r.iso_3166_1 === region);

        if (!regionRelease || !regionRelease.release_dates) {
            return false; // No release in this region
        }

        const validReleaseTypes = [3, 4, 5, 6]; // Theatrical, Digital, Physical, TV - no Premiere (1)
        const hasValidRelease = regionRelease.release_dates.some(rd => {
            const releaseDate = rd.release_date ? rd.release_date.split('T')[0] : null;
            if (!releaseDate) return false;
            return releaseDate <= today && validReleaseTypes.includes(rd.type);
        });

        return hasValidRelease;
    } catch (error) {
        console.error(`Error checking release dates for movie ${movieId}:`, error.message);
        return true;
    }
}

/**
 * Check if a movie has been released digitally (globally, any region)
 * and is at least `digitalReleaseMinDays` days old (0 = no minimum age).
 * Movies without digital release data are excluded by default.
 * When digital data is missing but a minimum age is configured, the theatrical
 * release date is used as a fallback.
 * @param {number} movieId - TMDB movie ID
 * @param {Object} [config={}] - Addon configuration
 * @returns {Promise<boolean>} - true if released digitally anywhere, false otherwise
 */
async function isMovieReleasedDigitally(movieId, config = {}) {
    try {
        const today = new Date().toISOString().split('T')[0];
        const minDays = parseReleaseMinDays(config);
        const releaseDates = await getReleaseDates(movieId, config);

        if (!releaseDates || !releaseDates.results) {
            console.warn(`No digital release data for movie ${movieId}; excluding by default`);
            return false;
        }

        const digitalReleaseDate = getEarliestReleaseDate(releaseDates, DIGITAL_RELEASE_TYPES);

        if (digitalReleaseDate) {
            return isReleaseOldEnough(digitalReleaseDate, today, minDays);
        }

        // No digital release data: when a minimum release age is configured,
        // fall back to the theatrical release date
        if (minDays > 0) {
            const theatricalReleaseDate = getEarliestReleaseDate(releaseDates, [THEATRICAL_RELEASE_TYPE]);

            if (theatricalReleaseDate) {
                return isReleaseOldEnough(theatricalReleaseDate, today, minDays);
            }
        }

        console.warn(`No digital release data for movie ${movieId}; excluding by default`);
        return false;
    } catch (error) {
        console.error(`Error checking digital release for movie ${movieId}:`, error.message);
        return true;
    }
}

module.exports = {
    isMovieReleasedInRegion,
    isMovieReleasedDigitally,
    parseReleaseMinDays,
    getDateDaysAgo,
    getEarliestReleaseDate,
    isReleaseOldEnough
};
