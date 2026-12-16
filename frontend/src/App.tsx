import { lazy, Suspense, useEffect, useState } from "react";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { KPIRow } from "@/components/dashboard/kpi-row";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  parseFinancialMovements,
  type FinancialMovement,
  type KPIMetrics,
  type MonthlyDataPoint,
} from "@/lib/financial-types";
import { computeKPIs, computeMonthlyData } from "@/lib/financial-utils";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";
const API_ENDPOINT = `${API_BASE_URL}/api/v1/metrics`;

const IncomeOutcomeChart = lazy(() =>
  import("@/components/dashboard/income-outcome-chart").then((module) => ({
    default: module.IncomeOutcomeChart,
  }))
);
const ProfitPercentChart = lazy(() =>
  import("@/components/dashboard/profit-percent-chart").then((module) => ({
    default: module.ProfitPercentChart,
  }))
);

async function fetchFinancialData(): Promise<FinancialMovement[]> {
  try {
    const response = await fetch(API_ENDPOINT, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.detail || `API Error: ${response.statusText} (${response.status})`
      );
    }
    
    return parseFinancialMovements(await response.json());
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    throw new Error(`Failed to fetch financial data: ${message}`);
  }
}

function ChartLoadingPlaceholder() {
  return (
    <Card className="border-border/60">
      <CardHeader className="pb-4">
        <Skeleton className="h-5 w-52" />
        <Skeleton className="mt-1 h-3 w-64" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-[280px] w-full rounded-lg" />
      </CardContent>
    </Card>
  );
}

function App() {
  const [dashboardData, setDashboardData] = useState<{
    metrics: KPIMetrics;
    monthlyData: MonthlyDataPoint[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchFinancialData()
      .then((movements) => {
        if (movements.length === 0) {
          setError("No data available from the API.");
          return;
        }
        setDashboardData({
          metrics: computeKPIs(movements),
          monthlyData: computeMonthlyData(movements),
        });
        setError(null);
      })
      .catch((err) => {
        setError(
          err instanceof Error
            ? err.message
            : "No se pudo cargar la información financiera. Revisa la conexión con el backend."
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <main
      className="dark min-h-screen bg-background text-foreground"
      aria-busy={loading}
    >
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8">
          <DashboardHeader period="2024 - Full Year" />

          {loading ? (
            <p className="sr-only" role="status">
              Loading financial metrics and charts.
            </p>
          ) : null}

          {error ? (
            <div
              className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive-foreground"
              role="alert"
            >
              <strong>Error:</strong> {error}
            </div>
          ) : null}

          <section aria-label="Key performance indicators">
            <KPIRow metrics={dashboardData?.metrics ?? null} loading={loading} />
          </section>

          <section
            aria-label="Financial charts"
            className="grid grid-cols-1 gap-4 xl:grid-cols-2"
          >
            <Suspense fallback={<ChartLoadingPlaceholder />}>
              <IncomeOutcomeChart
                data={dashboardData?.monthlyData ?? []}
                loading={loading}
              />
            </Suspense>
            <Suspense fallback={<ChartLoadingPlaceholder />}>
              <ProfitPercentChart
                data={dashboardData?.monthlyData ?? []}
                loading={loading}
              />
            </Suspense>
          </section>
        </div>
      </div>
    </main>
  );
}

export default App;
