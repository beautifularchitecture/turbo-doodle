import { type Details, type Problems, STATES } from "@/lib/order";

type FieldProps = {
  name: keyof Problems; label: string; problems: Problems; value?: string; autoComplete?: string;
  type?: string; readOnly?: boolean; inputMode?: "numeric" | "email" | "tel"; required?: boolean; maxLength?: number;
};

export function Field({ name, label, problems, value, required = true, maxLength = 120, ...input }: FieldProps) {
  const problem = problems[name];
  return (
    <div className="field">
      <label htmlFor={`f-${name}`}>{label}</label>
      <input
        id={`f-${name}`} name={name} defaultValue={value} maxLength={maxLength} {...input}
        aria-required={required} aria-invalid={Boolean(problem)} aria-describedby={problem && `f-${name}-problem`}
      />
      {problem && <p className="problem" id={`f-${name}-problem`}>{problem}</p>}
    </div>
  );
}

/** Where to deliver. Used at checkout and on the account page. */
export function DetailFields({ problems, details }: { problems: Problems; details?: Details | null }) {
  return (
    <>
      <Field name="street" label="Street address" problems={problems} value={details?.street} autoComplete="street-address" />
      <Field name="suburb" label="Suburb" problems={problems} value={details?.suburb} autoComplete="address-level2" maxLength={80} />
      <div className="field-pair">
        <div className="field">
          <label htmlFor="f-state">State</label>
          <select
            id="f-state" name="state" className="pill" defaultValue={details?.state ?? "NSW"} autoComplete="address-level1"
            aria-invalid={Boolean(problems.state)} aria-describedby={problems.state && "f-state-problem"}
          >
            {STATES.map((state) => <option key={state}>{state}</option>)}
          </select>
          {problems.state && <p className="problem" id="f-state-problem">{problems.state}</p>}
        </div>
        <Field name="postcode" label="Postcode" problems={problems} value={details?.postcode} autoComplete="postal-code" inputMode="numeric" maxLength={4} />
      </div>
      <Field name="phone" label="Phone (optional)" problems={problems} value={details?.phone} autoComplete="tel" type="tel" required={false} maxLength={30} />
    </>
  );
}

/** Moves to the first field that needs fixing. */
export const focusFirst = (form: HTMLFormElement, problems: Problems) => {
  const first = [...form.elements].find((el) => (el as HTMLInputElement).name in problems);
  (first as HTMLElement | undefined)?.focus();
  return Boolean(first);
};
