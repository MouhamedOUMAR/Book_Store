import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslationContent } from '../hooks/useTranslationContent'

interface BreadcrumbItem {
  label: string;
  path: string;
}

interface BreadcrumbsProps {
  // Optional: A custom array of breadcrumbs if dynamic generation is not sufficient
  customCrumbs?: BreadcrumbItem[];
}

const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ customCrumbs }) => {
  const location = useLocation();
  const { t } = useTranslationContent();

  const pathnames = location.pathname.split('/').filter((x) => x);

  const breadcrumbs: BreadcrumbItem[] = customCrumbs || [
    {
      label: t('breadcrumbs.home', 'Home'),
      path: '/'
    },
    ...pathnames.map((value, index) => {
      const to = `/${pathnames.slice(0, index + 1).join('/')}`;
      const lastSegment = value.replace(/[-_]/g, ' '); // Replace hyphens/underscores with spaces
      // Attempt to translate the segment or format it nicely
      const label = t(`breadcrumbs.${lastSegment.toLowerCase()}`, lastSegment.charAt(0).toUpperCase() + lastSegment.slice(1));
      return { label, path: to };
    })
  ];

  return (
    <nav className="flex py-4" aria-label="Breadcrumb">
      <ol className="inline-flex items-center space-x-1 md:space-x-2 rtl:space-x-reverse">
        {breadcrumbs.map((crumb, index) => {
          const isLast = index === breadcrumbs.length - 1;
          return (
            <li key={crumb.path} className="inline-flex items-center">
              {index > 0 && (
                <svg
                  className="rtl:rotate-180 w-3 h-3 text-gray-400 mx-1"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 6 10"
                >
                  <path
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="m1 9 4-4-4-4"
                  />
                </svg>
              )}
              {isLast ? (
                <span className="ms-1 text-sm font-medium text-gray-700 md:ms-2 dark:text-gray-400">
                  {crumb.label}
                </span>
              ) : (
                <Link
                  to={crumb.path}
                  className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-blue-600 dark:text-gray-400 dark:hover:text-white"
                >
                  {crumb.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs; 