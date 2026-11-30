import PropTypes from "prop-types";
import Breadcrumbs from "../ui/Breadcrumbs";

export default function PageHeader({ title, description, breadcrumbs = [], actions }) {
  return (
    <header className="page-header">
      <div className="page-header__text">
        <Breadcrumbs items={breadcrumbs} className="page-header__crumbs" />
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
    </header>
  );
}

PageHeader.propTypes = {
  title: PropTypes.node.isRequired,
  description: PropTypes.node,
  breadcrumbs: PropTypes.arrayOf(PropTypes.shape({
    label: PropTypes.string.isRequired,
    to: PropTypes.string,
  })),
  actions: PropTypes.node,
};
