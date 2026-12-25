import SharedChart from './SharedChart';

export default function AnalyticsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SharedChart />
      {children}
    </>
  );
}
