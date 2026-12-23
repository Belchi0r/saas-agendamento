import React from "react";
import { notFound } from "next/navigation";
import "@/components/design-lab-v2/v2.css";
import { V2LabHeader } from "@/components/design-lab-v2/v2-shared";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Design Lab V2 · Edmar Barberia",
};

export default function DesignLabV2Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <div className="dl-v2-scope">
      <V2LabHeader />
      {children}
    </div>
  );
}
