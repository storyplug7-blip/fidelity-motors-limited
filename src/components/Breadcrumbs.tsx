import { Link } from "react-router-dom";

interface BreadcrumbItem {
  name: string;
  path?: string;
}

export default function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm">
      <ol className="flex flex-wrap items-center gap-1.5 text-navy-500">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={i} className="flex items-center gap-1.5">
              {item.path && !isLast ? (
                <Link
                  to={item.path}
                  className="hover:text-navy-900 transition-colors"
                >
                  {item.name}
                </Link>
              ) : (
                <span aria-current={isLast ? "page" : undefined} className="text-navy-800 font-medium">
                  {item.name}
                </span>
              )}
              {!isLast && <span aria-hidden="true" className="text-navy-300">/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
