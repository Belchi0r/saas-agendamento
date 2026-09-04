import React from "react";
import "@/components/design-lab-v2/v2.css";
import { V2LabHeader } from "@/components/design-lab-v2/v2-shared";

export const metadata = {
  title: "Design Lab V2 · Edmar Barberia",
};

export default function DesignLabV2Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="dl-v2-scope">
      <V2LabHeader />
      {children}
    </div>
  );
}
