import "dotenv/config";
import mongoose from "mongoose";
// adjust the path and export name to match your model
import { TechStack } from "../src/app/modules/techStack/techStack.model";

const L = (en: string, ar: string) => ({ en, ar });

type Text = ReturnType<typeof L>;

// Category labels shown under each card and used by the filter buttons
const CAT = {
  frontend: L("FRONTEND", "الواجهة الأمامية"),
  backend: L("BACKEND", "الواجهة الخلفية"),
  cms: L("CMS", "أنظمة إدارة المحتوى"),
  mobile: L("MOBILE", "تطبيقات الجوال"),
  database: L("DATABASE", "قواعد البيانات"),
  design: L("DESIGN", "التصميم"),
};

const tech = (logo: string, title: Text, subTitle: Text) => ({
  logo,
  title,
  subTitle,
  status: "active" as const,
});

// NOTE: replace the logo paths with your real uploaded logos
const category = [
  tech("/img/tech/bootstrap.png", L("Bootstrap", "بوتستراب"), CAT.frontend),
  tech("/img/tech/wordpress.png", L("WordPress", "ووردبريس"), CAT.cms),
  tech("/img/tech/woocommerce.png", L("WooCommerce", "ووكومرس"), CAT.cms),
  tech("/img/tech/umbraco.png", L("Umbraco", "أمبراكو"), CAT.cms),
  tech("/img/tech/nodejs.png", L("Node.js", "نود جي إس"), CAT.backend),
  tech("/img/tech/php.png", L("PHP", "بي إتش بي"), CAT.backend),
  tech("/img/tech/react.png", L("React", "ريأكت"), CAT.frontend),
  tech(
    "/img/tech/sql-server.png",
    L("SQL Server", "إس كيو إل سيرفر"),
    CAT.database,
  ),
  tech("/img/tech/swift.png", L("Swift", "سويفت"), CAT.mobile),
  tech("/img/tech/kotlin.png", L("Kotlin", "كوتلن"), CAT.mobile),
  tech("/img/tech/mysql.png", L("MySQL", "ماي إس كيو إل"), CAT.database),
  tech("/img/tech/figma.png", L("Figma", "فيجما"), CAT.design),
];

const heading = {
  title: L("Our Tech Stack", "حزمتنا التقنية"),
  highlightText: L("And Technology", "والتقنيات"),
  subTitle: L(
    "A comprehensive list of the technologies and tools we use to build fast, secure and scalable digital products.",
    "قائمة شاملة بالتقنيات والأدوات التي نستخدمها لبناء منتجات رقمية سريعة وآمنة وقابلة للتوسع.",
  ),
};

const seed = async () => {
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error("DATABASE_URL is missing in .env");
  await mongoose.connect(uri);

  const section =
    (await TechStack.findOne()) ?? new TechStack({ ...heading, category: [] });

  let added = 0;
  let updated = 0;

  for (const item of category) {
    const existing = section.category.find(
      (c: any) => c.title?.en === item.title.en,
    );
    if (existing) {
      // update in place so re-running refreshes the data
      (existing as any).set(item);
      updated++;
    } else {
      section.category.push(item as any);
      added++;
    }
  }

  section.markModified("category");
  await section.save();
  console.log(`Added ${added} technologies, updated ${updated}`);
};

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
