import { useMemo, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { fetchRecommendations } from '../api/agroApi.js';
import { Spinner } from '../components/ui/Spinner.jsx';

const SOIL_OPTIONS = [
  { value: 'loam', label: 'Loam' },
  { value: 'clay', label: 'Clay' },
  { value: 'sand', label: 'Sand' },
  { value: 'silt', label: 'Silt' },
  { value: 'peat', label: 'Peat' },
];

function ResultCards({ payload }) {
  if (!payload) return null;
  return (
    <div className="mt-10 space-y-6">
      <div className="flex flex-col gap-2 rounded-2xl border border-agro-800 bg-agro-900/40 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">
            Snapshot
          </p>
          <p className="text-lg font-semibold text-white">{payload.location}</p>
          <p className="text-sm text-slate-400">
            Soil:{' '}
            <span className="text-agro-200">{payload.soilType}</span>
            {payload.cacheHit ? (
              <span className="ml-2 rounded-full bg-agro-800 px-2 py-0.5 text-xs text-agro-200">
                Cached weather (Redis)
              </span>
            ) : (
              <span className="ml-2 rounded-full bg-agro-800 px-2 py-0.5 text-xs text-agro-200">
                Fresh weather
              </span>
            )}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm sm:text-right">
          <div>
            <p className="text-slate-500">Temperature</p>
            <p className="font-semibold text-white">
              {payload.weather.temperatureC.toFixed(1)}°C
            </p>
          </div>
          <div>
            <p className="text-slate-500">Rain (recent)</p>
            <p className="font-semibold text-white">
              {payload.weather.rainfallMm.toFixed(1)} mm
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {payload.recommendations.map((item) => (
          <article
            key={item.rank}
            className="relative overflow-hidden rounded-2xl border border-agro-800 bg-gradient-to-br from-agro-900/80 to-agro-950 p-5 shadow-lg shadow-black/20"
          >
            <div className="absolute right-4 top-4 text-4xl font-bold text-agro-800">
              #{item.rank}
            </div>
            <p className="text-xs uppercase tracking-wide text-slate-500">
              Recommended crop
            </p>
            <h3 className="mt-1 text-2xl font-semibold text-white">
              {item.cropName}
            </h3>
            <p className="mt-3 text-sm text-slate-400">
              Match score blends temperature fit, recent rainfall, and soil
              affinity.
            </p>
            <dl className="mt-5 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Score</dt>
                <dd className="font-semibold text-agro-200">{item.score}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Temperature</dt>
                <dd className="text-white">{item.temperatureC.toFixed(1)}°C</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Rainfall</dt>
                <dd className="text-white">{item.rainfallMm.toFixed(1)} mm</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </div>
  );
}

export function HomePage() {
  const [location, setLocation] = useState('');
  const [soilType, setSoilType] = useState('loam');

  const mutation = useMutation({
    mutationFn: () =>
      fetchRecommendations({
        location: location.trim(),
        soilType,
      }),
  });

  const errorMessage = useMemo(() => {
    const err = mutation.error;
    if (!err) return '';
    if (err.response?.data?.error) return String(err.response.data.error);
    return err.message || 'Something went wrong';
  }, [mutation.error]);

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-agro-800 bg-agro-900/30 p-6 sm:p-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-sm font-medium text-agro-300">
            Location + soil intelligence
          </p>
          <h1 className="text-3xl font-semibold text-white sm:text-4xl">
            Crop recommendations powered by live weather
          </h1>
          <p className="text-sm leading-relaxed text-slate-400 sm:text-base">
            Enter a location OpenWeatherMap can resolve, pick a soil type, and
            receive the top three scored crops. Weather is cached in Redis for
            20 minutes and every run is stored for analytics.
          </p>
        </div>

        <form
          className="mt-8 grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            mutation.mutate();
          }}
        >
          <label className="space-y-2 text-sm text-slate-300 sm:col-span-2">
            <span className="font-medium text-slate-200">Location</span>
            <input
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Dhaka, BD or London, GB"
              className="w-full rounded-xl border border-agro-800 bg-agro-950/80 px-4 py-3 text-white outline-none ring-agro-500/40 placeholder:text-slate-600 focus:border-agro-500 focus:ring"
            />
          </label>

          <label className="space-y-2 text-sm text-slate-300">
            <span className="font-medium text-slate-200">Soil type</span>
            <select
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
              className="w-full rounded-xl border border-agro-800 bg-agro-950/80 px-4 py-3 text-white outline-none focus:border-agro-500 focus:ring focus:ring-agro-500/40"
            >
              {SOIL_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={mutation.isPending}
              className="inline-flex w-full items-center justify-center rounded-xl bg-agro-500 px-4 py-3 text-sm font-semibold text-agro-950 transition hover:bg-agro-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {mutation.isPending ? 'Analyzing…' : 'Get recommendations'}
            </button>
          </div>
        </form>

        {errorMessage ? (
          <p className="mt-4 rounded-xl border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-200">
            {errorMessage}
          </p>
        ) : null}
      </section>

      {mutation.isPending ? <Spinner label="Fetching weather and scoring crops" /> : null}

      {!mutation.isPending && mutation.data ? (
        <ResultCards payload={mutation.data} />
      ) : null}
    </div>
  );
}
