/** Turns a bag and the customer's details into the email the shop receives. No imports, so it can be tested on its own. */
export type OrderLine = { slug: string; name: string; option: string | null; quantity: number; price: string; preOrder: boolean };
export type Customer = { name: string; contact: string; suburb: string; note: string };
export type Problems = Partial<Record<keyof Customer, string>>;

const isEmail = (contact: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
const isPhone = (contact: string) => /^[+()\d\s-]+$/.test(contact) && contact.replace(/\D/g, "").length >= 8;

export function checkCustomer({ name, contact, suburb }: Customer): Problems {
  const problems: Problems = {};
  if (!name.trim()) problems.name = "Enter your name.";
  if (!isEmail(contact.trim()) && !isPhone(contact.trim())) problems.contact = "Enter an email like name@example.com, or a phone number with its area code.";
  if (!suburb.trim()) problems.suburb = "Enter your suburb and postcode.";
  return problems;
}

/** Leaves out letters and numbers that are easy to mix up when read aloud. */
export function newReference(random: () => number = Math.random) {
  const letters = "ACDEFGHJKMNPQRTUVWXY34679";
  return Array.from({ length: 6 }, () => letters[Math.floor(random() * letters.length)]).join("");
}

export function orderEmail(reference: string, lines: OrderLine[], total: string, customer: Customer) {
  const contact = customer.contact.trim();
  // One line only, so a name cannot add extra lines to the subject.
  const name = customer.name.replace(/\s+/g, " ").trim();
  const items = lines.map((line) =>
    [
      `${line.quantity} x ${line.name}${line.option ? `, ${line.option}` : ""}`,
      `   ${line.price} each${line.preOrder ? ", pre-order" : ""} (${line.slug})`,
    ].join("\n"),
  );
  return {
    subject: `Order request ${reference} from ${name}`,
    replyTo: isEmail(contact) ? contact : undefined,
    message: [
      `Order request ${reference}`,
      items.join("\n"),
      `Total before delivery: ${total}`,
      `Name: ${name}\nContact: ${contact}\nSuburb: ${customer.suburb.trim()}\nNote: ${customer.note.trim() || "None"}`,
      "Not paid. Check stock and prices, then reply with the delivery cost and how to pay.",
    ].join("\n\n"),
  };
}
