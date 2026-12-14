import {useEffect, useState} from 'react';
import {donationsApi} from '@/lib/api';
import type {PaymentMode} from '@shared/types';

export type PaymentModeState = PaymentMode | 'unknown' | 'loading';

export function usePaymentMode(): PaymentModeState {
  const [mode, setMode] = useState<PaymentModeState>('loading');

  useEffect(() => {
    let cancelled = false;
    donationsApi
      .health()
      .then((health) => {
        if (!cancelled) setMode(health.paymentMode);
      })
      .catch(() => {
        if (!cancelled) setMode('unknown');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return mode;
}
