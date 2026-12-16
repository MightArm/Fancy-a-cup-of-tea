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
    role: 'مدیریت',
    note: 'مهدی و نگار',
    mark: 'م',
    tone: 'tea',
  },
  {
    role: 'گرافیست و باقی...',
    note: 'نگار، آرمان، زیبا و امیرکربن',
    
    mark: 'گ',
    tone: 'sage',
  },
  {
    role: 'مترجمان و ویراستاران',
    note: 'سپهر، نگار، مهدی، سروین، عرفانه، سَها، یزدان، آدرین، زینب، برسام، امیرکربن، یزدان، پارسا، وانیا، آوین، پدرام، مهراد، امیر مهدی، هانا، آرمان، آرمیتا',
    mark: 'و',
    tone: 'ink',
  },
];

export const teamNote = '';
