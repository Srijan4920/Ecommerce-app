// The little "1 Delivery address → 2 Review & place order" indicator at the top of checkout.
//
// Props:
//   step - the current step (1 or 2)

const STEPS = ["Delivery address", "Review & place order"];

export default function CheckoutSteps({ step }) {
  return (
    <ol className="co-steps" aria-label="Checkout progress">
      {STEPS.map((label, i) => {
        const number = i + 1;
        const state = number < step ? "done" : number === step ? "current" : "";
        return (
          <li key={label} className={state} aria-current={number === step ? "step" : undefined}>
            <span className="co-dot">{number < step ? "✓" : number}</span>
            {label}
          </li>
        );
      })}
    </ol>
  );
}
