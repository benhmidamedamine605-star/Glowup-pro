import { AppDataState } from '../types/app';

export const ASSETS = {
  hero: '/src/assets/images/hero_grooming_men_1798293012458.jpg',
  chest: '/src/assets/images/workout_home_chest_1798293013118.jpg',
  core: '/src/assets/images/workout_home_core_1798293013871.jpg',
  legs: '/src/assets/images/workout_home_legs_1798293013826.jpg',
  nutrition: '/src/assets/images/nutrition_high_protein_1798293014130.jpg',
  grooming: '/src/assets/images/grooming_essentials_kit_1798293015045.jpg',
};

export interface ExerciseItem {
  id: string;
  name: string;
  sets: number;
  reps: string;
  restSeconds: number;
  durationSeconds: number;
  muscles: string;
  formGuide: string;
  difficulty: 'مبتدئ' | 'متوسط' | 'متقدم';
  diagramType: 'pushup' | 'plank' | 'squat' | 'lunge' | 'pull' | 'hiit' | 'dip' | 'crunch';
}

export interface WorkoutProgram {
  id: string;
  title: string;
  subtitle: string;
  category: 'chest_arms' | 'core' | 'legs' | 'back' | 'fat_burn' | 'full_body';
  categoryLabel: string;
  level: 'مبتدئ' | 'متوسط' | 'متقدم';
  durationMinutes: number;
  caloriesBurned: number;
  xpReward: number;
  image?: string;
  weeklyDay: string;
  exercises: ExerciseItem[];
}

export const WORKOUT_PROGRAMS: WorkoutProgram[] = [
  {
    id: 'chest-arms-sculpt',
    title: 'الصدر والذراعين (بوزن الجسم)',
    subtitle: 'تقوية الصدر العلوي والترايسبس والكتف الأمامي بدون أي معدات',
    category: 'chest_arms',
    categoryLabel: 'صدر وذراعين',
    level: 'متوسط',
    durationMinutes: 24,
    caloriesBurned: 210,
    xpReward: 65,
    image: ASSETS.chest,
    weeklyDay: 'الإثنين',
    exercises: [
      {
        id: 'std-pushup',
        name: 'ضغط قياسي متوازن',
        sets: 4,
        reps: '12 - 15 تكرار',
        restSeconds: 45,
        durationSeconds: 45,
        muscles: 'الصدر · الكتف الأمامي · الترايسبس',
        formGuide: 'حافظ على استقامة الظهر وشد عضلات البطن، وانزل بالصدر حتى يقترب من الأرض ببطء خلال ثانيتين.',
        difficulty: 'متوسط',
        diagramType: 'pushup',
      },
      {
        id: 'diamond-pushup',
        name: 'ضغط ماسي (للترايسبس)',
        sets: 3,
        reps: '8 - 12 تكرار',
        restSeconds: 50,
        durationSeconds: 40,
        muscles: 'الترايسبس · الصدر الداخلي',
        formGuide: 'قرّب الإبهامين والسبابتين أسفل الصدر، وانزل بالمرفقين قريبين من الجذع لحماية الكتف.',
        difficulty: 'متقدم',
        diagramType: 'pushup',
      },
      {
        id: 'chair-dips',
        name: 'غطس الترايسبس على كرسي منزلي',
        sets: 3,
        reps: '12 - 15 تكرار',
        restSeconds: 45,
        durationSeconds: 45,
        muscles: 'الترايسبس · الكتف الأمامي',
        formGuide: 'استخدم حافة كرسي ثابت أو أريكة، أبقِ ظهرك قريباً من الحافة وانزل حتى زاوية 90 درجة.',
        difficulty: 'مبتدئ',
        diagramType: 'dip',
      },
      {
        id: 'wide-pushup',
        name: 'ضغط واسع للصدر الخارجي',
        sets: 3,
        reps: '10 - 14 تكرار',
        restSeconds: 50,
        durationSeconds: 45,
        muscles: 'الصدر الخارجي · الكتف',
        formGuide: 'ضع اليدين أوسع قليلاً من عرض الكتفين واضغط بالصدر دون قفل المرفقين بعنف.',
        difficulty: 'متوسط',
        diagramType: 'pushup',
      },
      {
        id: 'pike-pushup',
        name: 'ضغط مرتفع للأكتاف (Pike)',
        sets: 3,
        reps: '8 - 10 تكرار',
        restSeconds: 60,
        durationSeconds: 45,
        muscles: 'الكتف الأمامي والجانبي · الترايسبس',
        formGuide: 'ارفع الوركين للأعلى بشكل مثلث، وانزل بأعلى الرأس نحو الأرض ثم ادفع للأعلى بتحكم.',
        difficulty: 'متقدم',
        diagramType: 'pushup',
      },
    ],
  },
  {
    id: 'core-abs-steel',
    title: 'البطن والجذع المشدود',
    subtitle: 'تحديد عضلات البطن ودعم استقامة العمود الفقري',
    category: 'core',
    categoryLabel: 'بطن وجذع',
    level: 'متوسط',
    durationMinutes: 18,
    caloriesBurned: 155,
    xpReward: 55,
    image: ASSETS.core,
    weeklyDay: 'الثلاثاء',
    exercises: [
      {
        id: 'forearm-plank',
        name: 'بلانك الساعدين الثابت',
        sets: 3,
        reps: '45 - 60 ثانية',
        restSeconds: 30,
        durationSeconds: 55,
        muscles: 'الجذع العميق · البطن · أسفل الظهر',
        formGuide: 'ارسم خطاً مستقيماً من الرأس إلى الكعبين، اقبض عضلات المؤخرة والبطن وتنفس بهدوء.',
        difficulty: 'مبتدئ',
        diagramType: 'plank',
      },
      {
        id: 'bicycle-crunch',
        name: 'طحن الدراجة للبطن الجانبية',
        sets: 3,
        reps: '20 تكرار (لكل جانب 10)',
        restSeconds: 35,
        durationSeconds: 45,
        muscles: 'عضلات البطن المائلة والعلوية',
        formGuide: 'لامس الكوع الأيمن بالركبة اليسرى مع تدوير الكتف فعلياً دون شد الرقبة باليدين.',
        difficulty: 'متوسط',
        diagramType: 'crunch',
      },
      {
        id: 'leg-raises',
        name: 'رفع الساقين للبطن السفلية',
        sets: 3,
        reps: '12 - 15 تكرار',
        restSeconds: 40,
        durationSeconds: 45,
        muscles: 'البطن السفلية · عضلات الحوض',
        formGuide: 'ألصق أسفل الظهر بالأرض تماماً وانزل بالساقين ببطء دون ملامسة الكعبين للأرض.',
        difficulty: 'متوسط',
        diagramType: 'crunch',
      },
      {
        id: 'side-plank',
        name: 'بلانك جانبي (يمين ويسار)',
        sets: 2,
        reps: '35 ثانية لكل جانب',
        restSeconds: 30,
        durationSeconds: 70,
        muscles: 'الخصر الجانبي · استقرار الكتف',
        formGuide: 'ارفع الوركين لتكوين خط مائل مستقيم واحتفظ بالذراع الأخرى مستقيمة للأعلى.',
        difficulty: 'متوسط',
        diagramType: 'plank',
      },
    ],
  },
  {
    id: 'legs-power-home',
    title: 'الساقين والقوة السفلية',
    subtitle: 'بناء الفخذين والسمانة ورفع الحرق الأيضي طوال اليوم',
    category: 'legs',
    categoryLabel: 'ساقين',
    level: 'متوسط',
    durationMinutes: 25,
    caloriesBurned: 260,
    xpReward: 70,
    image: ASSETS.legs,
    weeklyDay: 'الأربعاء',
    exercises: [
      {
        id: 'bw-squat',
        name: 'سكوات متوازن عميق',
        sets: 4,
        reps: '15 - 20 تكرار',
        restSeconds: 45,
        durationSeconds: 50,
        muscles: 'الفخذ الأمامي · المؤخرة · الجذع',
        formGuide: 'انزل وكأنك تجلس على كرسي خلفي مع إبقاء الصدر مرفوعاً والركبتين بمحاذات القدمين.',
        difficulty: 'مبتدئ',
        diagramType: 'squat',
      },
      {
        id: 'reverse-lunge',
        name: 'طعن خلفي بالتناوب',
        sets: 3,
        reps: '12 تكرار لكل ساق',
        restSeconds: 45,
        durationSeconds: 55,
        muscles: 'الفخذ الأمامي والخلفي · التوازن',
        formGuide: 'خذ خطوة واسعة للخلف وانزل بركبتك الخلفية قرب الأرض بزاوية 90 درجة للركبتين.',
        difficulty: 'متوسط',
        diagramType: 'lunge',
      },
      {
        id: 'glute-bridge',
        name: 'جسر الألوية (Glute Bridge)',
        sets: 3,
        reps: '15 تكرار مع تثبيت ثانيتين',
        restSeconds: 35,
        durationSeconds: 45,
        muscles: 'المؤخرة · الفخذ الخلفي · أسفل الظهر',
        formGuide: 'استلقِ على ظهرك وادفع الوركين للأعلى عبر الكعبين واضغط في القمة ثانيتين.',
        difficulty: 'مبتدئ',
        diagramType: 'plank',
      },
      {
        id: 'wall-sit',
        name: 'الجلوس الثابت على الجدار',
        sets: 3,
        reps: '45 - 60 ثانية',
        restSeconds: 45,
        durationSeconds: 50,
        muscles: 'التحمل العضلي للفخذين',
        formGuide: 'أسند ظهرك كاملاً على الجدار واثنِ الركبتين بزاوية 90 درجة مع توزيع الوزن على الكعبين.',
        difficulty: 'متوسط',
        diagramType: 'squat',
      },
    ],
  },
  {
    id: 'back-posture-reset',
    title: 'الظهر وتصحيح القوام',
    subtitle: 'إبراز الكتفين، تصحيح تقوّس الرقبة، وإعطاء مظهر واثق وأكثر طولاً',
    category: 'back',
    categoryLabel: 'ظهر وقوام',
    level: 'مبتدئ',
    durationMinutes: 20,
    caloriesBurned: 145,
    xpReward: 50,
    weeklyDay: 'الخميس',
    exercises: [
      {
        id: 'superman-hold',
        name: 'تمرين سوبرمان مع التثبيت',
        sets: 4,
        reps: '12 تكرار (ثبات 3 ثوانٍ)',
        restSeconds: 40,
        durationSeconds: 50,
        muscles: 'أسفل الظهر · الكتف الخلفي · المؤخرة',
        formGuide: 'استلقِ على البطن وارفع الصدر والذراعين والساقين بلطف مع النظر للأرض.',
        difficulty: 'مبتدئ',
        diagramType: 'pull',
      },
      {
        id: 'ytw-raises',
        name: 'حروف Y-T-W للظهر العلوي',
        sets: 3,
        reps: '10 تكرارات لكل حرف',
        restSeconds: 35,
        durationSeconds: 55,
        muscles: 'أعلى الظهر · لوح الكتف · القوام',
        formGuide: 'اثنِ الجذع وارفع الذراعين ببطء لتشكيل الحروف مع عصر لوحي الكتف للخلف.',
        difficulty: 'مبتدئ',
        diagramType: 'pull',
      },
      {
        id: 'towel-row',
        name: 'سحب المنشفة الأرضي (للظهر)',
        sets: 3,
        reps: '15 تكرار بشد مستمر',
        restSeconds: 40,
        durationSeconds: 50,
        muscles: 'عضلات اللاتس · منتصف الظهر',
        formGuide: 'أمسك منشفة مشدودة بين يديك واسحبها نحو الصدر أثناء الاستلقاء على البطن.',
        difficulty: 'متوسط',
        diagramType: 'pull',
      },
      {
        id: 'chin-tucks',
        name: 'إرجاع الذقن لتقويم الرقبة والفك',
        sets: 3,
        reps: '12 تكرار (ثبات 5 ثوانٍ)',
        restSeconds: 20,
        durationSeconds: 60,
        muscles: 'عضلات الرقبة العميقة · مظهر خط الفك',
        formGuide: 'اسحب الذقن أفقياً للخلف دون خفض الرأس لتخفيف انحناء الرقبة وإبراز خط الفك.',
        difficulty: 'مبتدئ',
        diagramType: 'pull',
      },
    ],
  },
  {
    id: 'fat-burn-hiit',
    title: 'حرق الدهون المكثّف (HIIT)',
    subtitle: 'رفع اللياقة القلبية وإبراز ملامح الوجه والبطن في وقت قياسي',
    category: 'fat_burn',
    categoryLabel: 'حرق دهون',
    level: 'متقدم',
    durationMinutes: 16,
    caloriesBurned: 245,
    xpReward: 75,
    weeklyDay: 'الجمعة',
    exercises: [
      {
        id: 'jumping-jacks',
        name: 'قفز الفتح والضم السريع',
        sets: 4,
        reps: '40 ثانية عمل',
        restSeconds: 20,
        durationSeconds: 40,
        muscles: 'كامل الجسم · القلب',
        formGuide: 'حافظ على إيقاع متسارع وهبوط ناعم على مقدمة القدمين.',
        difficulty: 'مبتدئ',
        diagramType: 'hiit',
      },
      {
        id: 'mountain-climbers',
        name: 'متسلق الجبال',
        sets: 4,
        reps: '35 ثانية عمل',
        restSeconds: 25,
        durationSeconds: 35,
        muscles: 'البطن · الأكتاف · اللياقة',
        formGuide: 'في وضعية الضغط اسحب الركبتين بالتبادل بسرعة نحو الصدر مع ثبات الوركين.',
        difficulty: 'متوسط',
        diagramType: 'plank',
      },
      {
        id: 'burpees-mod',
        name: 'بيربي منزلي متدرج',
        sets: 3,
        reps: '10 - 12 تكرار',
        restSeconds: 40,
        durationSeconds: 45,
        muscles: 'كامل الجسم · حرق سعرات مرتفع',
        formGuide: 'انزل بيديك للأرض، ارجع للخلف لوضعية بلانك، نفّذ ضغطة ثم اقفز برفق للأعلى.',
        difficulty: 'متقدم',
        diagramType: 'hiit',
      },
      {
        id: 'high-knees',
        name: 'الركض الثابت برفع الركبتين',
        sets: 4,
        reps: '30 ثانية بأقصى سرعة',
        restSeconds: 25,
        durationSeconds: 30,
        muscles: 'الساقين · البطن السفلية · التنفس',
        formGuide: 'ارفع الركبتين لمستوى الخصر وحرّك الذراعين بإيقاع رياضي متوازن.',
        difficulty: 'متوسط',
        diagramType: 'hiit',
      },
    ],
  },
];

export const WEEKLY_SCHEDULE = [
  { day: 'السبت', focus: 'استشفاء نشط ومشي 8,000 خطوة', programId: 'back-posture-reset' },
  { day: 'الأحد', focus: 'بداية الأسبوع — راحة أو إطالة صباحية', programId: null },
  { day: 'الإثنين', focus: 'الصدر والذراعين', programId: 'chest-arms-sculpt' },
  { day: 'الثلاثاء', focus: 'البطن والجذع', programId: 'core-abs-steel' },
  { day: 'الأربعاء', focus: 'الساقين والقوة', programId: 'legs-power-home' },
  { day: 'الخميس', focus: 'الظهر وتصحيح القوام', programId: 'back-posture-reset' },
  { day: 'الجمعة', focus: 'حرق الدهون HIIT', programId: 'fat-burn-hiit' },
];

export interface GroomingStep {
  id: string;
  category: 'skincare' | 'hair' | 'beard' | 'teeth' | 'style' | 'sleep' | 'mindset';
  categoryLabel: string;
  period: 'morning' | 'evening' | 'daily';
  title: string;
  detail: string;
  xp: number;
}

export const GROOMING_ROUTINES: GroomingStep[] = [
  // Skincare
  {
    id: 'skin-am-cleanse',
    category: 'skincare',
    categoryLabel: 'البشرة',
    period: 'morning',
    title: 'غسول وجه لطيف صباحاً',
    detail: 'اغسل وجهك بماء فاتر وغسول مناسب لنوع بشرتك لإزالة الزيوت الليلية دون تجفيف الحاجز.',
    xp: 10,
  },
  {
    id: 'skin-am-spf',
    category: 'skincare',
    categoryLabel: 'البشرة',
    period: 'morning',
    title: 'مرطب + واقي شمس SPF 50',
    detail: 'أهم خطوة لمنع التصبغات والخطوط المبكرة والحفاظ على صفاء وتوحيد لون البشرة.',
    xp: 15,
  },
  {
    id: 'skin-pm-cleanse',
    category: 'skincare',
    categoryLabel: 'البشرة',
    period: 'evening',
    title: 'تنظيف مسائي + ترطيب قبل النوم',
    detail: 'يزيل الأتربة وبقايا واقي الشمس ويهيئ البشرة للتجدد خلال النوم العميق.',
    xp: 15,
  },
  // Hair
  {
    id: 'hair-style',
    category: 'hair',
    categoryLabel: 'الشعر',
    period: 'morning',
    title: 'تصفيف الشعر بمنتج مطفي خفيف',
    detail: 'استخدم كمية بسيطة من طين أو كريم مات وتجنّب الجل اللامع الذي يلتصق بفروة الرأس.',
    xp: 10,
  },
  {
    id: 'hair-care',
    category: 'hair',
    categoryLabel: 'الشعر',
    period: 'evening',
    title: 'تمشيط وتدليك فروة الرأس دقيقتين',
    detail: 'ينشط الدورة الدموية ويدعم كثافة الشعر؛ اغسل بالشامبو 2-3 مرات أسبوعياً فقط.',
    xp: 10,
  },
  // Beard
  {
    id: 'beard-line',
    category: 'beard',
    categoryLabel: 'اللحية',
    period: 'daily',
    title: 'تهذيب خط الرقبة والخدين',
    detail: 'اجعل خط الرقبة بإصبعين فوق تفاحة آدم لإبراز زاوية الفك وإزالة الشعر العشوائي.',
    xp: 15,
  },
  {
    id: 'beard-oil',
    category: 'beard',
    categoryLabel: 'اللحية',
    period: 'evening',
    title: 'قطرتان زيت لحية أو ترطيب الجلد تحتها',
    detail: 'يمنع الجفاف والحكة ويعطي اللحية مظهراً صحياً متناسقاً.',
    xp: 10,
  },
  // Teeth
  {
    id: 'teeth-am',
    category: 'teeth',
    categoryLabel: 'الأسنان',
    period: 'morning',
    title: 'تنظيف الأسنان + تنظيف اللسان',
    detail: 'دقيقتان بمعجون الفلورايد مع كاشط لسان لانتعاش فوري وابتسامة أنظف.',
    xp: 10,
  },
  {
    id: 'teeth-pm',
    category: 'teeth',
    categoryLabel: 'الأسنان',
    period: 'evening',
    title: 'تنظيف مسائي + خيط طبي للأسنان',
    detail: 'الوقاية الأساسية من التهابات اللثة ورائحة الفم الصباحية وتراكم الجير.',
    xp: 15,
  },
  // Style
  {
    id: 'style-fit',
    category: 'style',
    categoryLabel: 'الأناقة',
    period: 'morning',
    title: 'ملابس متناسقة المقاس وألوان هادئة',
    detail: 'تأكد من نظافة الحذاء، توافق المقاس عند الكتفين والخصر، وعطر نظيف خفيف.',
    xp: 10,
  },
  // Sleep
  {
    id: 'sleep-wind',
    category: 'sleep',
    categoryLabel: 'النوم',
    period: 'evening',
    title: 'إبعاد الشاشات 45 دقيقة قبل النوم',
    detail: 'النوم 7.5 - 8 ساعات يقلل هالات العين، يخفض انتفاخ الوجه، ويرفع هرمون التعافي.',
    xp: 20,
  },
  // Confidence & Discipline
  {
    id: 'mindset-posture',
    category: 'mindset',
    categoryLabel: 'الثقة والانضباط',
    period: 'daily',
    title: 'وضعية جسم مفرودة + تواصل بصري هادئ',
    detail: 'أرجع الكتفين للخلف، تحدث بنبرة أهدأ وأوضح، والتزم بمهام يومك دون تأجيل.',
    xp: 15,
  },
];

export interface DailyMission {
  id: string;
  title: string;
  detail: string;
  xp: number;
  category: string;
}

export const DAILY_MISSIONS: DailyMission[] = [
  { id: 'mission-water', title: 'إكمال هدف الماء اليومي', detail: 'توزيع شرب الماء من الصباح حتى المساء', xp: 25, category: 'الترطيب' },
  { id: 'mission-workout', title: 'إتمام تمرين منزلي واحد', detail: '15 دقيقة على الأقل دون معدات', xp: 40, category: 'اللياقة' },
  { id: 'mission-skin', title: 'روتين البشرة الصباحي والمسائي', detail: 'غسول + مرطب + واقي شمس', xp: 25, category: 'العناية' },
  { id: 'mission-protein', title: 'الوصول لهدف البروتين اليومي', detail: 'دعم بناء العضل وحرق الدهون', xp: 30, category: 'التغذية' },
  { id: 'mission-steps', title: 'المشي 7,500 خطوة على الأقل', detail: 'تحسين الدورة الدموية وتقليل انتفاخ الوجه', xp: 30, category: 'النشاط' },
  { id: 'mission-sleep', title: 'النوم في موعد ثابت (7.5+ ساعات)', detail: 'الأولوية الأولى لحيوية العينين والطاقة', xp: 35, category: 'النوم' },
];

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  xpBonus: number;
  check: (state: AppDataState) => boolean;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-scan',
    title: 'البداية الواعية',
    description: 'أجريت أول مسح وجه ذكي لك لقياس نقطة الانطلاق.',
    xpBonus: 50,
    check: (s) => s.faceScans.length >= 1,
  },
  {
    id: 'first-workout',
    title: 'أول جلسة منزلية',
    description: 'أتممت تمرينك المنزلي الأول دون جيم أو معدات.',
    xpBonus: 40,
    check: (s) => s.workoutLogs.length >= 1,
  },
  {
    id: 'five-workouts',
    title: 'ثبات الأبطال',
    description: 'أتممت 5 جلسات تمارين منزلية مسجلة.',
    xpBonus: 100,
    check: (s) => s.workoutLogs.length >= 5,
  },
  {
    id: 'scan-compare',
    title: 'توثيق التطور',
    description: 'أجريت مسحين أو أكثر للمقارنة بين النتائج.',
    xpBonus: 80,
    check: (s) => s.faceScans.length >= 2,
  },
  {
    id: 'xp-500',
    title: 'المستوى المتقدم',
    description: 'وصلت إلى 500 نقطة XP من الانضباط اليومي.',
    xpBonus: 60,
    check: (s) => s.xp >= 500,
  },
  {
    id: 'streak-7',
    title: 'أسبوع كامل من الانضباط',
    description: 'حافظت على سلسلة التزام لمدة 7 أيام متتالية.',
    xpBonus: 120,
    check: (s) => s.streakDays >= 7,
  },
  {
    id: 'meal-planner',
    title: 'خطة تغذية ذكية',
    description: 'ولّدت خطة وجبات مخصصة لهدفك عبر الذكاء الاصطناعي.',
    xpBonus: 35,
    check: (s) => s.mealPlan !== null,
  },
  {
    id: 'photo-tracker',
    title: 'توثيق بالصور',
    description: 'أضفت أول صورة تقدم إلى ألبومك المحمي.',
    xpBonus: 30,
    check: (s) => s.progressPhotos.length >= 1,
  },
];

export const LEVEL_TITLES = [
  'مبتدئ طموح',
  'باني العادات',
  'منضبط يومياً',
  'صاعد بقوة',
  'متوازن المظهر',
  'متقدم بدنياً',
  'نخبة الانضباط',
  'نسخة استثنائية',
];
