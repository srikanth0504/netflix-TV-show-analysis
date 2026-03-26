import { motion } from "framer-motion";

export default function ChartCard({ title, tag, tagClass, children, delay = 0 }) {
  return (
    <motion.div
      className="chart-card"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: "easeOut" }}
    >
      <div className="chart-card-header">
        <h3 className="chart-card-title">{title}</h3>
        {tag && <span className={`chart-card-tag ${tagClass || ""}`}>{tag}</span>}
      </div>
      <div className="chart-body">{children}</div>
    </motion.div>
  );
}
