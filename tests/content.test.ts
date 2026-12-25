import { test } from "node:test";
import assert from "node:assert/strict";
import {
  profile,
  projects,
  timeline,
  photographs,
} from "../src/data/portfolio";
import { places, music, chess } from "../src/data/personal";
import { cloudinaryUrl, photoUrl, parsePhotographs } from "../src/lib/media";
import { dateLabel } from "../src/lib/dates";

test("public profile projection does not expose private facts or extraction notes", () => {
  assert.equal(profile.email, "rifatahsan39@gmail.com");
  assert.equal("phone" in profile, false);
  assert.equal("github_email" in profile, false);
  assert.equal("source" in profile, false);
});
test("unknown personal details and project dates remain absent", () => {
  for (const place of places) {
    assert.equal(place.date, undefined);
    assert.equal(place.latitude, undefined);
  }
  assert.equal(music.recordings.length, 0);
  assert.equal(chess.rating, undefined);
  for (const event of timeline.filter((e) => e.type === "project"))
    assert.equal(event.date, undefined);
  assert.equal(projects.length, 2);
  assert.equal(
    projects.find((p) => p.id === "eid-cricket-fest")?.live,
    "https://eid-cricket-fest.vercel.app/",
  );
  assert.equal(projects.find((p) => p.id === "shopyonline")?.live, null);
  assert.equal(
    profile.linkedin,
    "https://www.linkedin.com/in/rifatahasanpulock",
  );
});
test("timeline and gallery identifiers are unique", () => {
  assert.equal(new Set(timeline.map((e) => e.id)).size, timeline.length);
  assert.equal(new Set(photographs.map((p) => p.id)).size, photographs.length);
});
test("Cloudinary delivery escapes asset paths and bounds responsive widths", () => {
  assert.equal(
    cloudinaryUrl("portfolio/a photo", 5000, "my-cloud"),
    "https://res.cloudinary.com/my-cloud/image/upload/f_auto,q_auto,w_2560,c_limit/portfolio/a%20photo",
  );
  assert.throws(() => cloudinaryUrl("../private", 500, "my-cloud"));
  assert.throws(() => cloudinaryUrl("photo", 500, "bad/cloud"));
  assert.throws(() =>
    photoUrl({
      id: "bad",
      imageUrl: "https://untrusted.test/image.jpg",
    } as never),
  );
});

test("gallery content rejects missing alt text, duplicates, and invalid dimensions", () => {
  const valid = {
    id: "test",
    title: "Test frame",
    alt: "Test image",
    width: 100,
    height: 100,
    imageUrl: "/test.png",
    category: "Nature",
    tags: [],
  };
  assert.equal(parsePhotographs([valid]).length, 1);
  assert.throws(() => parsePhotographs([{ ...valid, alt: "" }]));
  assert.throws(() => parsePhotographs([valid, valid]));
  assert.throws(() => parsePhotographs([{ ...valid, width: -1 }]));
  assert.throws(() => cloudinaryUrl("asset", NaN, "cloud"));
});
test("timeline dates support known years, months, and full dates without inventing precision", () => {
  assert.equal(dateLabel("2023"), "2023");
  assert.equal(dateLabel("2023-01"), "Jan 2023");
  assert.equal(dateLabel("2023-01-19"), "Jan 19, 2023");
});
