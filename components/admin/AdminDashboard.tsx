"use client";

import { useQuery } from "convex/react";
import { PageHeader } from "@/components/ui/PageHeader";
import { ErrorNotice, LoadingState } from "@/components/ui/StatusMessages";
import { api } from "@/convex/_generated/api";
import { AdminLenders } from "./AdminLenders";
import { AdminListings } from "./AdminListings";
import { AdminLoans } from "./AdminLoans";

export function AdminDashboard() {
  const me = useQuery(api.users.me);
  if (me === undefined) return <LoadingState />;
  // A friendly stop for non-admins; the admin queries would refuse them anyway.
  if (me?.role !== "admin") return <ErrorNotice message="This page is for admins only." />;
  return (
    <>
      <PageHeader title="Admin" description="Moderate listings, see every loan and recognise trusted lenders." />
      <AdminListings />
      <AdminLenders />
      <AdminLoans />
    </>
  );
}
