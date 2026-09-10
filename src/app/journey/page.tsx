import { PageHeading } from "@/components/page-heading";
import { JourneyTimeline, PlaceExplorer } from "@/components/journey-explorer";
import { places } from "@/data/personal";
import { timeline } from "@/data/portfolio";
import { pageMetadata } from "@/lib/site";
export const metadata = pageMetadata(
  "The journey",
  "Places lived in, places explored, and an academic and engineering journey through Bangladesh.",
  "/journey",
);
export default function JourneyPage() {
  return (
    <>
      <PageHeading
        number="02"
        label="PLACES, PEOPLE & PROGRESS"
        title="The places change."
        emphasis="The curiosity stays."
        description="From Rangamati to Mayeni, through university and into new ideas. A growing collection of the chapters that make me who I am."
      />
      <div className="wrap">
        <PlaceExplorer places={places} />
        <JourneyTimeline events={timeline} />
      </div>
    </>
  );
}
