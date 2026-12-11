import { Encounter } from "./Encounter.model";

export interface Contact {
  id: number;
  name: string;
  avatar: string;
  kind: string;
  details: string;
  first_name: string;
  last_name: string;
  user_id: number;
  encounters: Encounter[];
  created_at: Date;
  updated_at: Date;
}

// The body the API takes to create or update a contact.
export interface ContactParams {
  contact: {
    id?: number;
    first_name: string;
    last_name: string;
    avatar?: string;
    kind: string;
    details: string;
    user_id?: number;
  };
}
