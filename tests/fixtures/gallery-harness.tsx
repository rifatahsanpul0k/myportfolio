import { createRoot } from "react-dom/client";
import { Gallery } from "../../src/components/gallery";
import type { Photograph } from "../../src/data/models";

// Test-only data. This harness is never routed or bundled into the application.
const photos: Photograph[] = [
  {
    id: "fixture-a",
    title: "Test frame A",
    alt: "Green test rectangle",
    width: 600,
    height: 400,
    category: "Nature",
    tags: [],
    imageUrl: "/fixture-a.png",
  },
  {
    id: "fixture-b",
    title: "Test frame B",
    alt: "Blue test rectangle",
    width: 600,
    height: 400,
    category: "Landscape",
    tags: [],
    imageUrl: "/fixture-b.png",
    story: "Test story for keyboard navigation.",
  },
];
createRoot(document.getElementById("gallery-test")!).render(
  <main>
    <h1>Gallery component test</h1>
    <Gallery photos={photos} />
  </main>,
);
