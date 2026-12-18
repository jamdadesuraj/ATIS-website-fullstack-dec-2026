import "dotenv/config";
import mongoose from "mongoose";
// adjust the path and export name to match your model
import { Terms } from "../src/app/modules/terms/terms.model";

const L = (en: string, ar: string) => ({ en, ar });

// `content` is HTML (your API says it comes from a rich-text editor)
const contentEn = `
<h2>1. Acceptance of Terms</h2>
<p>By visiting our website or using our services, you agree to these Terms and Conditions. If you do not agree with any part of them, please do not use our website or services.</p>

<h2>2. Our Services</h2>
<p>We provide software and technology services, including AI solutions (chatbots, automation, computer vision and predictive analytics), mobile apps, websites, e-commerce stores, and the supply, installation and support of IT equipment. The exact scope of each project is described in a written proposal or agreement that we agree on with you before work starts.</p>

<h2>3. Your Responsibilities</h2>
<ul>
  <li>Give us accurate and complete information that we need to deliver the work.</li>
  <li>Respond to questions and approve designs and milestones in a reasonable time.</li>
  <li>Make sure the content, data and materials you give us do not break any law or the rights of others.</li>
  <li>Keep your account details, passwords and access credentials safe.</li>
</ul>

<h2>4. Pricing and Payment</h2>
<p>Prices are stated in the quotation we send you and include no hidden costs. Payment terms, such as deposits and milestone payments, are agreed in writing before the project begins. Work outside the agreed scope will be quoted and approved by you before we start it.</p>

<h2>5. Timelines and Delivery</h2>
<p>We agree on a timeline with clear milestones during the planning step and we work to meet it. Delivery dates depend on timely feedback, approvals and materials from you, so delays on your side may move the dates.</p>

<h2>6. Intellectual Property</h2>
<p>After full payment, you own the custom work we create specifically for you, unless the agreement says otherwise. We keep ownership of our pre-existing tools, code libraries and methods, and of third-party software, which stays under its own license. We may mention the project in our portfolio unless you ask us in writing not to.</p>

<h2>7. Warranty and Support</h2>
<p>We test our work at every stage and will fix defects that are reported within the support period stated in your agreement. Hardware products carry the warranty of their manufacturer. Support does not cover problems caused by misuse, unauthorised changes or third-party services.</p>

<h2>8. Privacy and Data Protection</h2>
<p>We handle personal and business data with care and use it only to provide our services. We do not sell your information. Please read our Privacy Policy for details on what we collect and how we protect it.</p>

<h2>9. Confidentiality</h2>
<p>Both parties agree to keep confidential any non-public business, technical or financial information shared during the project and to use it only for the purpose of the project.</p>

<h2>10. Limitation of Liability</h2>
<p>To the extent allowed by law, we are not liable for indirect or consequential losses, such as loss of profit, data or business opportunities, arising from the use of our website or services. Our total liability for any claim is limited to the amount you paid us for the service concerned.</p>

<h2>11. Termination</h2>
<p>Either party may end an agreement in writing if the other party seriously breaks these terms and does not correct the problem within a reasonable time. You will pay for all work completed and costs incurred up to the date of termination.</p>

<h2>12. Governing Law</h2>
<p>These terms are governed by the laws that apply in the country where our company is registered. Any dispute will first be discussed in good faith, and if it cannot be solved, it will be handled by the competent courts there.</p>

<h2>13. Changes to These Terms</h2>
<p>We may update these Terms and Conditions from time to time. The latest version is always available on our website, and continued use of our services after a change means that you accept the updated terms.</p>

<h2>14. Contact Us</h2>
<p>If you have any questions about these Terms and Conditions, please contact us through the contact details on our website.</p>
`.trim();

const contentAr = `
<h2>1. قبول الشروط</h2>
<p>بزيارتك لموقعنا أو استخدامك لخدماتنا فإنك توافق على هذه الشروط والأحكام. وإذا كنت لا توافق على أي جزء منها، فنرجو عدم استخدام موقعنا أو خدماتنا.</p>

<h2>2. خدماتنا</h2>
<p>نقدم خدمات البرمجيات والتقنية، وتشمل حلول الذكاء الاصطناعي (روبوتات المحادثة والأتمتة والرؤية الحاسوبية والتحليلات التنبؤية) وتطبيقات الجوال والمواقع والمتاجر الإلكترونية، وتوريد معدات تقنية المعلومات وتركيبها ودعمها. ويُحدَّد النطاق الدقيق لكل مشروع في عرض أو اتفاقية مكتوبة نتفق عليها معك قبل بدء العمل.</p>

<h2>3. مسؤولياتك</h2>
<ul>
  <li>تزويدنا بمعلومات دقيقة وكاملة نحتاجها لتنفيذ العمل.</li>
  <li>الرد على الأسئلة واعتماد التصاميم والمراحل خلال وقت معقول.</li>
  <li>التأكد من أن المحتوى والبيانات والمواد التي تقدمها لنا لا تخالف أي قانون أو حقوق الآخرين.</li>
  <li>الحفاظ على سرية بيانات حسابك وكلمات المرور وبيانات الدخول.</li>
</ul>

<h2>4. الأسعار والدفع</h2>
<p>تُذكر الأسعار في عرض السعر الذي نرسله إليك ولا تتضمن أي تكاليف خفية. وتُتفق شروط الدفع، مثل الدفعة المقدمة ودفعات المراحل، كتابياً قبل بدء المشروع. وأي عمل خارج النطاق المتفق عليه سيتم تسعيره واعتماده منك قبل أن نبدأ به.</p>

<h2>5. الجداول الزمنية والتسليم</h2>
<p>نتفق على جدول زمني بمراحل واضحة أثناء مرحلة التخطيط ونعمل على الالتزام به. وتعتمد مواعيد التسليم على تقديم الملاحظات والموافقات والمواد في الوقت المناسب من جانبك، لذلك قد يؤدي التأخير من طرفك إلى تغيير المواعيد.</p>

<h2>6. الملكية الفكرية</h2>
<p>بعد السداد الكامل، تؤول إليك ملكية العمل المخصص الذي ننفذه لك خصيصاً، ما لم تنص الاتفاقية على غير ذلك. ونحتفظ بملكية أدواتنا ومكتباتنا البرمجية وأساليبنا السابقة، وكذلك البرمجيات التابعة لأطراف ثالثة التي تبقى خاضعة لترخيصها الخاص. ويجوز لنا ذكر المشروع في معرض أعمالنا ما لم تطلب منا كتابياً عدم ذلك.</p>

<h2>7. الضمان والدعم</h2>
<p>نختبر عملنا في كل مرحلة وسنصلح العيوب التي يتم الإبلاغ عنها خلال فترة الدعم المذكورة في اتفاقيتك. وتخضع منتجات الأجهزة لضمان الشركة المصنعة. ولا يشمل الدعم المشكلات الناتجة عن سوء الاستخدام أو التعديلات غير المصرح بها أو خدمات الأطراف الثالثة.</p>

<h2>8. الخصوصية وحماية البيانات</h2>
<p>نتعامل مع البيانات الشخصية وبيانات الأعمال بعناية ونستخدمها فقط لتقديم خدماتنا. ولا نبيع معلوماتك. يرجى قراءة سياسة الخصوصية لدينا لمعرفة ما نجمعه وكيف نحميه.</p>

<h2>9. السرية</h2>
<p>يوافق الطرفان على الحفاظ على سرية أي معلومات تجارية أو تقنية أو مالية غير معلنة يتم تبادلها أثناء المشروع، واستخدامها لغرض المشروع فقط.</p>

<h2>10. حدود المسؤولية</h2>
<p>في الحدود التي يسمح بها القانون، لا نتحمل المسؤولية عن الخسائر غير المباشرة أو التبعية، مثل خسارة الأرباح أو البيانات أو الفرص التجارية، الناتجة عن استخدام موقعنا أو خدماتنا. وتقتصر مسؤوليتنا الإجمالية عن أي مطالبة على المبلغ الذي دفعته لنا مقابل الخدمة المعنية.</p>

<h2>11. إنهاء الاتفاقية</h2>
<p>يجوز لأي من الطرفين إنهاء الاتفاقية كتابياً إذا أخل الطرف الآخر إخلالاً جسيماً بهذه الشروط ولم يصحح المخالفة خلال مدة معقولة. وتلتزم بسداد قيمة جميع الأعمال المنجزة والتكاليف التي تم تكبدها حتى تاريخ الإنهاء.</p>

<h2>12. القانون الواجب التطبيق</h2>
<p>تخضع هذه الشروط للقوانين المعمول بها في الدولة التي تسجلت فيها شركتنا. وسيتم أولاً بحث أي نزاع بحسن نية، وإذا تعذر حله فستنظر فيه المحاكم المختصة هناك.</p>

<h2>13. التعديلات على هذه الشروط</h2>
<p>قد نقوم بتحديث هذه الشروط والأحكام من وقت لآخر. وتتوفر أحدث نسخة دائماً على موقعنا، ويعني استمرارك في استخدام خدماتنا بعد أي تعديل قبولك للشروط المحدّثة.</p>

<h2>14. اتصل بنا</h2>
<p>إذا كانت لديك أي أسئلة حول هذه الشروط والأحكام، يرجى التواصل معنا عبر بيانات الاتصال الموجودة على موقعنا.</p>
`.trim();

const data = {
  title: L("Terms and Conditions", "الشروط والأحكام"),
  // update the date whenever you change the terms
  subTitle: L("Last updated: December 2026", "آخر تحديث: ديسمبر 2026"),
  shortDesc: L(
    "Please read these terms carefully. They explain the rules for using our website and the services we provide to you.",
    "يرجى قراءة هذه الشروط بعناية. فهي توضح قواعد استخدام موقعنا والخدمات التي نقدمها لك.",
  ),
  content: L(contentEn, contentAr),
  isDeleted: false,
};

const seed = async () => {
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error("DATABASE_URL is missing in .env");
  await mongoose.connect(uri);

  // warn about fields that are not in your schema (Mongoose would silently drop them)
  const paths = Terms.schema.paths as Record<string, any>;
  const missing = Object.keys(data).filter((k) => !(k in paths));
  if (missing.length) {
    console.warn(
      `WARNING: these fields are not in your schema and will be dropped: ${missing.join(", ")}`,
    );
  }

  // Terms is a single document: create it, or overwrite it when it already exists
  const doc = await Terms.findOneAndUpdate(
    {},
    { $set: data },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  console.log(`Terms and Conditions saved (id: ${doc._id})`);
};

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
