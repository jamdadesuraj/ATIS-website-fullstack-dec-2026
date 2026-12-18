import "dotenv/config";
import mongoose from "mongoose";
// adjust the path and export name to match your model
import { WorkProcess } from "../src/app/modules/workProcess/workProcess.model";

const L = (en: string, ar: string) => ({ en, ar });

type Text = ReturnType<typeof L>;

const step = (icon: string, title: Text, subTitle: Text) => ({
  icon,
  title,
  subTitle,
  status: "active" as const,
});

// NOTE: `icon` holds a Lucide icon name (Search, Lightbulb, PenTool, Code, Rocket).
// If your frontend expects something else (image path, SVG), change these values.
const processList = [
  step(
    "Search",
    L("Discover", "الاستكشاف"),
    L(
      "We learn your goals, users and challenges before anything else.",
      "نتعرف على أهدافك ومستخدميك وتحدياتك قبل أي شيء آخر.",
    ),
  ),
  step(
    "Lightbulb",
    L("Plan", "التخطيط"),
    L(
      "A clear roadmap with scope, timeline and milestones.",
      "خارطة طريق واضحة بالنطاق والجدول الزمني والمراحل الرئيسية.",
    ),
  ),
  step(
    "PenTool",
    L("Design", "التصميم"),
    L(
      "Clean, user-focused interfaces you approve before we build.",
      "واجهات نظيفة تركز على المستخدم تعتمدها قبل أن نبدأ البناء.",
    ),
  ),
  step(
    "Code",
    L("Develop", "التطوير"),
    L(
      "Fast, secure and scalable code, tested at every stage.",
      "كود سريع وآمن وقابل للتوسع، يتم اختباره في كل مرحلة.",
    ),
  ),
  step(
    "Rocket",
    L("Launch", "الإطلاق"),
    L(
      "Smooth deployment, then ongoing support as you grow.",
      "نشر سلس يتبعه دعم مستمر مع نموك.",
    ),
  ),
];

const heading = {
  title: L("Our Work", "آلية"),
  highlightText: L("Process", "عملنا"),
  subTitle: L(
    "Five simple steps that take your project from the first idea to a successful launch.",
    "خمس خطوات بسيطة تنقل مشروعك من الفكرة الأولى إلى إطلاق ناجح.",
  ),
};

const seed = async () => {
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error("DATABASE_URL is missing in .env");
  await mongoose.connect(uri);

  const section =
    (await WorkProcess.findOne()) ??
    new WorkProcess({ ...heading, processList: [] });

  let added = 0;
  let updated = 0;

  for (const item of processList) {
    const existing = section.processList.find(
      (p: any) => p.title?.en === item.title.en,
    );
    if (existing) {
      // update in place so re-running refreshes the data
      (existing as any).set(item);
      updated++;
    } else {
      section.processList.push(item as any);
      added++;
    }
  }

  section.markModified("processList");
  await section.save();
  console.log(`Added ${added} steps, updated ${updated}`);
};

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
