import "dotenv/config";
import mongoose from "mongoose";
// adjust the path and export name to match your model
import { CareerBenefits } from "../src/app/modules/careerBenifits/careerBenifits.model";

const L = (en: string, ar: string) => ({ en, ar });

type Text = ReturnType<typeof L>;

const benefit = (icon: string, title: Text, desc: Text) => ({
  icon,
  title,
  desc,
  status: "active" as const,
});

// NOTE: `icon` holds a Lucide icon name. Change it if your frontend expects something else.
const benefits = [
  benefit(
    "CircleDollarSign",
    L("Competitive Salary", "الراتب التنافسي"),
    L(
      "We offer competitive compensation packages, comprehensive benefits, and various perks designed to reward your skills and hard work.",
      "نقدم حزم تعويضات تنافسية ومزايا شاملة وامتيازات متنوعة صُممت لمكافأة مهاراتك وجهدك.",
    ),
  ),
  benefit(
    "TrendingUp",
    L("Career Growth", "النمو الوظيفي"),
    L(
      "We prioritize employee development. From ongoing training to opportunities for advancement, we invest in your long-term success.",
      "نعطي الأولوية لتطوير الموظفين. من التدريب المستمر إلى فرص الترقي، نستثمر في نجاحك على المدى الطويل.",
    ),
  ),
  benefit(
    "Lightbulb",
    L("Innovative Environment", "بيئة مبتكرة"),
    L(
      "We foster a culture of creativity and encourage fresh ideas and perspectives. Your innovative spirit will help shape what we build next.",
      "نعزز ثقافة الإبداع ونشجع الأفكار والرؤى الجديدة. وروحك المبتكرة ستساعد في تشكيل ما سنبنيه لاحقاً.",
    ),
  ),
  benefit(
    "Users",
    L("Team Collaboration", "العمل الجماعي"),
    L(
      "Experience the power of teamwork. We believe in collective success and offer a collaborative atmosphere where everyone grows together.",
      "اختبر قوة العمل الجماعي. نؤمن بالنجاح المشترك ونوفر أجواء تعاونية ينمو فيها الجميع معاً.",
    ),
  ),
  benefit(
    "Scale",
    L("Work-Life Balance", "التوازن بين العمل والحياة"),
    L(
      "We value your well-being. Enjoy a healthy work-life balance, flexible schedules, and a supportive team that respects your time.",
      "نقدّر رفاهيتك. استمتع بتوازن صحي بين العمل والحياة وجداول مرنة وفريق داعم يحترم وقتك.",
    ),
  ),
  benefit(
    "Target",
    L("Impactful Work", "عمل مؤثر"),
    L(
      "Make a difference. Join us in projects and initiatives that contribute to our mission and leave a positive mark on our clients.",
      "اصنع فرقاً. انضم إلينا في مشاريع ومبادرات تخدم رسالتنا وتترك أثراً إيجابياً لدى عملائنا.",
    ),
  ),
  benefit(
    "HeartHandshake",
    L("Diversity and Inclusion", "التنوع والشمول"),
    L(
      "Embrace diversity. We celebrate differences and foster an inclusive workplace where all voices are heard, valued and respected.",
      "احتضن التنوع. نحتفي بالاختلاف وننمّي بيئة عمل شاملة تُسمع فيها كل الأصوات وتُقدَّر وتُحترم.",
    ),
  ),
  benefit(
    "Award",
    L("Commitment to Excellence", "الالتزام بالتميز"),
    L(
      "Join a team that strives for excellence in everything we do. Be part of an organization known for its dedication and quality.",
      "انضم إلى فريق يسعى إلى التميز في كل ما نفعله. كن جزءاً من مؤسسة معروفة بتفانيها وجودتها.",
    ),
  ),
];

const heading = {
  title: L("Why Work", "لماذا تعمل"),
  highlightText: L("With Us", "معنا"),
  subTitle: L(
    "Eight reasons talented people choose to build their careers with us.",
    "ثمانية أسباب تجعل أصحاب المواهب يختارون بناء مسيرتهم المهنية معنا.",
  ),
};

const seed = async () => {
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error("DATABASE_URL is missing in .env");
  await mongoose.connect(uri);

  // find the array field in YOUR schema automatically (it is not called "benefits")
  const paths = CareerBenefits.schema.paths as Record<string, any>;
  const arrayKey = Object.keys(paths).find(
    (k) => paths[k].instance === "Array",
  );
  if (!arrayKey) {
    throw new Error(
      `No array field found in the schema. Fields: ${Object.keys(paths).join(", ")}`,
    );
  }

  // show the field names of one array item so you can compare with this script
  const itemFields = Object.keys(paths[arrayKey].schema?.paths ?? {});
  console.log(`Array field: "${arrayKey}"`);
  console.log(`Item fields: ${itemFields.join(", ")}`);

  const missing = Object.keys(benefits[0]).filter(
    (k) => !itemFields.includes(k),
  );
  if (missing.length) {
    console.warn(
      `WARNING: these fields are not in your schema and will be dropped: ${missing.join(", ")}`,
    );
  }

  const section =
    (await CareerBenefits.findOne()) ?? new CareerBenefits({ ...heading });

  const list = section.get(arrayKey);

  let added = 0;
  let updated = 0;

  for (const item of benefits) {
    const existing = list.find((b: any) => b.title?.en === item.title.en);
    if (existing) {
      // update in place so re-running refreshes the data
      (existing as any).set(item);
      updated++;
    } else {
      list.push(item as any);
      added++;
    }
  }

  section.markModified(arrayKey);
  await section.save();
  console.log(`Added ${added} benefits, updated ${updated}`);
};

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
