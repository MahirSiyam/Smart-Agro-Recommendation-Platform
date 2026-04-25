import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { fetchAnalytics } from '../api/agroApi.js';
import { Spinner } from '../components/ui/Spinner.jsx';

const axisStyle = { fill: '#94a3b8', fontSize: 12 };
const gridColor = '#1f3a32';

function ChartCard({ title, subtitle, children }) {
  return (
    <section className="rounded-3xl border border-agro-800 bg-agro-900/30 p-5 sm:p-6">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        <p className="text-sm text-slate-400">{subtitle}</p>
      </div>
      <div className="h-72 w-full">{children}</div>
    </section>
  );
}

export function DashboardPage() {
  const { data, isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['analytics'],
    queryFn: fetchAnalytics,
  });

  if (isPending) {
    return <Spinner label="Loading analytics" />;
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-900/60 bg-red-950/30 p-6 text-sm text-red-100">
        <p className="font-semibold">Could not load analytics</p>
        <p className="mt-2 text-red-200/90">
          {error?.response?.data?.error || error.message}
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 rounded-lg bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
        >
          Retry
        </button>
      </div>
    );
  }

  const topCrops =
    data.topCrops?.map((c) => ({
      name: c.cropName,
      count: c.count,
    })) ?? [];

  const byLocation =
    data.byLocation?.map((l) => ({
      name: l.location.length > 18 ? `${l.location.slice(0, 18)}…` : l.location,
      full: l.location,
      count: l.count,
    })) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-agro-300">Dashboard</p>
          <h1 className="text-3xl font-semibold text-white">Recommendation analytics</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Visualize historical recommendation volume by crop and by location.
            Data comes from the MySQL recommendations table populated on each
            successful request.
          </p>
        </div>
        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="self-start rounded-xl border border-agro-700 bg-agro-900 px-4 py-2 text-sm font-medium text-white hover:bg-agro-800 disabled:opacity-60"
        >
          {isFetching ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Most recommended crops"
          subtitle="Total saved recommendation rows grouped by crop."
        >
          {topCrops.length === 0 ? (
            <p className="text-sm text-slate-500">
              No data yet — run a few recommendations from the home page.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topCrops} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="name" tick={axisStyle} axisLine={{ stroke: gridColor }} />
                <YAxis allowDecimals={false} tick={axisStyle} axisLine={{ stroke: gridColor }} />
                <Tooltip
                  cursor={{ fill: 'rgba(61, 143, 108, 0.08)' }}
                  contentStyle={{
                    background: '#0f1c17',
                    border: '1px solid #1f4a3a',
                    borderRadius: 12,
                    color: '#e2e8f0',
                  }}
                />
                <Bar dataKey="count" fill="#5cb88e" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard
          title="Recommendations per location"
          subtitle="Counts grouped by the queried location string."
        >
          {byLocation.length === 0 ? (
            <p className="text-sm text-slate-500">
              No data yet — try different cities on the home page.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={byLocation}
                layout="vertical"
                margin={{ top: 10, right: 16, left: 8, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={axisStyle} axisLine={{ stroke: gridColor }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={120}
                  tick={axisStyle}
                  axisLine={{ stroke: gridColor }}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(61, 143, 108, 0.08)' }}
                  formatter={(value, _name, props) => [value, 'Count']}
                  labelFormatter={(_label, payload) => payload?.[0]?.payload?.full || ''}
                  contentStyle={{
                    background: '#0f1c17',
                    border: '1px solid #1f4a3a',
                    borderRadius: 12,
                    color: '#e2e8f0',
                  }}
                />
                <Bar dataKey="count" fill="#3d8f6c" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>
    </div>
  );
}
