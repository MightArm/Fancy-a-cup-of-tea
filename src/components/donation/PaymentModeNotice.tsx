import {supportSection} from '@/content/site';
import type {PaymentModeState} from '@/hooks/usePaymentMode';
import {Icon} from '@/components/ui/Icon';

export function PaymentModeNotice({mode}: {mode: PaymentModeState}) {
  if (mode === 'demo') {
    return (
      <div
        role="status"
        className="demo-stripes flex items-start gap-3 rounded-[8px] border border-sage/40 bg-sage/10 px-4 py-3 text-sm leading-6 text-sage-strong"
      >
        <Icon name="info" size={18} className="mt-0.5 shrink-0" />
        <p>{supportSection.demoNotice}</p>
      </div>
    );
  }

  if (mode === 'live') {
    return (
      <div className="flex items-start gap-3 rounded-[8px] border border-line bg-paper px-4 py-3 text-sm leading-6 text-ink-muted">
        <Icon name="lock" size={18} className="mt-0.5 shrink-0 text-tea-strong" />
        <p>{supportSection.liveNotice}</p>
      </div>
    );
  }

  return null;
}
