import "dotenv/config";
import mongoose from "mongoose";
// adjust the path and export name to match your model
import { Privacy } from "../src/app/modules/privacypolicy/privacypolicy.model";

const L = (en: string, ar: string) => ({ en, ar });

// `content` is HTML (your API says it comes from a rich-text editor)
const contentEn = `
<h2>1. Introduction</h2>
<p>We respect your privacy and are committed to protecting your personal information. This Privacy Policy explains what information we collect when you use our website and services, how we use it, and the choices you have.</p>

<h2>2. Information We Collect</h2>
<ul>
  <li><strong>Information you give us:</strong> your name, email address, phone number, company name and the details you write in contact forms, quote requests, job applications or chat conversations.</li>
  <li><strong>Information collected automatically:</strong> your IP address, browser and device type, pages you visit and how long you stay, collected through cookies and similar tools.</li>
  <li><strong>Project information:</strong> data and materials you share with us so that we can deliver your project.</li>
</ul>

<h2>3. How We Use Your Information</h2>
<ul>
  <li>To reply to your questions and provide the services you request.</li>
  <li>To prepare quotes, manage projects, and give support after delivery.</li>
  <li>To improve our website, services and chatbot answers.</li>
  <li>To send you updates about your projects and, if you agree, news about our services. You can unsubscribe at any time.</li>
  <li>To keep our website secure and to meet our legal duties.</li>
</ul>

<h2>4. Chatbot Conversations</h2>
<p>If you talk to our AI chatbot, we may store the conversation to answer you, to pass your request to our team and to improve the quality of the answers. Please do not share passwords, payment card numbers or other highly sensitive details in the chat.</p>

<h2>5. Cookies</h2>
<p>We use cookies to make the website work, remember your language, and understand how visitors use our pages. You can control or delete cookies in your browser settings, but some parts of the website may not work properly without them.</p>

<h2>6. Sharing Your Information</h2>
<p>We do not sell your personal information. We share it only with trusted service providers who help us run our business (for example hosting, email and analytics) and who must protect it, or when the law requires us to do so.</p>

<h2>7. Data Retention</h2>
<p>We keep your information only for as long as it is needed for the purposes described in this policy, for example while a project is active, or as required for legal, accounting or security reasons. After that we delete or anonymise it.</p>

<h2>8. Data Security</h2>
<p>We use reasonable technical and organisational measures, such as access control, encryption where suitable and regular backups, to protect your information. No system on the internet is completely secure, but we work hard to keep your data safe.</p>

<h2>9. Your Rights</h2>
<p>Depending on the law that applies to you, you may have the right to ask us to access, correct or delete your personal information, to object to or limit how we use it, and to withdraw your consent at any time. To use these rights, contact us using the details below.</p>

<h2>10. Children's Privacy</h2>
<p>Our website and services are not directed to children, and we do not knowingly collect personal information from them. If you believe a child has given us information, please contact us and we will delete it.</p>

<h2>11. Links to Other Websites</h2>
<p>Our website may contain links to other websites. We are not responsible for their content or privacy practices, so please read their privacy policies.</p>

<h2>12. Changes to This Policy</h2>
<p>We may update this Privacy Policy from time to time. The latest version is always on our website with the date it was last updated.</p>

<h2>13. Contact Us</h2>
<p>If you have questions about this Privacy Policy or how we handle your information, please contact us using the contact details on our website.</p>
`.trim();

const contentAr = `
<h2>1. مقدمة</h2>
<p>نحترم خصوصيتك ونلتزم بحماية معلوماتك الشخصية. توضح سياسة الخصوصية هذه المعلومات التي نجمعها عند استخدامك لموقعنا وخدماتنا، وكيف نستخدمها، والخيارات المتاحة لك.</p>

<h2>2. المعلومات التي نجمعها</h2>
<ul>
  <li><strong>المعلومات التي تقدمها لنا:</strong> اسمك وبريدك الإلكتروني ورقم هاتفك واسم شركتك والتفاصيل التي تكتبها في نماذج التواصل أو طلبات عروض الأسعار أو طلبات التوظيف أو محادثات الروبوت.</li>
  <li><strong>المعلومات التي تُجمع تلقائياً:</strong> عنوان IP ونوع المتصفح والجهاز والصفحات التي تزورها ومدة بقائك فيها، وتُجمع عبر ملفات تعريف الارتباط وأدوات مشابهة.</li>
  <li><strong>معلومات المشروع:</strong> البيانات والمواد التي تشاركها معنا لنتمكن من تنفيذ مشروعك.</li>
</ul>

<h2>3. كيف نستخدم معلوماتك</h2>
<ul>
  <li>للرد على أسئلتك وتقديم الخدمات التي تطلبها.</li>
  <li>لإعداد عروض الأسعار وإدارة المشاريع وتقديم الدعم بعد التسليم.</li>
  <li>لتحسين موقعنا وخدماتنا وإجابات روبوت المحادثة.</li>
  <li>لإرسال تحديثات عن مشاريعك، وإذا وافقت، أخبار عن خدماتنا. ويمكنك إلغاء الاشتراك في أي وقت.</li>
  <li>للحفاظ على أمان موقعنا والوفاء بالتزاماتنا القانونية.</li>
</ul>

<h2>4. محادثات روبوت المحادثة</h2>
<p>إذا تحدثت إلى روبوت المحادثة الذكي لدينا، فقد نحتفظ بالمحادثة للرد عليك وتحويل طلبك إلى فريقنا وتحسين جودة الإجابات. يرجى عدم مشاركة كلمات المرور أو أرقام بطاقات الدفع أو أي تفاصيل شديدة الحساسية في المحادثة.</p>

<h2>5. ملفات تعريف الارتباط (الكوكيز)</h2>
<p>نستخدم ملفات تعريف الارتباط لجعل الموقع يعمل وتذكّر لغتك وفهم كيفية استخدام الزوار لصفحاتنا. يمكنك التحكم في هذه الملفات أو حذفها من إعدادات المتصفح، لكن بعض أجزاء الموقع قد لا تعمل بشكل صحيح بدونها.</p>

<h2>6. مشاركة معلوماتك</h2>
<p>لا نبيع معلوماتك الشخصية. نشاركها فقط مع مزودي خدمات موثوقين يساعدوننا في تشغيل أعمالنا (مثل الاستضافة والبريد والتحليلات) وعليهم حمايتها، أو عندما يتطلب القانون ذلك.</p>

<h2>7. الاحتفاظ بالبيانات</h2>
<p>نحتفظ بمعلوماتك فقط للمدة اللازمة للأغراض الموضحة في هذه السياسة، مثل فترة استمرار المشروع، أو وفق ما تتطلبه الأسباب القانونية أو المحاسبية أو الأمنية. وبعد ذلك نحذفها أو نجعلها مجهولة الهوية.</p>

<h2>8. أمن البيانات</h2>
<p>نستخدم إجراءات تقنية وتنظيمية معقولة، مثل التحكم في الوصول والتشفير عند الحاجة والنسخ الاحتياطي المنتظم، لحماية معلوماتك. لا يوجد نظام على الإنترنت آمن تماماً، لكننا نعمل بجد للحفاظ على أمان بياناتك.</p>

<h2>9. حقوقك</h2>
<p>بحسب القانون المطبق عليك، قد يكون لك الحق في أن تطلب منا الاطلاع على معلوماتك الشخصية أو تصحيحها أو حذفها، وأن تعترض على طريقة استخدامنا لها أو تحدّ منها، وأن تسحب موافقتك في أي وقت. لممارسة هذه الحقوق، تواصل معنا عبر البيانات أدناه.</p>

<h2>10. خصوصية الأطفال</h2>
<p>موقعنا وخدماتنا غير موجهة للأطفال، ولا نجمع عمداً معلومات شخصية منهم. إذا كنت تعتقد أن طفلاً قدّم لنا معلومات، يرجى التواصل معنا وسنحذفها.</p>

<h2>11. روابط المواقع الأخرى</h2>
<p>قد يحتوي موقعنا على روابط لمواقع أخرى. لسنا مسؤولين عن محتواها أو ممارسات الخصوصية فيها، لذا يرجى قراءة سياسات الخصوصية الخاصة بها.</p>

<h2>12. التعديلات على هذه السياسة</h2>
<p>قد نقوم بتحديث سياسة الخصوصية هذه من وقت لآخر. وتتوفر أحدث نسخة دائماً على موقعنا مع تاريخ آخر تحديث.</p>

<h2>13. اتصل بنا</h2>
<p>إذا كانت لديك أسئلة حول سياسة الخصوصية هذه أو حول كيفية تعاملنا مع معلوماتك، يرجى التواصل معنا عبر بيانات الاتصال الموجودة على موقعنا.</p>
`.trim();

const data = {
  title: L("Privacy Policy", "سياسة الخصوصية"),
  // update the date whenever you change the policy
  subTitle: L("Last updated: December 2026", "آخر تحديث: ديسمبر 2026"),
  shortDesc: L(
    "Your privacy matters to us. This policy explains what information we collect, how we use it and how we keep it safe.",
    "خصوصيتك تهمنا. توضح هذه السياسة المعلومات التي نجمعها وكيف نستخدمها وكيف نحافظ على أمانها.",
  ),
  content: L(contentEn, contentAr),
  isDeleted: false,
};

const seed = async () => {
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error("DATABASE_URL is missing in .env");
  await mongoose.connect(uri);

  // warn about fields that are not in your schema (Mongoose would silently drop them)
  const paths = Privacy.schema.paths as Record<string, any>;
  const missing = Object.keys(data).filter((k) => !(k in paths));
  if (missing.length) {
    console.warn(
      `WARNING: these fields are not in your schema and will be dropped: ${missing.join(", ")}`,
    );
  }

  // Privacy Policy is a single document: create it, or overwrite it when it already exists
  const doc = await Privacy.findOneAndUpdate(
    {},
    { $set: data },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  console.log(`Privacy Policy saved (id: ${doc._id})`);
};

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
