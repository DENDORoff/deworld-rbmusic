export default function Loading() {
  return (
    <div className="container-shell section-space" aria-busy="true" aria-live="polite">
      <div style={{ maxWidth: 760 }}>
        <div style={{ height: 14, width: 160, background: "#2a302d", borderRadius: 999, marginBottom: 24 }} />
        <div style={{ height: 48, width: "min(560px, 100%)", background: "#2a302d", borderRadius: 10, marginBottom: 16 }} />
        <div style={{ height: 20, width: "min(640px, 100%)", background: "#232927", borderRadius: 8, marginBottom: 10 }} />
        <div style={{ height: 20, width: "min(520px, 100%)", background: "#232927", borderRadius: 8, marginBottom: 40 }} />
      </div>
      <div style={{ display: "grid", gap: 0, borderTop: "1px solid var(--line)" }}>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} style={{ paddingTop: 20, paddingBottom: 20, borderBottom: "1px solid var(--line)", display: "grid", gridTemplateColumns: "minmax(0,1.5fr) minmax(0,0.8fr) auto", gap: 24 }}>
            <div>
              <div style={{ height: 22, width: "min(320px, 80%)", background: "#262c2a", borderRadius: 8, marginBottom: 12 }} />
              <div style={{ height: 14, width: "min(260px, 70%)", background: "#202524", borderRadius: 7 }} />
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <div style={{ height: 44, width: 110, background: "#232927", borderRadius: 10 }} />
              <div style={{ height: 44, width: 140, background: "#1f2a25", borderRadius: 10 }} />
            </div>
            <div style={{ height: 40, width: 120, background: "#222826", borderRadius: 10 }} />
          </div>
        ))}
      </div>
      <p className="sr-only">Загрузка каталога…</p>
    </div>
  );
}
