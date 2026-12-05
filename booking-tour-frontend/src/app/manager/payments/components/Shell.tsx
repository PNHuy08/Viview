import Link from "next/link";
import { ReactNode } from "react";

export function ManagerPageHeader({
  title,
  breadcrumb,
  actions,
}: {
  title: string;
  breadcrumb: string;
  actions?: ReactNode;
}) {
  return (
    <div className="admindek-page-header">
      <div className="admindek-page-title-wrap">
        <h1>{title}</h1>
        <div className="admindek-breadcrumb">
          <Link href="/">Trang chủ</Link>
          <span>/</span>
          <Link href="/manager">Manager</Link>
          <span>/</span>
          <span>{breadcrumb}</span>
        </div>
      </div>
      {actions && <div className="admindek-page-actions">{actions}</div>}
    </div>
  );
}
