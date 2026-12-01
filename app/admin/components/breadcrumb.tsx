import { ChevronRight } from "lucide-react";
import Link from "next/link";

type BreadcrumbItem = { label: string; href?: string };

/** Migas de pan del panel. Los nombres largos se recortan para no ocupar dos líneas en el celular. */
export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Ubicación en el panel" className="mb-6 text-sm">
      <ol className="flex min-w-0 items-center gap-1.5">
        {items.map((item, i) => (
          <li key={i} className={`flex min-w-0 items-center gap-1.5 ${i === items.length - 1 ? "flex-1" : "shrink-0"}`}>
            {i > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0 text-on-surface-variant" aria-hidden="true" />}
            {item.href ? (
              <Link
                href={item.href}
                className="max-w-48 truncate text-on-surface-variant transition-colors hover:text-on-surface"
              >
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="truncate font-medium text-on-surface">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
