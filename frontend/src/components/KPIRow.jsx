import { motion } from "framer-motion";

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: "easeOut" },
  }),
};

const accentColors = [
  "var(--accent-primary)",
  "var(--accent-secondary)",
  "var(--accent-success)",
  "var(--accent-warning)",
];

export default function KPIRow({ kpis }) {
  if (!kpis) return null;

  const cards = [
    { label: "Total Titles", value: kpis.totalTitles?.toLocaleString(), sub: kpis.yearRange },
    { label: "Movies", value: kpis.totalMovies?.toLocaleString(), sub: `${((kpis.totalMovies / kpis.totalTitles) * 100).toFixed(1)}% of total` },
    { label: "TV Shows", value: kpis.totalShows?.toLocaleString(), sub: `${((kpis.totalShows / kpis.totalTitles) * 100).toFixed(1)}% of total` },
    { label: "Countries", value: kpis.totalCountries?.toLocaleString(), sub: `${kpis.totalDirectors?.toLocaleString()} directors` },
  ];

  return (
    <div className="kpi-row">
      {cards.map((card, i) => (
        <motion.div
          className="kpi-card"
          key={card.label}
          custom={i}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
        >
          <span className="kpi-label">{card.label}</span>
          <span className="kpi-value" style={{ color: accentColors[i] }}>
            {card.value}
          </span>
          <span className="kpi-sub">{card.sub}</span>
        </motion.div>
      ))}
    </div>
  );
}
