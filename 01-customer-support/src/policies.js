// Kept apart from prompt wording so support staff can change policy without touching code logic.
export const POLICIES = [
  { id: "RETURNS", text: "Returns are accepted within seven days of delivery." },
  { id: "REFUNDS", text: "Refunds take five to seven business days after approval." },
  { id: "DAMAGED", text: "Damaged products are eligible for replacement after verification." },
  { id: "CANCELLATION", text: "Orders may be cancelled only before shipment." },
];

export const TONES = {
  professional: "Courteous, clear and businesslike. No slang, no exclamation marks.",
  friendly: "Warm and conversational, as a helpful person would talk, while staying respectful.",
  apologetic: "Lead with a sincere apology for the inconvenience and acknowledge the customer's frustration.",
};
