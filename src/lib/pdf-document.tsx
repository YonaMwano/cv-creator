import React from "react";
import {
  Document,
  Page,
  View,
  Text,
  Image,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";
import type { CVData } from "@/types/cv";

/**
 * Pixel-accurate CV matching the reference design:
 * - Dark navy header banner
 * - Circular photo overlapping header (left)
 * - Left column: Contact, Skills, Languages, Reference
 * - Right column: Profile, Work Experience, Education, Declaration
 * - Vertical timeline with circular icons
 */

const NAVY = "#1B2838";
const NAVY_SOFT = "#2C3E50";
const TEXT = "#2D3748";
const MUTED = "#4A5568";
const LINE = "#CBD5E0";
const ACCENT = "#1B2838";

const styles = StyleSheet.create({
  page: {
    flexDirection: "column",
    backgroundColor: "#FFFFFF",
    fontFamily: "Helvetica",
    fontSize: 10,
    color: TEXT,
  },
  /* ---- HEADER ---- */
  header: {
    backgroundColor: NAVY,
    height: 88,
    width: "100%",
    position: "relative",
  },
  headerTextWrap: {
    position: "absolute",
    left: 150,
    top: 22,
    right: 24,
  },
  headerName: {
    fontSize: 22,
    fontFamily: "Helvetica-Bold",
    color: "#FFFFFF",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  headerTitle: {
    fontSize: 11,
    color: "#A0AEC0",
    marginTop: 6,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  /* ---- PHOTO ---- */
  photoWrap: {
    position: "absolute",
    left: 22,
    top: 28,
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 4,
    borderColor: "#FFFFFF",
    overflow: "hidden",
    backgroundColor: "#E2E8F0",
  },
  photo: {
    width: 110,
    height: 110,
    objectFit: "cover",
  },
  photoPlaceholder: {
    width: 110,
    height: 110,
    backgroundColor: "#CBD5E0",
  },
  /* ---- BODY ---- */
  body: {
    flexDirection: "row",
    flex: 1,
    marginTop: 0,
  },
  leftCol: {
    width: "32%",
    paddingTop: 58,
    paddingLeft: 22,
    paddingRight: 14,
    paddingBottom: 24,
    borderRightWidth: 1,
    borderRightColor: "#EDF2F7",
  },
  rightCol: {
    width: "68%",
    paddingTop: 20,
    paddingLeft: 20,
    paddingRight: 24,
    paddingBottom: 24,
  },
  /* ---- LEFT SECTIONS ---- */
  leftHeading: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: NAVY,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 6,
    paddingBottom: 4,
    borderBottomWidth: 1.5,
    borderBottomColor: NAVY,
  },
  leftSection: {
    marginBottom: 16,
  },
  contactRow: {
    flexDirection: "row",
    marginBottom: 5,
    alignItems: "flex-start",
  },
  contactIcon: {
    width: 12,
    fontSize: 9,
    color: NAVY,
    marginRight: 6,
  },
  contactText: {
    fontSize: 9,
    color: TEXT,
    flex: 1,
    lineHeight: 1.35,
  },
  skillItem: {
    fontSize: 9,
    color: TEXT,
    marginBottom: 4,
    paddingLeft: 2,
    lineHeight: 1.35,
  },
  refName: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: NAVY,
    marginBottom: 2,
  },
  refLine: {
    fontSize: 8.5,
    color: MUTED,
    marginBottom: 1,
  },
  /* ---- RIGHT SECTIONS / TIMELINE ---- */
  rightSection: {
    marginBottom: 14,
    flexDirection: "row",
  },
  timelineCol: {
    width: 28,
    alignItems: "center",
  },
  timelineIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: NAVY,
    justifyContent: "center",
    alignItems: "center",
  },
  timelineIconText: {
    color: "#FFFFFF",
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
  },
  timelineLine: {
    width: 1.5,
    flexGrow: 1,
    backgroundColor: LINE,
    marginTop: 2,
    marginBottom: 2,
    minHeight: 12,
  },
  rightContent: {
    flex: 1,
    paddingLeft: 8,
    paddingBottom: 4,
  },
  rightHeading: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: NAVY,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 6,
    paddingBottom: 4,
    borderBottomWidth: 1.5,
    borderBottomColor: NAVY,
  },
  profileText: {
    fontSize: 9.5,
    color: TEXT,
    lineHeight: 1.5,
    textAlign: "justify",
  },
  jobHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 2,
  },
  jobCompany: {
    fontSize: 10.5,
    fontFamily: "Helvetica-Bold",
    color: NAVY,
    flex: 1,
    paddingRight: 8,
  },
  jobYear: {
    fontSize: 9,
    color: MUTED,
    fontFamily: "Helvetica-Bold",
  },
  jobRole: {
    fontSize: 9.5,
    color: TEXT,
    marginBottom: 3,
  },
  bullet: {
    fontSize: 9,
    color: TEXT,
    marginBottom: 2,
    paddingLeft: 4,
    lineHeight: 1.35,
  },
  eduDegree: {
    fontSize: 10.5,
    fontFamily: "Helvetica-Bold",
    color: NAVY,
    flex: 1,
    paddingRight: 8,
  },
  eduInst: {
    fontSize: 9.5,
    color: TEXT,
    marginBottom: 2,
  },
  declarationText: {
    fontSize: 9,
    color: TEXT,
    fontStyle: "italic",
    lineHeight: 1.45,
  },
  jobBlock: {
    marginBottom: 10,
  },
  eduBlock: {
    marginBottom: 10,
  },
});

function TimelineSection({
  icon,
  title,
  children,
  isLast = false,
}: {
  icon: string;
  title: string;
  children: React.ReactNode;
  isLast?: boolean;
}) {
  return (
    <View style={styles.rightSection} wrap={false}>
      <View style={styles.timelineCol}>
        <View style={styles.timelineIcon}>
          <Text style={styles.timelineIconText}>{icon}</Text>
        </View>
        {!isLast && <View style={styles.timelineLine} />}
      </View>
      <View style={styles.rightContent}>
        <Text style={styles.rightHeading}>{title}</Text>
        {children}
      </View>
    </View>
  );
}

export function CVDocument({ data }: { data: CVData }) {
  const skills = data.skills || [];
  const languages = data.languages || [];
  const work = data.work_experience || [];
  const education = data.education || [];
  const refs = data.references_list || [];
  const hasPhoto =
    data.photo_url &&
    (data.photo_url.startsWith("data:") || data.photo_url.startsWith("http"));

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header banner */}
        <View style={styles.header}>
          <View style={styles.headerTextWrap}>
            <Text style={styles.headerName}>
              {(data.full_name || "YOUR NAME").toUpperCase()}
            </Text>
            <Text style={styles.headerTitle}>
              {(data.title || "PROFESSIONAL").toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Circular photo overlapping header */}
        <View style={styles.photoWrap}>
          {hasPhoto ? (
            // eslint-disable-next-line jsx-a11y/alt-text
            <Image src={data.photo_url!} style={styles.photo} />
          ) : (
            <View style={styles.photoPlaceholder} />
          )}
        </View>

        {/* Two-column body */}
        <View style={styles.body}>
          {/* LEFT */}
          <View style={styles.leftCol}>
            <View style={styles.leftSection}>
              <Text style={styles.leftHeading}>Contact</Text>
              {data.phone ? (
                <View style={styles.contactRow}>
                  <Text style={styles.contactIcon}>T</Text>
                  <Text style={styles.contactText}>{data.phone}</Text>
                </View>
              ) : null}
              {data.email ? (
                <View style={styles.contactRow}>
                  <Text style={styles.contactIcon}>E</Text>
                  <Text style={styles.contactText}>{data.email}</Text>
                </View>
              ) : null}
              {data.address ? (
                <View style={styles.contactRow}>
                  <Text style={styles.contactIcon}>A</Text>
                  <Text style={styles.contactText}>{data.address}</Text>
                </View>
              ) : null}
            </View>

            <View style={styles.leftSection}>
              <Text style={styles.leftHeading}>Skills</Text>
              {skills.map((s, i) => (
                <Text key={i} style={styles.skillItem}>
                  •  {s}
                </Text>
              ))}
            </View>

            <View style={styles.leftSection}>
              <Text style={styles.leftHeading}>Languages</Text>
              {languages.map((l, i) => (
                <Text key={i} style={styles.skillItem}>
                  •  {l.name} ({l.level})
                </Text>
              ))}
            </View>

            <View style={styles.leftSection}>
              <Text style={styles.leftHeading}>Reference</Text>
              {refs.length === 0 ? (
                <Text style={styles.refLine}>Available upon request</Text>
              ) : (
                refs.map((r, i) => (
                  <View key={i} style={{ marginBottom: 8 }}>
                    <Text style={styles.refName}>{r.name}</Text>
                    {r.title ? (
                      <Text style={styles.refLine}>{r.title}</Text>
                    ) : null}
                    {r.phone ? (
                      <Text style={styles.refLine}>Phone: {r.phone}</Text>
                    ) : null}
                    {r.email ? (
                      <Text style={styles.refLine}>Email: {r.email}</Text>
                    ) : null}
                  </View>
                ))
              )}
            </View>
          </View>

          {/* RIGHT with timeline */}
          <View style={styles.rightCol}>
            <TimelineSection icon="P" title="Profile">
              <Text style={styles.profileText}>
                {data.profile_text || ""}
              </Text>
            </TimelineSection>

            <TimelineSection icon="W" title="Work Experience">
              {work.map((w, i) => (
                <View key={i} style={styles.jobBlock}>
                  <View style={styles.jobHeader}>
                    <Text style={styles.jobCompany}>{w.company}</Text>
                    <Text style={styles.jobYear}>{w.year}</Text>
                  </View>
                  {w.role ? (
                    <Text style={styles.jobRole}>{w.role}</Text>
                  ) : null}
                  {(w.bullets || []).filter(Boolean).map((b, j) => (
                    <Text key={j} style={styles.bullet}>
                      •  {b}
                    </Text>
                  ))}
                </View>
              ))}
            </TimelineSection>

            <TimelineSection icon="E" title="Education">
              {education.map((e, i) => (
                <View key={i} style={styles.eduBlock}>
                  <View style={styles.jobHeader}>
                    <Text style={styles.eduDegree}>{e.degree}</Text>
                    <Text style={styles.jobYear}>{e.years}</Text>
                  </View>
                  <Text style={styles.eduInst}>{e.institution}</Text>
                </View>
              ))}
            </TimelineSection>

            <TimelineSection icon="D" title="Declaration" isLast>
              <Text style={styles.declarationText}>
                {data.declaration || ""}
              </Text>
            </TimelineSection>
          </View>
        </View>
      </Page>
    </Document>
  );
}
