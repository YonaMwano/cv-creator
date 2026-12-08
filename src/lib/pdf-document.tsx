import React from "react";
import {
  Document,
  Page,
  View,
  Text,
  Image,
  StyleSheet,
} from "@react-pdf/renderer";
import type { CVData } from "@/types/cv";

const NAVY = "#1B2838";
const TEXT = "#2D3748";
const MUTED = "#4A5568";
const LINE = "#CBD5E0";
const SOFT = "#EDF2F7";

const s = StyleSheet.create({
  page: {
    backgroundColor: "#FFFFFF",
    fontFamily: "Helvetica",
    fontSize: 10,
    color: TEXT,
  },
  header: {
    backgroundColor: NAVY,
    height: 90,
    width: "100%",
  },
  headerInner: {
    marginLeft: 148,
    marginTop: 24,
    marginRight: 24,
  },
  name: {
    fontSize: 20,
    fontFamily: "Helvetica-Bold",
    color: "#FFFFFF",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 10,
    color: "#A0AEC0",
    marginTop: 6,
    letterSpacing: 1.8,
    textTransform: "uppercase",
  },
  body: {
    flexDirection: "row",
    flexGrow: 1,
  },
  left: {
    width: "33%",
    paddingTop: 56,
    paddingLeft: 20,
    paddingRight: 12,
    paddingBottom: 20,
    borderRightWidth: 1,
    borderRightColor: SOFT,
  },
  right: {
    width: "67%",
    paddingTop: 18,
    paddingLeft: 14,
    paddingRight: 22,
    paddingBottom: 20,
  },
  photoBox: {
    position: "absolute",
    left: 22,
    top: 30,
    width: 108,
    height: 108,
    borderRadius: 54,
    borderWidth: 4,
    borderColor: "#FFFFFF",
    overflow: "hidden",
    backgroundColor: "#E2E8F0",
  },
  photo: {
    width: 108,
    height: 108,
    objectFit: "cover",
  },
  leftH: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: NAVY,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 6,
    paddingBottom: 4,
    borderBottomWidth: 1.5,
    borderBottomColor: NAVY,
  },
  leftBlock: { marginBottom: 14 },
  contactLine: {
    fontSize: 8.5,
    color: TEXT,
    marginBottom: 4,
    lineHeight: 1.35,
  },
  bullet: {
    fontSize: 8.5,
    color: TEXT,
    marginBottom: 3,
    lineHeight: 1.35,
  },
  refName: {
    fontSize: 9.5,
    fontFamily: "Helvetica-Bold",
    color: NAVY,
    marginBottom: 2,
  },
  refMeta: { fontSize: 8, color: MUTED, marginBottom: 1 },
  row: { flexDirection: "row", marginBottom: 12 },
  timeline: { width: 26, alignItems: "center" },
  icon: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: NAVY,
    justifyContent: "center",
    alignItems: "center",
  },
  iconTxt: { color: "#FFFFFF", fontSize: 7, fontFamily: "Helvetica-Bold" },
  line: {
    width: 1.5,
    flexGrow: 1,
    backgroundColor: LINE,
    marginTop: 3,
    marginBottom: 2,
    minHeight: 10,
  },
  content: { flex: 1, paddingLeft: 8 },
  rightH: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: NAVY,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 6,
    paddingBottom: 4,
    borderBottomWidth: 1.5,
    borderBottomColor: NAVY,
  },
  profile: {
    fontSize: 9,
    color: TEXT,
    lineHeight: 1.5,
    textAlign: "justify",
  },
  jobHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  company: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: NAVY,
    flex: 1,
    paddingRight: 6,
  },
  year: { fontSize: 8.5, color: MUTED, fontFamily: "Helvetica-Bold" },
  role: { fontSize: 9, color: TEXT, marginBottom: 3 },
  jobBullet: {
    fontSize: 8.5,
    color: TEXT,
    marginBottom: 2,
    paddingLeft: 2,
    lineHeight: 1.35,
  },
  jobBlock: { marginBottom: 9 },
  declaration: {
    fontSize: 8.5,
    color: TEXT,
    fontStyle: "italic",
    lineHeight: 1.45,
  },
});

function parseList(val: unknown): string[] {
  if (Array.isArray(val)) return val.map(String).filter(Boolean);
  if (typeof val === "string") {
    try {
      const j = JSON.parse(val);
      if (Array.isArray(j)) return j.map(String).filter(Boolean);
    } catch {
      return val.split(/[,;\n]/).map((x) => x.trim()).filter(Boolean);
    }
  }
  return [];
}

function parseObjArray<T>(val: unknown): T[] {
  if (Array.isArray(val)) return val as T[];
  if (typeof val === "string") {
    try {
      const j = JSON.parse(val);
      if (Array.isArray(j)) return j as T[];
    } catch {
      return [];
    }
  }
  return [];
}

export function CVDocument({ data }: { data: CVData }) {
  const skills = parseList(data.skills);
  const languages = parseObjArray<{ name: string; level: string }>(data.languages);
  const work = parseObjArray<{
    company: string;
    role: string;
    year: string;
    bullets: string[];
  }>(data.work_experience);
  const education = parseObjArray<{
    degree: string;
    institution: string;
    years: string;
  }>(data.education);
  const refs = parseObjArray<{
    name: string;
    title: string;
    phone: string;
    email: string;
  }>(data.references_list);

  const photo =
    data.photo_url &&
    typeof data.photo_url === "string" &&
    (data.photo_url.startsWith("data:image") ||
      data.photo_url.startsWith("http://") ||
      data.photo_url.startsWith("https://"))
      ? data.photo_url
      : null;

  return (
    <Document title={(data.full_name || "CV") + " Resume"} author="AI CV Creator">
      <Page size="A4" style={s.page}>
        <View style={s.header}>
          <View style={s.headerInner}>
            <Text style={s.name}>{(data.full_name || "YOUR NAME").toUpperCase()}</Text>
            <Text style={s.title}>{(data.title || "PROFESSIONAL").toUpperCase()}</Text>
          </View>
        </View>

        <View style={s.photoBox}>
          {photo ? (
            <Image src={photo} style={s.photo} />
          ) : (
            <View style={{ width: 108, height: 108, backgroundColor: "#CBD5E0" }} />
          )}
        </View>

        <View style={s.body}>
          <View style={s.left}>
            <View style={s.leftBlock}>
              <Text style={s.leftH}>Contact</Text>
              {data.phone ? <Text style={s.contactLine}>{data.phone}</Text> : null}
              {data.email ? <Text style={s.contactLine}>{data.email}</Text> : null}
              {data.address ? <Text style={s.contactLine}>{data.address}</Text> : null}
            </View>

            <View style={s.leftBlock}>
              <Text style={s.leftH}>Skills</Text>
              {skills.length === 0 ? (
                <Text style={s.bullet}>-</Text>
              ) : (
                skills.map((sk, i) => (
                  <Text key={i} style={s.bullet}>{"•  " + sk}</Text>
                ))
              )}
            </View>

            <View style={s.leftBlock}>
              <Text style={s.leftH}>Languages</Text>
              {languages.length === 0 ? (
                <Text style={s.bullet}>-</Text>
              ) : (
                languages.map((l, i) => (
                  <Text key={i} style={s.bullet}>
                    {"•  " + l.name + (l.level ? " (" + l.level + ")" : "")}
                  </Text>
                ))
              )}
            </View>

            <View style={s.leftBlock}>
              <Text style={s.leftH}>Reference</Text>
              {refs.length === 0 ? (
                <Text style={s.refMeta}>Available upon request</Text>
              ) : (
                refs.map((r, i) => (
                  <View key={i} style={{ marginBottom: 7 }}>
                    <Text style={s.refName}>{r.name}</Text>
                    {r.title ? <Text style={s.refMeta}>{r.title}</Text> : null}
                    {r.phone ? <Text style={s.refMeta}>{"Phone: " + r.phone}</Text> : null}
                    {r.email ? <Text style={s.refMeta}>{"Email: " + r.email}</Text> : null}
                  </View>
                ))
              )}
            </View>
          </View>

          <View style={s.right}>
            <View style={s.row} wrap={false}>
              <View style={s.timeline}>
                <View style={s.icon}><Text style={s.iconTxt}>P</Text></View>
                <View style={s.line} />
              </View>
              <View style={s.content}>
                <Text style={s.rightH}>Profile</Text>
                <Text style={s.profile}>{data.profile_text || ""}</Text>
              </View>
            </View>

            <View style={s.row}>
              <View style={s.timeline}>
                <View style={s.icon}><Text style={s.iconTxt}>W</Text></View>
                <View style={s.line} />
              </View>
              <View style={s.content}>
                <Text style={s.rightH}>Work Experience</Text>
                {work.map((w, i) => (
                  <View key={i} style={s.jobBlock} wrap={false}>
                    <View style={s.jobHead}>
                      <Text style={s.company}>{w.company || ""}</Text>
                      <Text style={s.year}>{w.year || ""}</Text>
                    </View>
                    {w.role ? <Text style={s.role}>{w.role}</Text> : null}
                    {(Array.isArray(w.bullets) ? w.bullets : [])
                      .filter(Boolean)
                      .map((b, j) => (
                        <Text key={j} style={s.jobBullet}>{"•  " + b}</Text>
                      ))}
                  </View>
                ))}
              </View>
            </View>

            <View style={s.row}>
              <View style={s.timeline}>
                <View style={s.icon}><Text style={s.iconTxt}>E</Text></View>
                <View style={s.line} />
              </View>
              <View style={s.content}>
                <Text style={s.rightH}>Education</Text>
                {education.map((e, i) => (
                  <View key={i} style={s.jobBlock} wrap={false}>
                    <View style={s.jobHead}>
                      <Text style={s.company}>{e.degree || ""}</Text>
                      <Text style={s.year}>{e.years || ""}</Text>
                    </View>
                    <Text style={s.role}>{e.institution || ""}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={s.row} wrap={false}>
              <View style={s.timeline}>
                <View style={s.icon}><Text style={s.iconTxt}>D</Text></View>
              </View>
              <View style={s.content}>
                <Text style={s.rightH}>Declaration</Text>
                <Text style={s.declaration}>{data.declaration || ""}</Text>
              </View>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}
