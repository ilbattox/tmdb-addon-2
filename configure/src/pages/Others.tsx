import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useConfig } from "@/contexts/ConfigContext";
import { AgeRatingSelect } from "@/components/AgeRatingSelect";
import { AgeRatingDisplayToggle } from "@/components/AgeRatingDisplayToggle";
import { SearchToggle } from "@/components/SearchToggle";
import { Info } from "lucide-react";

const LatestReleasesHint = () => (
  <p className="mt-2 flex items-start gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs text-amber-700">
    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
    <span>Recommended: disable the "Latest Releases" catalogs while this filter is active.</span>
  </p>
);

const parseDaysValue = (value: string) => {
  const parsed = parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return Math.min(parsed, 3650);
};

const DaysInput = ({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (days: number) => void;
  label: string;
}) => (
  <div className="flex shrink-0 items-center gap-1.5">
    <input
      type="number"
      min={0}
      max={3650}
      step={1}
      inputMode="numeric"
      value={value}
      onChange={(e) => onChange(parseDaysValue(e.target.value))}
      onFocus={(e) => e.currentTarget.select()}
      aria-label={label}
      className="w-20 rounded-lg border px-2 py-1 text-sm"
    />
    <span className="text-xs text-gray-500">days</span>
  </div>
);

const Others = () => {
  const { hideEpisodeThumbnails, setHideEpisodeThumbnails } = useConfig();
  const { includeAdult, setIncludeAdult } = useConfig();
  const { provideImdbId, setProvideImdbId } = useConfig();
  const { returnImdbId, setReturnImdbId } = useConfig();
  const { tmdbPrefix, setTmdbPrefix } = useConfig();
  const { hideInCinemaTag, setHideInCinemaTag } = useConfig();
  const { castCount, setCastCount } = useConfig();
  const { strictRegionFilter, setStrictRegionFilter } = useConfig();
  const { digitalReleaseFilter, setDigitalReleaseFilter } = useConfig();
  const { digitalReleaseMinDays, setDigitalReleaseMinDays } = useConfig();
  const { applyReleaseFilterToSearch, setApplyReleaseFilterToSearch } = useConfig();
  const { tvSeriesReleaseFilter, setTvSeriesReleaseFilter } = useConfig();
  const { tvEpisodeReleaseFilter, setTvEpisodeReleaseFilter } = useConfig();
  const { tvSeriesMinDays, setTvSeriesMinDays } = useConfig();
  const { tvEpisodeMinDays, setTvEpisodeMinDays } = useConfig();

  return (
    <main className="px-1 py-8 sm:px-2">
      <div className="mb-8 flex flex-col">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Addon Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Customize the addon settings to suit your needs.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        <SearchToggle />
        <Card className="flex flex-row items-center justify-between p-6">
          <div className="space-y-0.5">
            <h1 className="text-sm font-semibold mb-1">Enable adult content</h1>
            <p className="text-gray-500 text-sm">
              Include adult content in search results
            </p>
          </div>
          <Switch checked={includeAdult} onCheckedChange={setIncludeAdult} />
        </Card>
        <Card className="flex flex-row items-center justify-between p-6">
          <div className="space-y-0.5">
            <label className="text-sm font-semibold mb-1">Hide Episode Thumbnails</label>
            <p className="text-gray-500 text-sm">
              Avoid spoilers by hiding episode preview images
            </p>
          </div>
          <Switch checked={hideEpisodeThumbnails} onCheckedChange={setHideEpisodeThumbnails} />
        </Card>
        <Card className="flex flex-row items-center justify-between p-4 sm:p-6 hover:shadow-lg transition-shadow cursor-pointer">
          <div className="space-y-0.5">
            <h1 className="text-sm font-semibold mb-1">
              Provide IMDb metadata
            </h1>
            <p className="text-gray-500 text-sm">
              Include items with IMDb IDs when handling metadata requests for better integration with other
              addons.
            </p>
          </div>
          <Switch checked={provideImdbId} onCheckedChange={() => setProvideImdbId(!provideImdbId)} />
        </Card>
        <Card className="flex flex-row items-center justify-between p-4 sm:p-6 hover:shadow-lg transition-shadow cursor-pointer">
          <div className="space-y-0.5">
            <h1 className="text-sm font-semibold mb-1">
              Return IMDb ID
            </h1>
            <p className="text-gray-500 text-sm">
              Return only items with IMDb IDs in catalogues for better integration with other addons.
            </p>
          </div>
          <Switch checked={returnImdbId} onCheckedChange={() => setReturnImdbId(!returnImdbId)} />
        </Card>
        <Card className="flex flex-row items-center justify-between p-4 sm:p-6 hover:shadow-lg transition-shadow cursor-pointer">
          <div className="space-y-0.5">
            <h1 className="text-sm font-semibold mb-1">
              Strict Region Filtering
            </h1>
            <p className="text-gray-500 text-sm">
              Restrict results to content available in the selected language region (e.g., Italian to Italy).
              Includes local releases of international content.
            </p>
          </div>
          <Switch checked={strictRegionFilter} onCheckedChange={setStrictRegionFilter} />
        </Card>
        <Card className="flex flex-row items-center justify-between p-4 sm:p-6 hover:shadow-lg transition-shadow cursor-pointer">
          <div className="space-y-0.5">
            <h1 className="text-sm font-semibold mb-1">
              Digital Release Filter
            </h1>
            <p className="text-gray-500 text-sm">
              Hide movies that haven't been released digitally yet. This filters out movies that are only in theaters or haven't been released at all. Movies without digital release data are excluded by default. Applies to movie catalogs only.
            </p>
            <LatestReleasesHint />
          </div>
          <Switch checked={digitalReleaseFilter} onCheckedChange={setDigitalReleaseFilter} />
        </Card>
        <Card className="flex flex-row items-center justify-between gap-4 p-4 sm:p-6 hover:shadow-lg transition-shadow cursor-pointer">
          <div className="space-y-0.5">
            <h1 className="text-sm font-semibold mb-1">
              New Movies Filter
            </h1>
            <p className="text-gray-500 text-sm">
              Applies to movies only. With the Digital Release Filter active, hide movies released (digitally, or in cinemas when digital data is missing) less than this many days ago. Set a custom number of days; 0 disables the age threshold.
            </p>
            <LatestReleasesHint />
          </div>
          <DaysInput
            value={digitalReleaseMinDays}
            onChange={setDigitalReleaseMinDays}
            label="Minimum days since movie release"
          />
        </Card>
        <Card className="flex flex-row items-center justify-between gap-4 p-4 sm:p-6 hover:shadow-lg transition-shadow cursor-pointer">
          <div className="space-y-0.5">
            <h1 className="text-sm font-semibold mb-1">
              Apply release filter to search results
            </h1>
            <p className="text-gray-500 text-sm">
              When enabled, the release filters (movies and TV series, each with its own days value) are also applied to search results. Disable it to show all search results without release filtering.
            </p>
            <LatestReleasesHint />
          </div>
          <Switch checked={applyReleaseFilterToSearch} onCheckedChange={setApplyReleaseFilterToSearch} />
        </Card>
        <Card className="flex flex-row items-center justify-between gap-4 p-4 sm:p-6 hover:shadow-lg transition-shadow cursor-pointer">
          <div className="space-y-0.5">
            <h1 className="text-sm font-semibold mb-1">
              New TV Series Filter
            </h1>
            <p className="text-gray-500 text-sm">
              Hide TV series whose first episode aired less than this many days ago (or hasn't aired yet). Set a custom number of days; 0 disables the age threshold.
            </p>
            <LatestReleasesHint />
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <DaysInput
              value={tvSeriesMinDays}
              onChange={setTvSeriesMinDays}
              label="Minimum days since TV series premiere"
            />
            <Switch checked={tvSeriesReleaseFilter} onCheckedChange={setTvSeriesReleaseFilter} />
          </div>
        </Card>
        <Card className="flex flex-row items-center justify-between gap-4 p-4 sm:p-6 hover:shadow-lg transition-shadow cursor-pointer">
          <div className="space-y-0.5">
            <h1 className="text-sm font-semibold mb-1">
              New Episodes &amp; Seasons Filter
            </h1>
            <p className="text-gray-500 text-sm">
              Hide TV series that had a new episode or a new season released less than this many days ago (specials are ignored). Set a custom number of days (must be greater than 0 to have effect).
            </p>
            <LatestReleasesHint />
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <DaysInput
              value={tvEpisodeMinDays}
              onChange={setTvEpisodeMinDays}
              label="Minimum days since last TV episode or season"
            />
            <Switch checked={tvEpisodeReleaseFilter} onCheckedChange={setTvEpisodeReleaseFilter} />
          </div>
        </Card>
        <Card className="flex flex-row items-center justify-between p-4 sm:p-6 hover:shadow-lg transition-shadow cursor-pointer">
          <div className="space-y-0.5">
            <h1 className="text-sm font-semibold mb-1">Use TMDB prefix</h1>
            <p className="text-gray-500 text-sm">
              Add "TMDB -" prefix to all catalog names for better organization.
            </p>
          </div>
          <Switch checked={tmdbPrefix} onCheckedChange={() => setTmdbPrefix(!tmdbPrefix)} />
        </Card>
        <Card className="flex flex-row items-center justify-between p-6">
          <div className="space-y-0.5">
            <h1 className="text-sm font-semibold mb-1">Hide 'In Cinema' tag</h1>
            <p className="text-gray-500 text-sm">
              Hide the 'In Cinema' tag from posters
            </p>
          </div>
          <Switch checked={hideInCinemaTag} onCheckedChange={setHideInCinemaTag} />
        </Card>
        <Card className="flex flex-row items-center justify-between p-6">
          <div className="space-y-0.5">
            <h1 className="text-sm font-semibold mb-1">Cast count to show</h1>
            <p className="text-gray-500 text-sm">
              Number of cast members to display (minimum 5, maximum 15, or Unlimited)
            </p>
          </div>
          <select
            className="border rounded px-2 py-1 text-sm"
            value={castCount === undefined ? "Unlimited" : castCount}
            onChange={e => {
              const value = e.target.value;
              setCastCount(value === "Unlimited" ? undefined : Number(value));
            }}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={15}>15</option>
            <option value="Unlimited">Unlimited</option>
          </select>
        </Card>
        <Card className="p-6">
          <AgeRatingSelect />
        </Card>
        <Card className="p-6">
          <AgeRatingDisplayToggle />
        </Card>
      </div>
    </main>
  );
};

export default Others;
