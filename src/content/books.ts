export type CoverVariant = 'arch' | 'window' | 'moon' | 'leaves';
export type BookStatus = 'published' | 'translating' | 'editing' | 'soon';

export type Book = {
  id: string;
  persianTitle: string;
  originalTitle?: string;
  author: string;
  description: string;
  status: BookStatus;
  /** این ورودی صراحتاً نمونه است و باید با دادهٔ واقعی جایگزین شود. */
  sample: true;
  cover: {
    variant: CoverVariant;
    /** اگر جلد واقعی موجود شد، این مسیر جای طراحی تولیدشده را می‌گیرد. */
    image?: string;
    alt?: string;
  };
};

export const statusLabels: Record<BookStatus, string> = {
  published: 'منتشرشده',
  translating: 'در دست ترجمه',
  editing: 'در حال ویرایش',
  soon: 'به‌زودی',
};

/**
 * نمونه‌های واضح. عنوان‌ها، نویسندگان و وضعیت‌ها واقعی نیستند و عمداً
 * «نویسندهٔ نمونه» و برچسب «نمونه» دارند.
 */
export const books: Book[] = [
    {
    id: 'sample-rainy-room',
    persianTitle: 'مدرسه جاسوسی 10: پروژه X',
    originalTitle: 'Spy School Project X',
    author: 'استوارت گیبز',
    description:
      'یک ساعت بعد از اخرین امتحان بن، معلوم میشه ک قرار بوده به جون بن سوقصد شه و مدرسه میره هوا، و اینکه این اخرین سوقصد نبوده.!',
    status: 'published',
    sample: true,
    cover: {variant: 'window', image: '/images/books/cover-0.webp', alt: 'جلد مدرسه جاسوسی 10 نوشته استوارت گیبز'},
  },
  {
    id: 'sample-rainy-room',
    persianTitle: 'مدرسه جاسوسی 11: عملیات برفی',
    originalTitle: 'Spy School Goes North',
    author: 'استوارت گیبز',
    description:
      'بعد از وقایا و دردسرهایی که موری جلد پیش برای همشون بوجود اورد، مدرسه جاسوسی تعطیل شده و همه دانش آموزا به خونه‌هاشون برگشتن.',
    status: 'published',
    sample: true,
    cover: {variant: 'window', image: '/images/books/cover-1.webp', alt: 'جلد مدرسه جاسوسی 11 نوشته استوارت گیبز'},
  },
  {
    id: 'sample-short-summer',
    persianTitle: 'مدرسه جاسوسی 12: ماموریت وحشی',
    originalTitle: 'Spy School Goes Wild',
    author: 'استوارت گیبز',
    description:
      'موری هیل از اتفاقات جلد قبلی جون سالم به در می‌بره و حالا به دنبال اینه که دوباره پولی به جیب بزنه و تلافی‌شو سر بن در بیاره.',
    status: 'published',
    sample: true,
    cover: {variant: 'arch', image: '/images/books/cover-2.webp', alt: 'جلد مدرسه جاسوسی 12 نوشته استوارت گیبز'},
  },
  {
    id: 'sample-blue-notebook',
    persianTitle: 'مدرسه جاسوسی 13: خاموشی',
    originalTitle: 'Spy School Blackout',
    author: 'استوارت گیبز',
    description:
      'بعد از اتفاقات جلد پیش بن و دوستانش تصمیم میگیرن برن پیش اوراین، اما به محظ اینکه میرسن، برق کل زمین میره!',
    status: 'published',
    sample: true,
    cover: {variant: 'moon', image: '/images/books/cover-3.webp', alt: 'جلد مدرسه جاسوسی 13 نوشته استوارت گیبز'},
  },
  {
    id: 'sample-long-nights',
    persianTitle: 'آخرین تفنگدار',
    originalTitle: 'The Last Musketeer',
    author: 'استوارت گیبز',
    description:
      'گِرِگ ریچ یه پسر 14 ساله‌ست که با خانواده‌اش به یک سفر اجباری به پاریس رفته، جایی که طی اتفاقاتی، در زمان سفر می‌کنه و به سال 1615 میلادی برمی‌گرده.',
    status: 'published',
    sample: true,
    cover: {variant: 'leaves', image: '/images/books/cover-4.webp', alt: 'جلد آخرین تفنگدار نوشته استوارت گیبز'},
  },
  {
    id: 'sample-long-nights',
    persianTitle: 'آخرین تفنگدار 2',
    originalTitle: 'The Last Musketeer 2',
    author: 'استوارت گیبز',
    description:
      'گرگ بعد اتفاقات جلد قبل حالا به دنبال یه راهیه که برگرده خونه.',
    status: 'translating',
    sample: true,
    cover: {variant: 'leaves', alt: 'جلد نمونهٔ کتاب قصه‌های شبِ بلند'},
  },
  {
    id: 'sample-blue-notebook',
    persianTitle: 'مدرسه جاسوسی 14',
    originalTitle: 'Spy School Goes East',
    author: 'استوارت گیبز',
    description:
      'یه جلد دیگه از مجموعه محبوب مدرسه جاسوسی که دنباله رو اتفاقات جلد قبل هست.',
    status: 'translating',
    sample: true,
    cover: {variant: 'moon', alt: 'جلد نمونهٔ کتاب دفترِ آبی'},
  },
];
