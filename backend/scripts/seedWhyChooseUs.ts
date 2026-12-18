import "dotenv/config";
import mongoose from "mongoose";
// adjust the path and export name to match your model
import { WhyChooseUs } from "../src/app/modules/whyUs/whyUs.model";

const L = (en: string, ar: string) => ({ en, ar });

type Text = ReturnType<typeof L>;

const feature = (icon: string, title: Text, desc: Text) => ({
  icon,
  title,
  desc,
});

// NOTE: `icon` holds a Lucide icon name (Users, Zap, ShieldCheck, Headphones, Wallet, Award).
// If your frontend expects something else (image path, SVG), change these values.
const features = [
  feature(
    "Users",
    L("Expert Team", "فريق خبراء"),
    L(
      "Experienced engineers and designers who deliver quality work.",
      "مهندسون ومصممون ذوو خبرة يقدمون عملاً عالي الجودة.",
    ),
  ),
  feature(
    "Zap",
    L("On-time Delivery", "التسليم في الموعد"),
    L(
      "Clear timelines and milestones, and we stick to them.",
      "جداول زمنية ومراحل واضحة، ونلتزم بها.",
    ),
  ),
  feature(
    "ShieldCheck",
    L("Secure & Reliable", "آمن وموثوق"),
    L(
      "Security and stability built into every solution we ship.",
      "الأمان والاستقرار مدمجان في كل حل نقدمه.",
    ),
  ),
  feature(
    "Headphones",
    L("24/7 Support", "دعم على مدار الساعة"),
    L(
      "Fast help whenever you need it, even after launch.",
      "مساعدة سريعة وقتما تحتاجها، حتى بعد الإطلاق.",
    ),
  ),
  feature(
    "Wallet",
    L("Transparent Pricing", "أسعار شفافة"),
    L(
      "Honest quotes with no hidden costs or surprises.",
      "عروض أسعار صادقة بلا تكاليف خفية أو مفاجآت.",
    ),
  ),
  feature(
    "Award",
    L("Proven Results", "نتائج مثبتة"),
    L(
      "A track record of happy clients across many industries.",
      "سجل حافل من العملاء الراضين في مختلف القطاعات.",
    ),
  ),
];

const heading = {
  title: L("Why Choose", "لماذا"),
  highlightText: L("Us", "تختارنا"),
  subTitle: L(
    "Six reasons businesses trust us to build, secure and support their technology.",
    "ست أسباب تجعل الشركات تثق بنا في بناء تقنياتها وحمايتها ودعمها.",
  ),
  isDeleted: false,
};

const seed = async () => {
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error("DATABASE_URL is missing in .env");
  await mongoose.connect(uri);

  const section =
    (await WhyChooseUs.findOne()) ??
    new WhyChooseUs({ ...heading, features: [] });

  let added = 0;
  let updated = 0;

  for (const item of features) {
    const existing = section.features.find(
      (f: any) => f.title?.en === item.title.en,
    );
    if (existing) {
      // update in place so re-running refreshes the data
      (existing as any).set(item);
      updated++;
    } else {
      section.features.push(item as any);
      added++;
    }
  }

  section.markModified("features");
  await section.save();
  console.log(`Added ${added} features, updated ${updated}`);
};

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
