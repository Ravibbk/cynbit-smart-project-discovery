import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { useIdempotencyKey } from '../../hooks/useIdempotencyKey.js';
import { ApiError, submitDiscoveryRequest } from '../../services/api.js';
import {
  COMPANY_SIZE_OPTIONS,
  GOAL_OPTIONS,
  STEP_FIELDS,
  TIMELINE_OPTIONS,
  discoveryFormSchema,
} from '../../utils/discoverySchema.js';
import { BriefResult } from './BriefResult.jsx';

const STEP_META = [
  { number: 1, title: 'Goal', heading: 'What are you trying to accomplish?' },
  { number: 2, title: 'Problem', heading: 'Describe the problem in your own words' },
  { number: 3, title: 'Situation', heading: 'Tell us about your current setup' },
  { number: 4, title: 'Contact', heading: 'Where should we send your brief?' },
];

const DEFAULT_VALUES = {
  goal: '',
  description: '',
  hasExistingSystem: '',
  existingSystemDetails: '',
  companySize: '',
  timeline: '',
  name: '',
  email: '',
  company: '',
  phone: '',
  website: '',
};

export function DiscoveryFlow() {
  const [step, setStep] = useState(1);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [idempotencyKey, rotateIdempotencyKey] = useIdempotencyKey();

  const stepHeadingRef = useRef(null);
  const hasNavigatedRef = useRef(false);

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(discoveryFormSchema),
    defaultValues: DEFAULT_VALUES,
    mode: 'onTouched',
  });

  const watchedDescription = watch('description') || '';
  const watchedExistingSystem = watch('hasExistingSystem');
  const watchedGoal = watch('goal');

  useEffect(() => {
    if (!hasNavigatedRef.current) return;
    stepHeadingRef.current?.focus();
  }, [step, submissionResult]);

  async function handleNext() {
    setSubmitError('');
    const fieldsToValidate = STEP_FIELDS[step];
    const valid = await trigger(fieldsToValidate, { shouldFocus: true });
    if (!valid) return;

    hasNavigatedRef.current = true;
    setStep((prev) => Math.min(4, prev + 1));
  }

  function handleBack() {
    setSubmitError('');
    hasNavigatedRef.current = true;
    setStep((prev) => Math.max(1, prev - 1));
  }

  async function onSubmit(values) {
    if (isSubmitting) return;
    setSubmitError('');
    setIsSubmitting(true);

    try {
      const payload = {
        goal: values.goal,
        description: values.description.trim(),
        hasExistingSystem: values.hasExistingSystem === 'yes',
        existingSystemDetails: values.existingSystemDetails?.trim() || '',
        companySize: values.companySize,
        timeline: values.timeline,
        name: values.name.trim(),
        email: values.email.trim(),
        company: values.company.trim(),
        phone: values.phone?.trim() || '',
        website: values.website || '',
        idempotencyKey,
      };

      const data = await submitDiscoveryRequest(payload);
      hasNavigatedRef.current = true;
      setSubmissionResult(data);
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) {
        for (const [field, message] of Object.entries(err.fieldErrors)) {
          setError(field, { type: 'server', message });
        }
      }
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to reach the discovery service. Check your connection and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleStartOver() {
    reset(DEFAULT_VALUES);
    rotateIdempotencyKey();
    setSubmissionResult(null);
    setSubmitError('');
    hasNavigatedRef.current = true;
    setStep(1);
  }

  if (submissionResult) {
    return <BriefResult result={submissionResult} onStartOver={handleStartOver} />;
  }

  const currentMeta = STEP_META[step - 1];
  const progressPercent = Math.round((step / STEP_META.length) * 100);

  return (
    <div className="space-y-6">
      <div aria-label="Discovery progress" className="rounded-2xl border border-[#d0dcdd] bg-white p-4 sm:p-5">
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#455052]">
          <span>
            Step {step} of {STEP_META.length}: {currentMeta.title}
          </span>
          <span>{progressPercent}%</span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={STEP_META.length}
          aria-label="Discovery step progress"
          className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#e3eff0]"
        >
          <div
            className="h-full rounded-full bg-[#006067] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <ol className="mt-3 hidden grid-cols-4 gap-2 sm:grid">
          {STEP_META.map((item) => (
            <li
              key={item.number}
              className={`text-xs font-semibold ${
                item.number === step
                  ? 'text-[#006067]'
                  : item.number < step
                    ? 'text-[#181c1d]'
                    : 'text-[#6c787a]'
              }`}
            >
              {item.number}. {item.title}
            </li>
          ))}
        </ol>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="rounded-2xl border border-[#d0dcdd] bg-white p-5 shadow-xs sm:p-8"
      >
        <h2
          ref={stepHeadingRef}
          tabIndex={-1}
          className="font-display text-xl font-extrabold text-[#181c1d] outline-none sm:text-2xl"
        >
          {currentMeta.heading}
        </h2>

        {step === 1 && (
          <fieldset className="mt-5 space-y-3">
            <legend className="sr-only">Project goal options</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {GOAL_OPTIONS.map((option) => {
                const inputId = `goal-${option.value}`;
                const selected = watchedGoal === option.value;
                return (
                  <label
                    key={option.value}
                    htmlFor={inputId}
                    className={`flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                      selected
                        ? 'border-[#006067] bg-[#e9f4f5]'
                        : 'border-[#d0dcdd] bg-[#f7fafa] hover:border-[#8faeb0]'
                    }`}
                  >
                    <input
                      id={inputId}
                      type="radio"
                      value={option.value}
                      {...register('goal')}
                      className="mt-1 h-4 w-4 shrink-0 accent-[#006067]"
                    />
                    <span>
                      <span className="block text-sm font-bold text-[#181c1d]">
                        {option.label}
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-[#455052]">
                        {option.hint}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
            <div aria-live="polite">
              {errors.goal && (
                <p className="mt-2 text-sm font-semibold text-[#b42318]">{errors.goal.message}</p>
              )}
            </div>
          </fieldset>
        )}

        {step === 2 && (
          <div className="mt-5 space-y-3">
            <label htmlFor="problem-description" className="block text-sm font-semibold text-[#181c1d]">
              What happens today, and what should work differently?
            </label>
            <textarea
              id="problem-description"
              rows={6}
              maxLength={1000}
              placeholder="Example: Our support team receives 300+ inquiries per week across email and WhatsApp, and manually copies lead details into spreadsheets before anyone follows up."
              aria-describedby="description-help description-error"
              aria-invalid={Boolean(errors.description)}
              {...register('description')}
              className="w-full rounded-xl border border-[#bdc9ca] bg-[#f7fafa] p-3.5 text-base text-[#181c1d] placeholder:text-[#667375] focus:border-[#006067] focus:bg-white"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#455052]">
              <span id="description-help">
                Minimum 30 characters. Plain business context works best.
              </span>
              <span
                className={`font-semibold ${
                  watchedDescription.trim().length < 30 ? 'text-[#455052]' : 'text-[#006067]'
                }`}
              >
                {watchedDescription.length} / 1000
              </span>
            </div>
            <div id="description-error" aria-live="polite">
              {errors.description && (
                <p className="text-sm font-semibold text-[#b42318]">
                  {errors.description.message}
                </p>
              )}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="mt-5 space-y-6">
            <fieldset className="space-y-2.5">
              <legend className="text-sm font-semibold text-[#181c1d]">
                Do you already have an existing system or workflow for this?
              </legend>
              <div className="grid grid-cols-2 gap-3 sm:max-w-sm">
                {[
                  { value: 'yes', label: 'Yes, we do' },
                  { value: 'no', label: 'No, starting fresh' },
                ].map((choice) => (
                  <label
                    key={choice.value}
                    htmlFor={`existing-${choice.value}`}
                    className={`flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border px-4 py-2.5 text-sm font-semibold ${
                      watchedExistingSystem === choice.value
                        ? 'border-[#006067] bg-[#e9f4f5] text-[#00474d]'
                        : 'border-[#d0dcdd] bg-[#f7fafa] text-[#181c1d]'
                    }`}
                  >
                    <input
                      id={`existing-${choice.value}`}
                      type="radio"
                      value={choice.value}
                      {...register('hasExistingSystem')}
                      className="h-4 w-4 accent-[#006067]"
                    />
                    {choice.label}
                  </label>
                ))}
              </div>
              <div aria-live="polite">
                {errors.hasExistingSystem && (
                  <p className="text-sm font-semibold text-[#b42318]">
                    {errors.hasExistingSystem.message}
                  </p>
                )}
              </div>
            </fieldset>

            {watchedExistingSystem === 'yes' && (
              <div className="space-y-1.5">
                <label
                  htmlFor="existing-system-details"
                  className="block text-sm font-semibold text-[#181c1d]"
                >
                  Current tools or platform (optional)
                </label>
                <input
                  id="existing-system-details"
                  type="text"
                  maxLength={300}
                  placeholder="Example: Zoho CRM, WordPress site, or custom PHP billing database"
                  {...register('existingSystemDetails')}
                  className="min-h-[44px] w-full rounded-xl border border-[#bdc9ca] bg-[#f7fafa] px-3.5 py-2.5 text-base text-[#181c1d] placeholder:text-[#667375] focus:border-[#006067] focus:bg-white"
                />
                <div aria-live="polite">
                  {errors.existingSystemDetails && (
                    <p className="text-sm font-semibold text-[#b42318]">
                      {errors.existingSystemDetails.message}
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="company-size" className="block text-sm font-semibold text-[#181c1d]">
                  Company size
                </label>
                <select
                  id="company-size"
                  aria-invalid={Boolean(errors.companySize)}
                  {...register('companySize')}
                  className="min-h-[44px] w-full rounded-xl border border-[#bdc9ca] bg-[#f7fafa] px-3.5 py-2.5 text-base text-[#181c1d] focus:border-[#006067] focus:bg-white"
                >
                  <option value="">Select team size</option>
                  {COMPANY_SIZE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <div aria-live="polite">
                  {errors.companySize && (
                    <p className="text-sm font-semibold text-[#b42318]">
                      {errors.companySize.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="timeline" className="block text-sm font-semibold text-[#181c1d]">
                  Expected timeline
                </label>
                <select
                  id="timeline"
                  aria-invalid={Boolean(errors.timeline)}
                  {...register('timeline')}
                  className="min-h-[44px] w-full rounded-xl border border-[#bdc9ca] bg-[#f7fafa] px-3.5 py-2.5 text-base text-[#181c1d] focus:border-[#006067] focus:bg-white"
                >
                  <option value="">Select target timeline</option>
                  {TIMELINE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <div aria-live="polite">
                  {errors.timeline && (
                    <p className="text-sm font-semibold text-[#b42318]">
                      {errors.timeline.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="contact-name" className="block text-sm font-semibold text-[#181c1d]">
                  Full name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Aarav Mehta"
                  aria-invalid={Boolean(errors.name)}
                  {...register('name')}
                  className="min-h-[44px] w-full rounded-xl border border-[#bdc9ca] bg-[#f7fafa] px-3.5 py-2.5 text-base text-[#181c1d] placeholder:text-[#667375] focus:border-[#006067] focus:bg-white"
                />
                <div aria-live="polite">
                  {errors.name && (
                    <p className="text-sm font-semibold text-[#b42318]">{errors.name.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-email" className="block text-sm font-semibold text-[#181c1d]">
                  Work email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  autoComplete="email"
                  placeholder="aarav@company.com"
                  aria-invalid={Boolean(errors.email)}
                  {...register('email')}
                  className="min-h-[44px] w-full rounded-xl border border-[#bdc9ca] bg-[#f7fafa] px-3.5 py-2.5 text-base text-[#181c1d] placeholder:text-[#667375] focus:border-[#006067] focus:bg-white"
                />
                <div aria-live="polite">
                  {errors.email && (
                    <p className="text-sm font-semibold text-[#b42318]">{errors.email.message}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="contact-company"
                  className="block text-sm font-semibold text-[#181c1d]"
                >
                  Company
                </label>
                <input
                  id="contact-company"
                  type="text"
                  autoComplete="organization"
                  placeholder="Acme Logistics"
                  aria-invalid={Boolean(errors.company)}
                  {...register('company')}
                  className="min-h-[44px] w-full rounded-xl border border-[#bdc9ca] bg-[#f7fafa] px-3.5 py-2.5 text-base text-[#181c1d] placeholder:text-[#667375] focus:border-[#006067] focus:bg-white"
                />
                <div aria-live="polite">
                  {errors.company && (
                    <p className="text-sm font-semibold text-[#b42318]">{errors.company.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-phone" className="block text-sm font-semibold text-[#181c1d]">
                  Phone (optional)
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+91 98765 43210"
                  aria-invalid={Boolean(errors.phone)}
                  {...register('phone')}
                  className="min-h-[44px] w-full rounded-xl border border-[#bdc9ca] bg-[#f7fafa] px-3.5 py-2.5 text-base text-[#181c1d] placeholder:text-[#667375] focus:border-[#006067] focus:bg-white"
                />
                <div aria-live="polite">
                  {errors.phone && (
                    <p className="text-sm font-semibold text-[#b42318]">{errors.phone.message}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="sr-only" aria-hidden="true">
              <label htmlFor="contact-website">Leave this field blank</label>
              <input
                id="contact-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                {...register('website')}
              />
            </div>
          </div>
        )}

        {submitError && (
          <div
            role="alert"
            aria-live="polite"
            className="mt-5 flex flex-col gap-3 rounded-xl border border-[#f5c2c0] bg-[#fef3f2] p-4 text-sm text-[#912018] sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-lg border border-[#d92d20] bg-white px-3.5 py-1.5 text-xs font-bold text-[#912018] hover:bg-[#fef3f2]"
            >
              Try again
            </button>
          </div>
        )}

        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[#e5eded] pt-6 sm:flex-row sm:items-center sm:justify-between">
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              disabled={isSubmitting}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#bdc9ca] bg-white px-5 py-2.5 text-sm font-semibold text-[#181c1d] hover:bg-[#edf4f4] disabled:opacity-60"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </button>
          ) : (
            <span className="text-xs text-[#455052]">Your answers are kept if you go back.</span>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#006067] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#00474d]"
            >
              Next step
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#006067] px-7 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#00474d] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Generating project brief...
                </>
              ) : (
                <>
                  Generate project brief
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
