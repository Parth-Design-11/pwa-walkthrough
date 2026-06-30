/** Thrown when the OTP code does not match (4xx from verify endpoint). */
export class OtpInvalidError extends Error {
  constructor(message = "Incorrect OTP. Please try again.") {
    super(message);
    this.name = "OtpInvalidError";
  }
}

/** Thrown when the phone number format is invalid. */
export class InvalidPhoneError extends Error {
  constructor(message = "Please enter a valid 10-digit mobile number.") {
    super(message);
    this.name = "InvalidPhoneError";
  }
}

/** Thrown when OTP send is rate-limited. */
export class OtpRateLimitError extends Error {
  constructor(message = "Too many OTP requests. Please try again later.") {
    super(message);
    this.name = "OtpRateLimitError";
  }
}

/** Thrown when a feature has no backend API yet (real mode). */
export class FeatureUnavailableError extends Error {
  constructor(message = "This feature is not available yet.") {
    super(message);
    this.name = "FeatureUnavailableError";
  }
}

/** Thrown when an opt-out action exceeds the daily limit for one or more LOBs. */
export class OptOutLimitError extends Error {
  readonly lobIds: string[];

  constructor(lobIds: string[], message?: string) {
    super(
      message ??
        "You can only opt out of a business line once per day. Try again tomorrow."
    );
    this.name = "OptOutLimitError";
    this.lobIds = lobIds;
  }
}
