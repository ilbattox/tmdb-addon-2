import { createContext } from 'react';
import type { ImportedConfig } from './ConfigContext';

export type CatalogConfig = {
  id: string;
  type: string;
  name?: string;
  showInHome: boolean;
  enabled: boolean;
};

export type RPDBMediaTypes = {
  poster: boolean;
  logo: boolean;
  backdrop: boolean;
};

export type TopPostersConfig = {
  posterType: 'poster-default' | 'poster-textless';
  style: 'modern' | 'rpdb';
  // Thumbnail options (Premium only)
  thumbnailBadgePosition: 'top-right' | 'top-left' | 'top-center' | 'bottom-right' | 'bottom-left' | 'bottom-center';
  thumbnailBadgeSize: 'small' | 'medium' | 'large';
  thumbnailBlur: boolean;
};

export type ConfigContextType = {
  rpdbkey: string;
  rpdbMediaTypes: RPDBMediaTypes;
  topposterskey: string;
  toppostersConfig: TopPostersConfig;
  geminikey: string;
  groqkey: string;
  mdblistkey: string;
  traktAccessToken: string;
  traktRefreshToken: string;
  tmdbApiKey: string;
  includeAdult: boolean;
  provideImdbId: boolean;
  returnImdbId: boolean;
  tmdbPrefix: boolean;
  hideEpisodeThumbnails: boolean;
  language: string;
  sessionId: string;
  streaming: string[];
  catalogs: CatalogConfig[];
  ageRating: string | undefined;
  searchEnabled: boolean;
  hideInCinemaTag: boolean;
  castCount: number | undefined;
  showAgeRatingInGenres: boolean;
  enableAgeRating: boolean;
  showAgeRatingWithImdbRating: boolean;
  strictRegionFilter: boolean;
  digitalReleaseFilter: boolean;
  digitalReleaseMinDays: number;
  applyReleaseFilterToSearch: boolean;
  tvSeriesReleaseFilter: boolean;
  tvEpisodeReleaseFilter: boolean;
  tvSeriesMinDays: number;
  tvEpisodeMinDays: number;
  setRpdbkey: (rpdbkey: string) => void;
  setRpdbMediaTypes: (types: RPDBMediaTypes) => void;
  setTopposterskey: (key: string) => void;
  setToppostersConfig: (config: TopPostersConfig) => void;
  setGeminiKey: (geminikey: string) => void;
  setGroqKey: (groqkey: string) => void;
  setMdblistkey: (mdblistkey: string) => void;
  setTraktAccessToken: (traktAccessToken: string) => void;
  setTraktRefreshToken: (traktRefreshToken: string) => void;
  setTmdbApiKey: (tmdbApiKey: string) => void;
  setIncludeAdult: (includeAdult: boolean) => void;
  setProvideImdbId: (provideImdbId: boolean) => void;
  setReturnImdbId: (returnImdbId: boolean) => void;
  setTmdbPrefix: (tmdbPrefix: boolean) => void;
  setHideEpisodeThumbnails: (hideEpisodeThumbnails: boolean) => void;
  setLanguage: (language: string) => void;
  setSessionId: (sessionId: string) => void;
  setStreaming: (streaming: string[]) => void;
  setCatalogs: (catalogs: CatalogConfig[] | ((prev: CatalogConfig[]) => CatalogConfig[])) => void;
  setAgeRating: (ageRating: string | undefined) => void;
  setSearchEnabled: (enabled: boolean) => void;
  setHideInCinemaTag: (hide: boolean) => void;
  setCastCount: (count: number | undefined) => void;
  setShowAgeRatingInGenres: (show: boolean) => void;
  setEnableAgeRating: (enable: boolean) => void;
  setShowAgeRatingWithImdbRating: (show: boolean) => void;
  setStrictRegionFilter: (enable: boolean) => void;
  setDigitalReleaseFilter: (enable: boolean) => void;
  setDigitalReleaseMinDays: (days: number) => void;
  setApplyReleaseFilterToSearch: (enable: boolean) => void;
  setTvSeriesReleaseFilter: (enable: boolean) => void;
  setTvEpisodeReleaseFilter: (enable: boolean) => void;
  setTvSeriesMinDays: (days: number) => void;
  setTvEpisodeMinDays: (days: number) => void;
  loadConfigFromUrl: () => void;
  saveConfigToStorage: () => void;
  applyConfig: (config: ImportedConfig) => void;
  getConfigSnapshot: () => Record<string, unknown>;
};

export const ConfigContext = createContext<ConfigContextType | undefined>(undefined); 