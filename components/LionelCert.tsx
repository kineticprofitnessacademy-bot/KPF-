import Image from "next/image";
import Link from "next/link";
import styles from "./LionelCert.module.css";

/* Approved Lionel University recognition copy — keep wording exactly as approved */
export const LIONEL_COPY = {
  apt: "KPF’s Advanced Personal Trainer Certification is Cert+ recognized by Lionel University connecting professional fitness education with a pathway to U.S. college credit.",
  edge: "KPF is officially Cert+ recognized by Lionel University, giving our students a significant professional edge in the Indian fitness market with a pathway to pursue US college credits.",
  reviewed:
    "KPF’s Advanced Personal Trainer Certification and supervised internship have been academically reviewed by Lionel University and earned Cert+ proving our syllabus matches international educational standards.",
  bridge:
    "Your KPF training can take you further. Our Cert+ recognized Advanced Personal Trainer Certification and supervised internship provide eligible learners a direct bridge to international academic milestones.",
  official:
    "Our course is officially Cert+ recognized by Lionel University, combining elite practical mastery with trusted international validation.",
  headline:
    "KPF + Lionel University: Creating a Pathway from Professional Fitness Education to U.S. College Credit",
};

function Seal({ size = 64 }: { size?: number }) {
  return (
    <span className={styles.seal} style={{ width: size, height: size }}>
      <Image
        src="/images/lionel-university-logo.jpg"
        alt="Lionel University seal"
        width={size}
        height={size}
        className={styles.sealImg}
      />
    </span>
  );
}

/* Compact pill — hero, footer */
export function LionelBadge({ href = "/about#recognition", align = "left" }: { href?: string; align?: "left" | "center" }) {
  return (
    <Link href={href} className={`${styles.badge} ${align === "center" ? styles.badgeCenter : ""}`}>
      <Seal size={38} />
      <span className={styles.badgeText}>
        <span className={styles.badgeKicker}>Cert+ Recognized</span>
        <span className={styles.badgeName}>by Lionel University</span>
      </span>
    </Link>
  );
}

/* Full section — variants choose which approved lines are shown */
type Variant = "home" | "program" | "about";

export default function LionelCert({ variant, id, dark = true }: { variant: Variant; id?: string; dark?: boolean }) {
  const content = {
    home: {
      title: LIONEL_COPY.headline,
      lead: LIONEL_COPY.edge,
      points: [LIONEL_COPY.reviewed],
      cta: { href: "/programs/advanced-personal-training", label: "View Certification →" },
    },
    program: {
      title: "Cert+ Recognized by Lionel University",
      lead: LIONEL_COPY.apt,
      points: [LIONEL_COPY.reviewed, LIONEL_COPY.bridge],
      cta: { href: "/apply", label: "Apply Now →" },
    },
    about: {
      title: LIONEL_COPY.headline,
      lead: LIONEL_COPY.official,
      points: [LIONEL_COPY.reviewed, LIONEL_COPY.bridge],
      cta: { href: "/programs/advanced-personal-training", label: "Explore the Certification →" },
    },
  }[variant];

  return (
    <section id={id} className={`section ${dark ? "section-darker" : "section-dark"}`}>
      <div className="container">
        <div className={styles.panel}>
          <div className={styles.sealCol}>
            <Seal size={132} />
            <span className={styles.certPlus}>Cert+</span>
          </div>
          <div className={styles.copy}>
            <span className="section-label">International Recognition</span>
            <h2 className={styles.title}>{content.title}</h2>
            <p className={styles.lead}>{content.lead}</p>
            <ul className={styles.points}>
              {content.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <Link href={content.cta.href} className="btn-gold">
              {content.cta.label}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
