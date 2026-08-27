import { lazy } from 'react';

// Insights pulls the whole charting stack with it; loading it lazily keeps
// that off the entry bundle for every page that is not insights.
export const LazyInsights = lazy(() =>
    import('./Insights.tsx').then((module) => ({ default: module.Insights })),
);
