import type { Metadata } from "next";
import { Survey } from "@/components/Survey";
import { survey } from "@/lib/survey";

export const metadata: Metadata = { title: `${survey.title} Answer by talking` };

export default function Page() {
  return <Survey />;
}
