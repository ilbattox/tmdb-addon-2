import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';
import type { RPDBMediaTypes } from '@/contexts/config';

interface AddonConfig {
  rpdbkey?: string;
  rpdbMediaTypes?: RPDBMediaTypes;
  geminikey?: string;
  groqkey?: string;
  mdblistkey?: string;
  traktAccessToken?: string;
  traktRefreshToken?: string;
  tmdbApiKey?: string;
  includeAdult?: boolean;
  provideImdbId?: boolean;
  returnImdbId?: boolean;
  tmdbPrefix?: boolean;
  hideEpisodeThumbnails?: boolean;
  language?: string;
  sessionId?: string;
  ageRating?: string;
  searchEnabled?: boolean;
  catalogs?: Array<{
    id: string;
    type: string;
    name?: string;
    enabled: boolean;
    showInHome: boolean;
  }>;
  hideInCinemaTag?: boolean;
  castCount?: number;
  showAgeRatingInGenres?: boolean;
  enableAgeRating?: boolean;
  showAgeRatingWithImdbRating?: boolean;
  strictRegionFilter?: boolean;
  digitalReleaseFilter?: boolean;
  digitalReleaseMinDays?: number;
  applyReleaseFilterToSearch?: boolean;
  tvSeriesReleaseFilter?: boolean;
  tvEpisodeReleaseFilter?: boolean;
  tvSeriesMinDays?: number;
  tvEpisodeMinDays?: number;
}

export function generateAddonUrl(config: AddonConfig): string {
  const configToEncode = {
    ...config,
    rpdbkey: config.rpdbkey || undefined,
    rpdbMediaTypes: config.rpdbMediaTypes || undefined,
    geminikey: config.geminikey || undefined,
    groqkey: config.groqkey || undefined,
    mdblistkey: config.mdblistkey || undefined,
    traktAccessToken: config.traktAccessToken || undefined,
    traktRefreshToken: config.traktRefreshToken || undefined,
    tmdbApiKey: config.tmdbApiKey || undefined,
    sessionId: config.sessionId || undefined,
    catalogs: config.catalogs
      ?.filter(catalog => catalog.enabled === false ? false : true)
      .map(({ id, type, name, showInHome }) => ({
        id,
        type,
        name,
        showInHome
      })),
    includeAdult: config.includeAdult === true ? "true" : undefined,
    provideImdbId: config.provideImdbId === true ? "true" : undefined,
    returnImdbId: config.returnImdbId === true ? "true" : undefined,
    tmdbPrefix: config.tmdbPrefix === true ? "true" : undefined,
    hideEpisodeThumbnails: config.hideEpisodeThumbnails === true ? "true" : undefined,
    searchEnabled: config.searchEnabled === false ? "false" : undefined,
    hideInCinemaTag: config.hideInCinemaTag === true ? "true" : undefined,
    castCount: typeof config.castCount === "number" ? config.castCount : undefined,
    enableAgeRating: typeof config.enableAgeRating === "boolean" ? String(config.enableAgeRating) : undefined,
    showAgeRatingInGenres: typeof config.showAgeRatingInGenres === "boolean" ? String(config.showAgeRatingInGenres) : undefined,
    showAgeRatingWithImdbRating: typeof config.showAgeRatingWithImdbRating === "boolean" ? String(config.showAgeRatingWithImdbRating) : undefined,
    strictRegionFilter: typeof config.strictRegionFilter === "boolean" ? String(config.strictRegionFilter) : undefined,
    digitalReleaseFilter: typeof config.digitalReleaseFilter === "boolean" ? String(config.digitalReleaseFilter) : undefined,
    digitalReleaseMinDays: typeof config.digitalReleaseMinDays === "number" && config.digitalReleaseMinDays > 0 ? config.digitalReleaseMinDays : undefined,
    applyReleaseFilterToSearch: typeof config.applyReleaseFilterToSearch === "boolean" ? String(config.applyReleaseFilterToSearch) : undefined,
    tvSeriesReleaseFilter: typeof config.tvSeriesReleaseFilter === "boolean" ? String(config.tvSeriesReleaseFilter) : undefined,
    tvEpisodeReleaseFilter: typeof config.tvEpisodeReleaseFilter === "boolean" ? String(config.tvEpisodeReleaseFilter) : undefined,
    tvSeriesMinDays: typeof config.tvSeriesMinDays === "number" && config.tvSeriesMinDays > 0 ? config.tvSeriesMinDays : undefined,
    tvEpisodeMinDays: typeof config.tvEpisodeMinDays === "number" && config.tvEpisodeMinDays > 0 ? config.tvEpisodeMinDays : undefined,
  };

  const cleanConfig = Object.fromEntries(
    Object.entries(configToEncode).filter(([_, value]) => value !== undefined && value !== null)
  );

  const compressed = compressToEncodedURIComponent(JSON.stringify(cleanConfig));

  return `${window.location.origin}/${compressed}/manifest.json`;
}

export function importConfigFromHash(hash: string): AddonConfig | null {
  try {
    const decompressedConfig = decompressFromEncodedURIComponent(hash);
    if (!decompressedConfig) return null;

    return JSON.parse(decompressedConfig) as AddonConfig;
  } catch {
    return null;
  }
}
