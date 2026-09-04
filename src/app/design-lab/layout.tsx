import React from "react";
import "@/components/design-lab/design-lab.css";
import { DesignLabNav } from "@/components/design-lab/DesignLabNav";

export const metadata = {
  title: "Design Lab · Edmar Barberia",
  description: "Ambiente isolado de validação e refinamento da nova direção visual premium.",
};

export default function DesignLabLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="design-lab-scope min-h-screen bg-[var(--dl-canvas)]">
      <DesignLabNav />
      {children}
    </div>
  );
}
