export type TeamPlaceholder = {
  role: string;
  note: string;
  mark: string;
  tone: 'tea' | 'sage' | 'ink';
};

/**
 * جایگاه اعضای تیم. هیچ نام، عکس یا سابقه‌ای اینجا ساخته نشده؛
 * تا وقتی اطلاعات واقعی برسد، همه با برچسب «جای معرفی» نمایش داده می‌شوند.
 */
export const team: TeamPlaceholder[] = [
  {
    role: 'مترجم',
    note: 'اینجا جای معرفی کوتاه و چند کتاب محبوبشه.',
    mark: 'م',
    tone: 'tea',
  },
  {
    role: 'ویراستار',
    note: 'اینجا جای توضیح دربارهٔ دقت و سلیقه‌اش توی ویرایشه.',
    mark: 'و',
    tone: 'sage',
  },
  {
    role: 'هماهنگ‌کننده',
    note: 'اینجا جای معرفی کسیه که همهٔ این قصه‌ها رو کنار هم نگه می‌داره.',
    mark: 'ه',
    tone: 'ink',
  },
];

export const teamNote = 'عکس‌ها و معرفی واقعی اعضا هنوز ثبت نشده‌اند.';
