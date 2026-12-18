import "dotenv/config";
import mongoose from "mongoose";
// adjust the path and export name to match your model
import { Testimonials } from "../src/app/modules/testimonials/testimonials.model";

const L = (en: string, ar: string) => ({ en, ar });

type Text = ReturnType<typeof L>;

// IMPORTANT: these are SAMPLE reviews for development and design testing.
// Replace the names and texts with real client feedback before going live.
const review = (
  name: Text,
  designation: Text,
  desc: Text,
  starRating: number,
) => ({
  name,
  designation,
  desc,
  starRating,
  status: "active" as const,
});

const reviews = [
  review(
    L("Omar Al-Farsi", "عمر الفارسي"),
    L("Owner, Retail Store", "صاحب متجر تجزئة"),
    L(
      "The new POS made billing much faster and our daily sales reports are finally clear. Installation was smooth and the team trained our staff in one afternoon.",
      "جعل نظام نقاط البيع الجديد الفوترة أسرع بكثير وأصبحت تقارير المبيعات اليومية واضحة أخيراً. كان التركيب سلساً ودرّب الفريق موظفينا في عصر يوم واحد.",
    ),
    5,
  ),
  review(
    L("Sara Mitchell", "سارة ميتشل"),
    L("Marketing Director", "مديرة التسويق"),
    L(
      "Our AI chatbot answers customers at night and on weekends and passes real leads to our team. Our response time dropped sharply.",
      "يجيب روبوت المحادثة الذكي عن العملاء ليلاً وفي عطلات نهاية الأسبوع ويمرر العملاء المحتملين الحقيقيين إلى فريقنا. وانخفض زمن استجابتنا بشكل كبير.",
    ),
    5,
  ),
  review(
    L("Khalid Hassan", "خالد حسن"),
    L("IT Manager, Logistics Company", "مدير تقنية المعلومات، شركة لوجستية"),
    L(
      "They redesigned our office network and set up Fortigate firewalls. We have had no downtime since, and remote work through VPN is stable.",
      "أعادوا تصميم شبكة مكتبنا وركّبوا جدران حماية فورتيجيت. ولم نشهد أي انقطاع منذ ذلك الحين، والعمل عن بُعد عبر الشبكة الافتراضية مستقر.",
    ),
    5,
  ),
  review(
    L("Fatima Al-Zahra", "فاطمة الزهراء"),
    L("Founder, Online Boutique", "مؤسسة بوتيك إلكتروني"),
    L(
      "Our online store looks great on mobile and checkout is quick. Sales grew in the first months after launch.",
      "يبدو متجرنا الإلكتروني رائعاً على الجوال وإتمام الشراء سريع. ونمت مبيعاتنا في الأشهر الأولى بعد الإطلاق.",
    ),
    5,
  ),
  review(
    L("Daniel Carter", "دانيال كارتر"),
    L("Operations Manager", "مدير العمليات"),
    L(
      "AI automation took over our invoice entry and approvals. My team saves hours every week and mistakes are now rare.",
      "تولت الأتمتة بالذكاء الاصطناعي إدخال الفواتير والموافقات. يوفر فريقي ساعات كل أسبوع وأصبحت الأخطاء نادرة.",
    ),
    5,
  ),
  review(
    L("Yousef Al-Mansouri", "يوسف المنصوري"),
    L("General Manager, Restaurant Group", "مدير عام مجموعة مطاعم"),
    L(
      "Orders now reach the kitchen instantly and split bills are easy. Service is faster, even on our busiest nights.",
      "تصل الطلبات الآن إلى المطبخ فوراً وتقسيم الفواتير سهل. أصبحت الخدمة أسرع حتى في أكثر ليالينا ازدحاماً.",
    ),
    5,
  ),
  review(
    L("Priya Nair", "بريا ناير"),
    L("Product Owner", "مالكة المنتج"),
    L(
      "They guided us from the idea to the App Store. The design was clear, communication was regular and the app runs smoothly on iOS and Android.",
      "رافقونا من الفكرة حتى آب ستور. كان التصميم واضحاً والتواصل منتظماً، ويعمل التطبيق بسلاسة على iOS وأندرويد.",
    ),
    5,
  ),
  review(
    L("Mohammed Al-Harbi", "محمد الحربي"),
    L("Warehouse Supervisor", "مشرف مستودع"),
    L(
      "The CCTV cameras cover every corner of our warehouse and I can watch live from my phone. Picture quality at night is excellent.",
      "تغطي كاميرات المراقبة كل ركن في مستودعنا ويمكنني المشاهدة المباشرة من هاتفي. وجودة الصورة ليلاً ممتازة.",
    ),
    5,
  ),
  review(
    L("Laura Bennett", "لورا بينيت"),
    L("Clinic Manager", "مديرة عيادة"),
    L(
      "Our new website is fast, easy to update and available in Arabic and English. Patients now book appointments online.",
      "موقعنا الجديد سريع وسهل التحديث ومتوفر بالعربية والإنجليزية. ويحجز المرضى مواعيدهم الآن عبر الإنترنت.",
    ),
    5,
  ),
  review(
    L("Ahmed Nasser", "أحمد ناصر"),
    L("Factory Owner", "مالك مصنع"),
    L(
      "The vision system spots defects on the production line that our inspectors used to miss. Waste went down noticeably.",
      "يكتشف نظام الرؤية عيوباً في خط الإنتاج كان مفتشونا يفوّتونها. وانخفض الهدر بشكل ملحوظ.",
    ),
    5,
  ),
  review(
    L("Nadia Rahman", "نادية رحمن"),
    L("HR Manager", "مديرة الموارد البشرية"),
    L(
      "Fingerprint attendance ended our paper sheets and payroll reports are now accurate. The setup was done without disturbing our work.",
      "أنهى نظام الحضور بالبصمة كشوف الورق وأصبحت تقارير الرواتب دقيقة. وتم التركيب دون أن يعطل عملنا.",
    ),
    5,
  ),
  review(
    L("James Thompson", "جيمس طومسون"),
    L("Finance Director", "المدير المالي"),
    L(
      "The forecasting dashboards help us plan stock and cash flow ahead of time. They are clear and simple, and the team explained every number.",
      "تساعدنا لوحات التنبؤ على تخطيط المخزون والتدفق النقدي مسبقاً. وهي واضحة وبسيطة، وشرح لنا الفريق كل رقم.",
    ),
    5,
  ),
  review(
    L("Layla Al-Qahtani", "ليلى القحطاني"),
    L("CEO, Training Center", "الرئيسة التنفيذية لمركز تدريب"),
    L(
      "The new IP phone system gave us call recording, an auto attendant and lower call costs. Setup support was very good.",
      "وفّر لنا نظام الهاتف الجديد تسجيل المكالمات ورداً آلياً وتكلفة مكالمات أقل. وكان دعم الإعداد جيداً جداً.",
    ),
    4,
  ),
  review(
    L("Hassan Ibrahim", "حسن إبراهيم"),
    L("Store Manager", "مدير متجر"),
    L(
      "We replaced all our office computers with their help. The devices came configured and ready, so our staff started work the same day.",
      "استبدلنا جميع حواسيب مكتبنا بمساعدتهم. وصلت الأجهزة مجهزة وجاهزة، فبدأ موظفونا العمل في اليوم نفسه.",
    ),
    5,
  ),
  review(
    L("Emily Clarke", "إميلي كلارك"),
    L("Startup Founder", "مؤسسة شركة ناشئة"),
    L(
      "Great communication and honest pricing. There were no hidden costs and they delivered on the date they promised.",
      "تواصل رائع وأسعار صادقة. لم تكن هناك تكاليف خفية وسلّموا في الموعد الذي وعدوا به.",
    ),
    5,
  ),
  review(
    L("Rashid Al-Dosari", "راشد الدوسري"),
    L("Real Estate Developer", "مطور عقاري"),
    L(
      "Our property portal handles many listings smoothly and looks professional. Our clients often compliment it.",
      "تتعامل بوابتنا العقارية مع عدد كبير من العروض بسلاسة وتبدو احترافية. ويمتدحها عملاؤنا كثيراً.",
    ),
    4,
  ),
  review(
    L("Mariam Saleh", "مريم صالح"),
    L("Office Manager", "مديرة مكتب"),
    L(
      "They set up shared printers and scanners with a clear maintenance plan. Our printing costs are finally under control.",
      "جهزوا طابعات وماسحات مشتركة مع خطة صيانة واضحة. وأصبحت تكاليف الطباعة لدينا تحت السيطرة أخيراً.",
    ),
    5,
  ),
  review(
    L("Tariq Mahmoud", "طارق محمود"),
    L("Owner, Auto Dealership", "مالك معرض سيارات"),
    L(
      "Our car marketplace app is fast and simple for buyers and sellers. Support after launch has been quick.",
      "تطبيق سوق السيارات لدينا سريع وبسيط للمشترين والبائعين. وكان الدعم بعد الإطلاق سريعاً.",
    ),
    5,
  ),
  review(
    L("Hannah Fischer", "حنة فيشر"),
    L("Customer Support Lead", "مسؤولة دعم العملاء"),
    L(
      "The chatbot handles both Arabic and English customers well and hands over to my team when a person is needed.",
      "يتعامل الروبوت جيداً مع العملاء بالعربية والإنجليزية ويحوّل المحادثة إلى فريقي عند الحاجة إلى موظف.",
    ),
    5,
  ),
  review(
    L("Salman Al-Otaibi", "سلمان العتيبي"),
    L("IT Director, Education Sector", "مدير تقنية المعلومات، قطاع التعليم"),
    L(
      "Our new servers and backup setup gave us fast file access and peace of mind. The support team responds quickly.",
      "منحنا خادمنا الجديد وإعداد النسخ الاحتياطي وصولاً سريعاً للملفات وراحة بال. وفريق الدعم يستجيب بسرعة.",
    ),
    5,
  ),
].map((r, i) => ({
  ...r,
  // NOTE: replace with your real uploaded photos
  img: `/img/testimonials/client-${i + 1}.jpg`,
}));

const heading = {
  title: L("What Our Clients", "ماذا يقول عملاؤنا"),
  highlightText: L("Say About Us", "عنا"),
  subTitle: L(
    "Real feedback from businesses we have built, secured and supported.",
    "آراء حقيقية من أعمال قمنا ببنائها وحمايتها ودعمها.",
  ),
};

const seed = async () => {
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error("DATABASE_URL is missing in .env");
  await mongoose.connect(uri);

  const section =
    (await Testimonials.findOne()) ??
    new Testimonials({ ...heading, reviewList: [] });

  let added = 0;
  let updated = 0;

  for (const item of reviews) {
    const existing = section.reviewList.find(
      (r: any) => r.name?.en === item.name.en,
    );
    if (existing) {
      // update in place so re-running refreshes the data
      (existing as any).set(item);
      updated++;
    } else {
      section.reviewList.push(item as any);
      added++;
    }
  }

  section.markModified("reviewList");
  await section.save();
  console.log(`Added ${added} reviews, updated ${updated}`);
};

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
