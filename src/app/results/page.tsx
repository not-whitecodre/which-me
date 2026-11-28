import type { Metadata } from "next";
import ResultsView from "@/components/ResultsView";

export const metadata: Metadata = {
  title: "How people chose | Which Me?",
  description: "A live tally of how visitors reacted to the two portfolio designs in the Which Me? experiment.",
};

export default function ResultsPage() {
  return <ResultsView />;
}
