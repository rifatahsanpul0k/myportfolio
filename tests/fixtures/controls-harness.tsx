import { createRoot } from "react-dom/client";
import { useState } from "react";
import { Button, Field } from "../../src/components/controls";
function ControlsHarness() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [count, setCount] = useState(0);
  return (
    <div className="wrap">
      <h1>Controls</h1>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (!event.currentTarget.checkValidity()) {
            setError("Enter a valid email address.");
            return;
          }
          setError("");
          setLoading(true);
          setCount((value) => value + 1);
        }}
      >
        <Field
          label="Email address"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          hint="Used to reply to your message."
          error={error}
        />
        <Field label="Read-only note" value="Available to read" readOnly />
        <Field label="Unavailable field" disabled />
        <Button type="submit" loading={loading} loadingLabel="Saving…">
          Save
        </Button>
        <Button variant="secondary" disabled>
          Unavailable action
        </Button>
        <p role="status">{count} action</p>
      </form>
    </div>
  );
}
createRoot(document.getElementById("controls-test")!).render(
  <ControlsHarness />,
);
