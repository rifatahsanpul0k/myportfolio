"use client";

import { photoCategories, type PhotographMetadata } from "@/data/models";

type Props = {
  value: PhotographMetadata;
  onChange: (value: PhotographMetadata) => void;
  idPrefix: string;
  disabled?: boolean;
};

export function PhotoMetadataFields({
  value,
  onChange,
  idPrefix,
  disabled = false,
}: Props) {
  function update<Key extends keyof PhotographMetadata>(
    key: Key,
    next: PhotographMetadata[Key],
  ) {
    onChange({ ...value, [key]: next });
  }

  const id = (name: string) => `${idPrefix}-${name}`;
  return (
    <div className="admin-form-grid">
      <div className="field">
        <label htmlFor={id("title")}>Title</label>
        <input
          id={id("title")}
          className="field-input"
          value={value.title}
          onChange={(event) => update("title", event.target.value)}
          maxLength={160}
          required
          disabled={disabled}
        />
      </div>
      <div className="field">
        <label htmlFor={id("alt")}>Alt text</label>
        <input
          id={id("alt")}
          className="field-input"
          value={value.alt}
          onChange={(event) => update("alt", event.target.value)}
          maxLength={300}
          required
          disabled={disabled}
        />
      </div>
      <div className="field">
        <label htmlFor={id("category")}>Category</label>
        <select
          id={id("category")}
          className="field-input"
          value={value.category}
          onChange={(event) =>
            update(
              "category",
              event.target.value as PhotographMetadata["category"],
            )
          }
          disabled={disabled}
        >
          {photoCategories.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor={id("location")}>
          Location <span>(optional)</span>
        </label>
        <input
          id={id("location")}
          className="field-input"
          value={value.location || ""}
          onChange={(event) => update("location", event.target.value)}
          maxLength={160}
          disabled={disabled}
        />
      </div>
      <div className="field">
        <label htmlFor={id("date")}>
          Photo date <span>(optional)</span>
        </label>
        <input
          id={id("date")}
          className="field-input"
          type="date"
          value={value.date || ""}
          onChange={(event) => update("date", event.target.value)}
          disabled={disabled}
        />
      </div>
      <div className="field">
        <label htmlFor={id("tags")}>
          Tags <span>(comma separated)</span>
        </label>
        <input
          id={id("tags")}
          className="field-input"
          value={value.tags.join(", ")}
          onChange={(event) =>
            update(
              "tags",
              event.target.value
                .split(",")
                .map((tag) => tag.trim())
                .filter(Boolean),
            )
          }
          maxLength={1000}
          disabled={disabled}
        />
      </div>
      <div className="field">
        <label htmlFor={id("camera")}>
          Camera <span>(optional)</span>
        </label>
        <input
          id={id("camera")}
          className="field-input"
          value={value.camera || ""}
          onChange={(event) => update("camera", event.target.value)}
          maxLength={120}
          disabled={disabled}
        />
      </div>
      <div className="field">
        <label htmlFor={id("lens")}>
          Lens <span>(optional)</span>
        </label>
        <input
          id={id("lens")}
          className="field-input"
          value={value.lens || ""}
          onChange={(event) => update("lens", event.target.value)}
          maxLength={120}
          disabled={disabled}
        />
      </div>
      <div className="field admin-form-wide">
        <label htmlFor={id("description")}>
          Description <span>(optional)</span>
        </label>
        <textarea
          id={id("description")}
          className="field-input"
          value={value.description || ""}
          onChange={(event) => update("description", event.target.value)}
          maxLength={600}
          rows={3}
          disabled={disabled}
        />
      </div>
      <div className="field admin-form-wide">
        <label htmlFor={id("story")}>
          Story <span>(optional)</span>
        </label>
        <textarea
          id={id("story")}
          className="field-input"
          value={value.story || ""}
          onChange={(event) => update("story", event.target.value)}
          maxLength={1000}
          rows={4}
          disabled={disabled}
        />
      </div>
      <label className="admin-checkbox">
        <input
          type="checkbox"
          checked={value.featured}
          onChange={(event) => update("featured", event.target.checked)}
          disabled={disabled}
        />
        <span>Feature this photograph</span>
      </label>
    </div>
  );
}
