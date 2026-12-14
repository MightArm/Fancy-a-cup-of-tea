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
    persianTitle: 'اتاقی رو به باران',
    originalTitle: 'A Room Facing the Rain',
    author: 'نویسندهٔ نمونه',
    description:
      'یه قصهٔ آروم دربارهٔ دوستی، تغییر و پیدا کردن جای خودت توی یه شهر شلوغ.',
    status: 'translating',
    sample: true,
    cover: {variant: 'window', alt: 'جلد نمونهٔ کتاب اتاقی رو به باران'},
  },
  {
    id: 'sample-short-summer',
    persianTitle: 'تابستانِ کوتاه',
    originalTitle: 'The Short Summer',
    author: 'نویسندهٔ نمونه',
    description:
      'تابستونی که قرار بود مثل همیشه باشه، ولی یه نامهٔ قدیمی همه‌چیز رو عوض می‌کنه.',
    status: 'editing',
    sample: true,
    cover: {variant: 'arch', alt: 'جلد نمونهٔ کتاب تابستانِ کوتاه'},
  },
  {
    id: 'sample-blue-notebook',
    persianTitle: 'دفترِ آبی',
    originalTitle: 'The Blue Notebook',
    author: 'نویسندهٔ نمونه',
    description:
      'دفتر خاطرات یه نوجوان که بین مدرسه، خانواده و رؤیاهاش گیر کرده.',
    status: 'published',
    sample: true,
    cover: {variant: 'moon', alt: 'جلد نمونهٔ کتاب دفترِ آبی'},
  },
  {
    id: 'sample-long-nights',
    persianTitle: 'قصه‌های شبِ بلند',
    originalTitle: 'Tales for Long Nights',
    author: 'نویسندهٔ نمونه',
    description:
      'مجموعه‌ای از قصه‌های کوتاه برای شب‌هایی که خوابت نمی‌بره.',
    status: 'soon',
    sample: true,
    cover: {variant: 'leaves', alt: 'جلد نمونهٔ کتاب قصه‌های شبِ بلند'},
  },
];
