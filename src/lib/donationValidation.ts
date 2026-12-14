import {
  CUSTOM_AMOUNT,
  findCategory,
  validateCustomAmount,
  type DonationCategoryId,
} from '@shared/donation';
import {supportSection} from '@/content/site';
import {parseAmountInput} from './format';

export type DonationSelection = DonationCategoryId | 'custom' | null;

export type DonationDetails = {
  selection: DonationSelection;
  customAmount: string;
  name: string;
  message: string;
  isAnonymous: boolean;
  publishConsent: boolean;
};

export type DonationErrors = Partial<
  Record<'amount' | 'name' | 'message' | 'consent', string>
>;

export type DonationValidation = {
  errors: DonationErrors;
  amount: number | null;
  valid: boolean;
  hasPublishConsent: boolean;
};

const MAX_NAME = 60;
const MAX_MESSAGE = 400;

export function validateDonationDetails(details: DonationDetails): DonationValidation {
  const errors: DonationErrors = {};
  let amount: number | null = null;

  if (!details.selection) {
    errors.amount = supportSection.errors.amountRequired;
  } else if (details.selection === 'custom') {
    const parsed = parseAmountInput(details.customAmount);
    if (parsed === null) {
      errors.amount = supportSection.errors.amountInvalid;
    } else {
      const customError = validateCustomAmount(parsed);
      if (customError) {
        errors.amount =
          parsed < CUSTOM_AMOUNT.min
            ? supportSection.errors.amountMin
            : parsed > CUSTOM_AMOUNT.max
              ? supportSection.errors.amountMax
              : customError;
      } else {
        amount = parsed;
      }
    }
  } else {
    amount = findCategory(details.selection)?.amountToman ?? null;
    if (amount === null) errors.amount = supportSection.errors.amountRequired;
  }

  const name = details.name.trim();
  const message = details.message.trim();

  if (Array.from(name).length > MAX_NAME) {
    errors.name = supportSection.errors.nameTooLong;
  }
  if (Array.from(message).length > MAX_MESSAGE) {
    errors.message = supportSection.errors.messageTooLong;
  }

  const hasPublishConsent = details.publishConsent && message.length > 0;
  if (details.publishConsent && message.length === 0) {
    errors.consent = supportSection.errors.consentNeedsMessage;
  }

  return {
    errors,
    amount,
    valid: Object.keys(errors).length === 0 && amount !== null,
    hasPublishConsent,
  };
}
