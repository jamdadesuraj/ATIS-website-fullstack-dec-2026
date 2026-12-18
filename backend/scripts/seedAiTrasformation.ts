import "dotenv/config";
import mongoose from "mongoose";
// adjust the path and export name to match your model
import { AITrasformation } from "../src/app/modules/ai-trasformation/aiTrasformation.model";

const L = (en: string, ar: string) => ({ en, ar });

type Text = ReturnType<typeof L>;

// One strategy step: short name + full description (both languages)
const step = (name: Text, desc: Text) => ({ name, desc });

const STEP_NAMES = {
  discover: L("Discover", "الاستكشاف"),
  plan: L("Plan", "التخطيط"),
  build: L("Build", "التطوير"),
  launch: L("Launch & Grow", "الإطلاق والنمو"),
};

// Builds the 4 strategy steps for one service
const strategiesFor = (d: Text, p: Text, b: Text, l: Text) => [
  step(STEP_NAMES.discover, d),
  step(STEP_NAMES.plan, p),
  step(STEP_NAMES.build, b),
  step(STEP_NAMES.launch, l),
];

const service = (
  img: string,
  title: Text,
  subTitle: Text,
  desc: Text,
  includes: Text[],
  strategyHead: { title: Text; subTitle: Text },
  strategies: ReturnType<typeof strategiesFor>,
) => ({
  img,
  title,
  subTitle,
  name: L("Overview", "نظرة عامة"),
  desc,
  includes: includes.map((label) => ({ label })),
  strategyTitle: strategyHead.title,
  highlightText: L("Services", "الخدمات"),
  strategySubTitle: strategyHead.subTitle,
  strategies,
  status: "active",
});

const items = [
  // ───────────────────────── 1. AI CHATBOTS ─────────────────────────
  service(
    "/img/nav/1.jpg",
    L("AI Chatbots", "روبوتات المحادثة الذكية"),
    L(
      "Smart conversational bots that answer customers 24/7, qualify leads and plug into your CRM and support tools.",
      "روبوتات محادثة ذكية ترد على العملاء على مدار الساعة، وتصنّف العملاء المحتملين، وتتكامل مع نظام إدارة العملاء وأدوات الدعم.",
    ),
    L(
      "We design chatbots that understand customer questions, give accurate answers and hand over to your team when a person is needed. Each bot is trained on your own content, speaks Arabic and English, and connects to the tools your team already uses, so customers get fast help and your team spends time only on the conversations that need a human.",
      "نصمم روبوتات محادثة تفهم أسئلة العملاء وتقدم إجابات دقيقة وتحوّل المحادثة إلى فريقك عند الحاجة. يتم تدريب كل روبوت على محتواك الخاص، ويتحدث بالعربية والإنجليزية، ويرتبط بالأدوات التي يستخدمها فريقك، فيحصل العملاء على مساعدة سريعة ويركز فريقك فقط على المحادثات التي تحتاج إلى تدخل بشري.",
    ),
    [
      L("24/7 customer support", "دعم العملاء على مدار الساعة"),
      L("Lead qualification", "تصنيف العملاء المحتملين"),
      L("CRM integration", "التكامل مع نظام إدارة العملاء"),
      L("Arabic and English conversations", "محادثات بالعربية والإنجليزية"),
    ],
    {
      title: L(
        "How We Build Your AI Chatbot",
        "كيف نبني روبوت المحادثة الخاص بك",
      ),
      subTitle: L(
        "From understanding your customers to a bot that answers, qualifies leads and improves every day.",
        "من فهم عملائك إلى روبوت يجيب ويصنّف العملاء المحتملين ويتحسن كل يوم.",
      ),
    },
    strategiesFor(
      L(
        "We study your customer questions, support channels and current tools to define what the chatbot should answer and when it should hand over to a person.",
        "ندرس أسئلة عملائك وقنوات الدعم والأدوات الحالية لنحدد ما يجب أن يجيب عنه الروبوت ومتى يحوّل المحادثة إلى موظف.",
      ),
      L(
        "We map the conversation flows, tone of voice and CRM integrations, and agree on success measures such as response time, resolved chats and qualified leads.",
        "نرسم مسارات المحادثة ونبرة الحديث وتكاملات نظام إدارة العملاء، ونتفق على مؤشرات النجاح مثل زمن الاستجابة والمحادثات المحلولة والعملاء المحتملين المؤهلين.",
      ),
      L(
        "We build and train the bot on your content in Arabic and English, connect it to your CRM and support tools, and test it with real customer questions.",
        "نبني الروبوت وندربه على محتواك بالعربية والإنجليزية، ونربطه بنظام إدارة العملاء وأدوات الدعم، ونختبره بأسئلة عملاء حقيقية.",
      ),
      L(
        "We go live on your website and messaging channels, monitor conversations, and keep improving answers and lead quality based on real usage.",
        "نطلق الروبوت على موقعك وقنوات المراسلة، ونراقب المحادثات، ونواصل تحسين الإجابات وجودة العملاء المحتملين بناءً على الاستخدام الفعلي.",
      ),
    ),
  ),

  // ───────────────────────── 2. AI AUTOMATION ─────────────────────────
  service(
    "/img/nav/2.jpg",
    L("AI Automation", "الأتمتة بالذكاء الاصطناعي"),
    L(
      "Automate repetitive workflows, approvals and data entry with AI agents that work around the clock.",
      "أتمتة سير العمل المتكرر والموافقات وإدخال البيانات بوكلاء ذكاء اصطناعي يعملون على مدار الساعة.",
    ),
    L(
      "We find the manual tasks that slow your team down and automate them, so your people can focus on higher value work. From routing approvals to reading documents and filling in data, our AI agents handle the repetitive steps accurately, reduce errors and keep every process moving without delays.",
      "نحدد المهام اليدوية التي تبطئ فريقك ونقوم بأتمتتها ليتفرغ موظفوك للأعمال الأعلى قيمة. من توجيه الموافقات إلى قراءة المستندات وإدخال البيانات، يتولى وكلاء الذكاء الاصطناعي لدينا الخطوات المتكررة بدقة، ويقللون الأخطاء، ويبقون كل عملية تسير دون تأخير.",
    ),
    [
      L("Workflow automation", "أتمتة سير العمل"),
      L("Approval routing", "توجيه طلبات الموافقة"),
      L("Automated data entry", "إدخال البيانات آلياً"),
      L("Document processing", "معالجة المستندات"),
    ],
    {
      title: L("Our Automation Roadmap", "خارطة طريق الأتمتة لدينا"),
      subTitle: L(
        "Find the tasks that waste time, automate them safely and prove the savings.",
        "نحدد المهام التي تهدر الوقت، ونؤتمتها بأمان، ونثبت حجم التوفير.",
      ),
    },
    strategiesFor(
      L(
        "We review how your teams work today, find the repetitive and time-consuming tasks, and measure how much time and cost they take.",
        "نراجع طريقة عمل فرقك حالياً، ونحدد المهام المتكررة التي تستهلك الوقت، ونقيس الوقت والتكلفة التي تستغرقها.",
      ),
      L(
        "We choose the processes with the highest return, design the automated workflow step by step, and define where a person should still review or approve.",
        "نختار العمليات الأعلى عائداً، ونصمم سير العمل الآلي خطوة بخطوة، ونحدد الأماكن التي يجب أن يراجع أو يوافق فيها موظف.",
      ),
      L(
        "We build the AI agents and connect them to your systems, then test them on real data to make sure results are accurate and secure.",
        "نبني وكلاء الذكاء الاصطناعي ونربطهم بأنظمتك، ثم نختبرهم على بيانات حقيقية للتأكد من دقة النتائج وأمانها.",
      ),
      L(
        "We roll out the automation to your team, track time saved and error rates, and extend it to more processes as results are proven.",
        "نطبّق الأتمتة على فريقك، ونتابع الوقت الموفر ومعدلات الأخطاء، ونوسّع الحل ليشمل عمليات أخرى بعد إثبات النتائج.",
      ),
    ),
  ),

  // ───────────────────────── 3. COMPUTER VISION ─────────────────────────
  service(
    "/img/nav/3.jpg",
    L("Computer Vision", "الرؤية الحاسوبية"),
    L(
      "Image and video intelligence for detection, recognition, quality inspection and smart surveillance.",
      "تحليل ذكي للصور والفيديو للكشف والتعرف وفحص الجودة والمراقبة الذكية.",
    ),
    L(
      "We build vision systems that turn camera feeds and images into alerts, checks and useful business information. Whether you need to spot defects on a production line, recognise objects and people, or monitor a site in real time, our models see what matters and tell your team immediately.",
      "نبني أنظمة رؤية تحول الصور وبث الكاميرات إلى تنبيهات وفحوصات ومعلومات مفيدة لأعمالك. سواء كنت تحتاج إلى اكتشاف العيوب في خط الإنتاج، أو التعرف على الأجسام والأشخاص، أو مراقبة موقع في الوقت الفعلي، فإن نماذجنا ترى ما يهم وتخبر فريقك فوراً.",
    ),
    [
      L("Object detection", "الكشف عن الأجسام"),
      L("Image recognition", "التعرف على الصور"),
      L("Quality inspection", "فحص الجودة"),
      L("Smart surveillance", "المراقبة الذكية"),
    ],
    {
      title: L(
        "From Camera Feed to Smart Insight",
        "من بث الكاميرا إلى معلومة ذكية",
      ),
      subTitle: L(
        "A step-by-step path to vision systems that stay accurate in real conditions.",
        "مسار تدريجي لأنظمة رؤية تحافظ على دقتها في الظروف الحقيقية.",
      ),
    },
    strategiesFor(
      L(
        "We understand what you need to see, review your cameras, images and environment, and check that the available data is good enough to train a reliable model.",
        "نفهم ما تحتاج إلى رؤيته، ونراجع الكاميرات والصور وبيئة العمل، ونتأكد من أن البيانات المتاحة كافية لتدريب نموذج موثوق.",
      ),
      L(
        "We define the detection goals, the accuracy required, the hardware and where the system will run, whether in the cloud or on the device at your site.",
        "نحدد أهداف الكشف والدقة المطلوبة والأجهزة ومكان تشغيل النظام، سواء على السحابة أو على الجهاز في موقعك.",
      ),
      L(
        "We label the data, train and fine-tune the vision models, and test them under real conditions such as lighting, angles and movement.",
        "نقوم بتصنيف البيانات، وندرب نماذج الرؤية ونضبطها، ونختبرها في ظروف حقيقية مثل الإضاءة وزوايا التصوير والحركة.",
      ),
      L(
        "We deploy the system with live alerts and dashboards, monitor its accuracy over time, and retrain it as your environment and needs change.",
        "نطلق النظام مع تنبيهات فورية ولوحات معلومات، ونتابع دقته مع الوقت، ونعيد تدريبه كلما تغيرت بيئتك واحتياجاتك.",
      ),
    ),
  ),

  // ───────────────────────── 4. PREDICTIVE ANALYTICS ─────────────────────────
  service(
    "/img/nav/4.jpg",
    L("Predictive Analytics", "التحليلات التنبؤية"),
    L(
      "Turn your data into forecasts and decisions with models that predict demand, risk and customer behaviour.",
      "حوّل بياناتك إلى توقعات وقرارات بنماذج تتنبأ بالطلب والمخاطر وسلوك العملاء.",
    ),
    L(
      "We prepare your data, train forecasting models and present the results in clear dashboards your team can act on. Instead of reacting after the fact, you can plan stock, spot risks early and understand what your customers are likely to do next, with predictions you can explain and trust.",
      "نجهز بياناتك وندرب نماذج التنبؤ ونعرض النتائج في لوحات معلومات واضحة يمكن لفريقك العمل بها. فبدلاً من رد الفعل بعد وقوع الحدث، يمكنك تخطيط المخزون واكتشاف المخاطر مبكراً وفهم ما سيفعله عملاؤك لاحقاً، بتوقعات يمكن شرحها والوثوق بها.",
    ),
    [
      L("Demand forecasting", "التنبؤ بالطلب"),
      L("Risk prediction", "توقع المخاطر"),
      L("Customer behaviour analysis", "تحليل سلوك العملاء"),
      L("Interactive dashboards", "لوحات معلومات تفاعلية"),
    ],
    {
      title: L("Our Path to Reliable Predictions", "مسارنا نحو توقعات موثوقة"),
      subTitle: L(
        "Turn raw data into forecasts your team can trust and act on.",
        "حوّل البيانات الخام إلى توقعات يثق بها فريقك ويعمل بها.",
      ),
    },
    strategiesFor(
      L(
        "We agree on the business questions you want answered, then review your data sources, their quality and any gaps that could affect predictions.",
        "نتفق على الأسئلة التي تريد الإجابة عنها، ثم نراجع مصادر بياناتك وجودتها وأي فجوات قد تؤثر على التوقعات.",
      ),
      L(
        "We choose the right models and metrics, plan the data preparation, and define how accurate the predictions must be to support your decisions.",
        "نختار النماذج والمقاييس المناسبة، ونخطط لتجهيز البيانات، ونحدد مستوى الدقة المطلوب لدعم قراراتك.",
      ),
      L(
        "We clean and prepare the data, train and validate the forecasting models, and build dashboards that show results in a clear and simple way.",
        "ننظف البيانات ونجهزها، وندرب نماذج التنبؤ ونتحقق منها، ونبني لوحات معلومات تعرض النتائج بشكل واضح وبسيط.",
      ),
      L(
        "We connect the models to your live data, compare predictions with real outcomes, and keep refining them so they stay accurate as your business grows.",
        "نربط النماذج ببياناتك المباشرة، ونقارن التوقعات بالنتائج الفعلية، ونواصل تحسينها لتبقى دقيقة مع نمو أعمالك.",
      ),
    ),
  ),
];

const seed = async () => {
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error("DATABASE_URL is missing in .env");
  await mongoose.connect(uri);

  const section =
    (await AITrasformation.findOne()) ??
    new AITrasformation({
      title: L("Intelligent Solutions That", "حلول ذكية"),
      highlightText: L("Power Your Growth", "تعزز نموك"),
      subTitle: L(
        "From chatbots to predictive models, we build AI that fits the way your business works and delivers measurable results.",
        "من روبوتات المحادثة إلى النماذج التنبؤية، نبني حلول ذكاء اصطناعي تناسب طريقة عملك وتحقق نتائج قابلة للقياس.",
      ),
      trasformation: [],
    });

  let added = 0;
  let updated = 0;

  for (const item of items) {
    const existing = section.trasformation.find(
      (t: any) => t.title?.en === item.title.en,
    );
    if (existing) {
      // update in place so re-running refreshes descriptions and strategies
      (existing as any).set(item);
      updated++;
    } else {
      section.trasformation.push(item as any);
      added++;
    }
  }

  section.markModified("trasformation");
  await section.save();
  console.log(`Added ${added} AI services, updated ${updated}`);
};

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
