export function PlaceholderPage({ title, phase }: { title: string; phase: string }) {
  return (
    <section style={{ padding: "22px 26px" }}>
      <h2>{title}</h2>
      <p style={{ color: "var(--muted)" }}>
        This screen is routed in the production shell. The working implementation is still the
        prototype in <code>legacy/app</code> until {phase} lands. Nothing here is presented as a
        finished feature.
      </p>
    </section>
  );
}
