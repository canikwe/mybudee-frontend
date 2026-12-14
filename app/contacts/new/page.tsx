"use client";

import ContactForm from "@/src/components/ContactForm";
import { RequireUser } from "@/src/routes/guards";

export default function NewContactPage() {
  return (
    <RequireUser>
      <ContactForm />
    </RequireUser>
  );
}
