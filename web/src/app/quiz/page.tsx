import { pageMeta } from "@/lib/seo";
import { Quiz } from "@/components/Quiz";

export const metadata = pageMeta({
  title: "Beauty archetype quiz: free, 2 minutes",
  description:
    "Ten quick questions about how you like to look and feel. Find which of the 12 beauty archetypes is yours, with its makeup, hair and signature lip. Free, no sign-up.",
  path: "/quiz",
});

export default function QuizPage() {
  return <Quiz />;
}
