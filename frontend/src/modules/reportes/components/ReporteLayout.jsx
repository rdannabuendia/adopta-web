import PropTypes from "prop-types";
import Alert from "../../../components/ui/Alert";
import BarChart from "../../../components/ui/BarChart";
import Card from "../../../components/ui/Card";
import { StatGrid } from "../../../components/ui/StatCard";
import PageHeader from "../../../components/layout/PageHeader";
import { REPORTES_BREADCRUMB } from "../../../constants/reportes";
import ReportesNav from "./ReportesNav";
import "../../../styles/Reportes.css";

export default function ReporteLayout({ title, description, loading, error, columns = 4, cards, chartTitle, chartNote, serie, unit, children }) {
  return (
    <>
      <PageHeader breadcrumbs={REPORTES_BREADCRUMB} title={title} description={description} />
      <ReportesNav />

      {error && <Alert variant="error" className="reportes-alert">{error}</Alert>}
      {loading && !cards && <p className="reportes-state">Cargando…</p>}

      {cards && (
        <>
          <StatGrid columns={columns}>{cards}</StatGrid>

          <Card padded className="reportes-chart">
            <h2 className="reportes-chart__title">{chartTitle}</h2>
            {chartNote && <p className="reportes-chart__note">{chartNote}</p>}
            <BarChart
              title={chartTitle}
              unit={unit}
              data={(serie ?? []).map((s) => ({ label: s.etiqueta, value: s.valor }))}
            />
          </Card>

          {children}
        </>
      )}
    </>
  );
}

ReporteLayout.propTypes = {
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  loading: PropTypes.bool,
  error: PropTypes.string,
  columns: PropTypes.number,
  cards: PropTypes.node,
  chartTitle: PropTypes.string,
  chartNote: PropTypes.string,
  serie: PropTypes.arrayOf(PropTypes.shape({
    etiqueta: PropTypes.string,
    valor: PropTypes.number,
  })),
  unit: PropTypes.string,
  children: PropTypes.node,
};
