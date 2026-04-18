import { LoadingPanel } from '@/components/common/LoadingPanel';
import { useDateRange, useMessages } from '@/components/hooks';
import { useWebsiteStatsQuery } from '@/components/hooks/queries/useWebsiteStatsQuery';
import { MetricCard } from '@/components/metrics/MetricCard';
import { MetricsBar } from '@/components/metrics/MetricsBar';
import { formatLongNumber, formatShortTime } from '@/lib/format';

export function WebsiteMetricsBar({
  websiteId,
  compareMode,
}: {
  websiteId: string;
  showChange?: boolean;
  compareMode?: boolean;
}) {
  const { isAllTime, dateCompare } = useDateRange();
  const { t, labels, getErrorMessage } = useMessages();
  const { data, isLoading, isFetching, error } = useWebsiteStatsQuery({
    websiteId,
    compare: compareMode ? dateCompare?.compare : undefined,
  });

  const { pageviews, visitors, visits, bounces, totaltime, comparison } = data || {};

  const safeDivide = (numerator: number, denominator: number, defaultValue = 0) => {
    return denominator && denominator !== 0 ? numerator / denominator : defaultValue;
  };

  const metrics = data && visits !== undefined
    ? [
        {
          value: visitors,
          label: t(labels.visitors),
          change: comparison ? visitors - comparison.visitors : 0,
          formatValue: formatLongNumber,
        },
        {
          value: visits,
          label: t(labels.visits),
          change: comparison ? visits - comparison.visits : 0,
          formatValue: formatLongNumber,
        },
        {
          value: pageviews,
          label: t(labels.views),
          change: comparison ? pageviews - comparison.pageviews : 0,
          formatValue: formatLongNumber,
        },
        {
          label: t(labels.bounceRate),
          value: safeDivide(Math.min(visits, bounces), visits, 0) * 100,
          prev: comparison ? safeDivide(Math.min(comparison.visits, comparison.bounces), comparison.visits, 0) * 100 : 0,
          change: comparison
            ? safeDivide(Math.min(visits, bounces), visits, 0) * 100 -
              safeDivide(Math.min(comparison.visits, comparison.bounces), comparison.visits, 0) * 100
            : 0,
          formatValue: n => `${Math.round(+n)}%`,
          reverseColors: true,
        },
        {
          label: t(labels.visitDuration),
          value: safeDivide(totaltime, visits, 0),
          prev: comparison ? safeDivide(comparison.totaltime, comparison.visits, 0) : 0,
          change: comparison ? safeDivide(totaltime, visits, 0) - safeDivide(comparison.totaltime, comparison.visits, 0) : 0,
          formatValue: n =>
            `${+n < 0 ? '-' : ''}${formatShortTime(Math.abs(~~n), ['m', 's'], ' ')}`,
        },
      ]
    : null;

  return (
    <LoadingPanel
      data={metrics}
      isLoading={isLoading}
      isFetching={isFetching}
      error={getErrorMessage(error)}
      minHeight="136px"
    >
      <MetricsBar>
        {metrics?.map(({ label, value, prev, change, formatValue, reverseColors }) => {
          return (
            <MetricCard
              key={label}
              value={value}
              previousValue={prev}
              label={label}
              change={change}
              formatValue={formatValue}
              reverseColors={reverseColors}
              showChange={!isAllTime}
            />
          );
        })}
      </MetricsBar>
    </LoadingPanel>
  );
}
