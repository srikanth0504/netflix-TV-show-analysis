import { useState, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { fetchFilters, fetchDashboard } from "./api";
import { CHART_COLORS } from "./constants";
import KPIRow from "./components/KPIRow";
import FilterBar from "./components/FilterBar";
import ChartCard from "./components/ChartCard";
import { DonutChart, PieChartFull } from "./components/PieCharts";
import {
  VerticalBarChart,
  HorizontalBarChart,
  StackedBarChart,
  ColoredBarChart,
} from "./components/BarCharts";
import { GradientAreaChart, GradientLineChart } from "./components/AreaCharts";

export default function App() {
  const [filterOptions, setFilterOptions] = useState(null);
  const [filters, setFilters] = useState({});
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load filter options on mount
  useEffect(() => {
    fetchFilters()
      .then(setFilterOptions)
      .catch((err) => setError("Failed to connect to the backend. Make sure the Flask server is running on port 5001."));
  }, []);

  // Fetch dashboard data whenever filters change
  const loadDashboard = useCallback(async (f) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDashboard(f);
      setDashboard(data);
    } catch (err) {
      setError("Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard(filters);
  }, [filters, loadDashboard]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => setFilters({});

  // Loading state
  if (loading && !dashboard) {
    return (
      <div className="loading-container">
        <div className="loading-spinner" />
        <span className="loading-text">Loading Netflix Analytics...</span>
      </div>
    );
  }

  // Error state
  if (error && !dashboard) {
    return (
      <div className="loading-container">
        <span className="loading-text" style={{ color: "var(--accent-danger)" }}>
          {error}
        </span>
      </div>
    );
  }

  const charts = dashboard?.charts || {};
  const kpis = dashboard?.kpis || {};

  // Determine stacked bar keys from yearlyTypeGrowth data
  const typeKeys =
    charts.yearlyTypeGrowth?.length > 0
      ? Object.keys(charts.yearlyTypeGrowth[0]).filter((k) => k !== "year")
      : [];

  const genreTypeKeys =
    charts.genreByType?.length > 0
      ? Object.keys(charts.genreByType[0]).filter((k) => k !== "genre")
      : [];

  return (
    <div className="dashboard-layout">
      {/* ===== HEADER ===== */}
      <header className="dashboard-header">
        <div className="header-brand">
          <div className="header-logo">N</div>
          <div>
            <div className="header-title">Netflix Analytics Dashboard</div>
            <div className="header-subtitle">Exploratory Data Analysis</div>
          </div>
        </div>
        <div className="header-info">
          <div className="header-badge">
            <span className="dot" />
            {dashboard?.recordCount?.toLocaleString() || 0} Records
          </div>
        </div>
      </header>

      {/* ===== FILTERS ===== */}
      <FilterBar
        filterOptions={filterOptions}
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleReset}
      />

      {/* ===== MAIN CONTENT ===== */}
      <main className="dashboard-content">
        <AnimatePresence mode="wait">
          <motion.div
            key={JSON.stringify(filters)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* KPI Cards */}
            <KPIRow kpis={kpis} />

            {/* Section: Content Overview */}
            <div className="section-row">
              <span className="section-title">Content Overview</span>
              <div className="section-line" />
            </div>

            <div className="chart-grid chart-grid-3col" style={{ marginBottom: 16 }}>
              <ChartCard title="Content Type Distribution" tag="Donut" tagClass="tag-donut" delay={0.1}>
                <DonutChart data={charts.typeDistribution} />
              </ChartCard>

              <ChartCard title="Content by Rating" tag="Bar" tagClass="tag-bar" delay={0.15}>
                <VerticalBarChart
                  data={charts.ratingDistribution}
                  color={CHART_COLORS[1]}
                  gradient={{ start: "#818cf8", end: "#a78bfa" }}
                />
              </ChartCard>

              <ChartCard title="Top 10 Genres" tag="Pie" tagClass="tag-pie" delay={0.2}>
                <PieChartFull data={charts.topGenres} />
              </ChartCard>
            </div>

            {/* Section: Growth & Trends */}
            <div className="section-row">
              <span className="section-title">Growth and Trends</span>
              <div className="section-line" />
            </div>

            <div className="chart-grid chart-grid-2x2" style={{ marginBottom: 16 }}>
              <ChartCard title="Content Added Per Year" tag="Area" tagClass="tag-area" delay={0.25}>
                <GradientAreaChart data={charts.yearlyGrowth} color={CHART_COLORS[0]} id="yearly" />
              </ChartCard>

              <ChartCard title="Movies vs TV Shows (Yearly)" tag="Stacked" tagClass="tag-stacked" delay={0.3}>
                <StackedBarChart
                  data={charts.yearlyTypeGrowth}
                  keys={typeKeys}
                  colors={[CHART_COLORS[0], CHART_COLORS[1]]}
                />
              </ChartCard>

              <ChartCard title="Monthly Addition Pattern" tag="Bar" tagClass="tag-bar" delay={0.35}>
                <ColoredBarChart data={charts.monthlyPattern} />
              </ChartCard>

              <ChartCard title="Release Year Distribution" tag="Line" tagClass="tag-line" delay={0.4}>
                <GradientLineChart
                  data={charts.releaseYearDistribution}
                  color={CHART_COLORS[3]}
                />
              </ChartCard>
            </div>

            {/* Section: Geography & Directors */}
            <div className="section-row">
              <span className="section-title">Geography and Creators</span>
              <div className="section-line" />
            </div>

            <div className="chart-grid chart-grid-2x2" style={{ marginBottom: 16 }}>
              <ChartCard title="Top 10 Countries" tag="Bar" tagClass="tag-bar" delay={0.45}>
                <HorizontalBarChart data={charts.topCountries} />
              </ChartCard>

              <ChartCard title="Top 10 Directors" tag="Bar" tagClass="tag-bar" delay={0.5}>
                <HorizontalBarChart data={charts.topDirectors} />
              </ChartCard>
            </div>

            {/* Section: Deep Dive */}
            <div className="section-row">
              <span className="section-title">Deep Dive</span>
              <div className="section-line" />
            </div>

            <div className="chart-grid chart-grid-2x2">
              <ChartCard title="Genre Split by Content Type" tag="Stacked" tagClass="tag-stacked" delay={0.55}>
                <StackedBarChart
                  data={charts.genreByType}
                  keys={genreTypeKeys}
                  nameKey="genre"
                  colors={[CHART_COLORS[4], CHART_COLORS[5]]}
                />
              </ChartCard>

              <ChartCard title="Movie Duration Distribution" tag="Bar" tagClass="tag-bar" delay={0.6}>
                <VerticalBarChart
                  data={charts.durationDistribution}
                  dataKey="count"
                  nameKey="range"
                  color={CHART_COLORS[8]}
                  gradient={{ start: "#2dd4bf", end: "#34d399" }}
                />
              </ChartCard>
            </div>
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
