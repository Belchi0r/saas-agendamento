import { notFound, redirect } from "next/navigation";

export default function DesignLabV2Index() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  redirect("/design-lab-v2/customer");
}
