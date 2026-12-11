import { createFileRoute } from "@tanstack/react-router";
import { Gallery } from "./-components/gallery";

export const Route = createFileRoute("/(main)/dashboard/gallery")({ component: Page });

function Page() {
  return <Gallery />;
}
