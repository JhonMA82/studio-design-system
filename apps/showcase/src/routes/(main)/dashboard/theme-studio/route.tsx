import { createFileRoute } from "@tanstack/react-router";
import { ThemeStudio } from "@/studio-theme-editor/ThemeStudio";

export const Route = createFileRoute("/(main)/dashboard/theme-studio")({ component: Page });

function Page() {
  return <ThemeStudio />;
}
