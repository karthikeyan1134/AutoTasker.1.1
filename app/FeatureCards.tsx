"use client";

interface Feature {
  icon: string;
  title: string;
  body: string;
}

export default function FeatureCards({ features }: { features: Feature[] }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
      {features.map((f, i) => (
        <FeatureCard key={i} feature={f} />
      ))}
    </div>
  );
}

function FeatureCard({ feature }: { feature: Feature }) {
  return (
    <div
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 14,
        padding: 32,
        cursor: "default",
        transition: "border-color 0.2s, box-shadow 0.2s",
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLDivElement;
        el.style.borderColor = "var(--ink3)";
        el.style.boxShadow = "0 4px 20px rgba(28,25,23,0.07)";
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLDivElement;
        el.style.borderColor = "var(--border)";
        el.style.boxShadow = "none";
      }}
    >
      <span style={{ fontSize: "1.5rem", display: "block", marginBottom: 16 }}>
        {feature.icon}
      </span>
      <h3 style={{ fontSize: "0.95rem", fontWeight: 600, color: "var(--ink)", marginBottom: 8 }}>
        {feature.title}
      </h3>
      <p style={{ fontSize: "0.85rem", color: "var(--ink2)", lineHeight: 1.7 }}>
        {feature.body}
      </p>
    </div>
  );
}
