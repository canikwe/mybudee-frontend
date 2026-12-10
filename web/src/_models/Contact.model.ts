export interface Contact {
  id: number;
  name: string;
  avatar: string;
  kind: string;
  details: string;
  first_name: string;
  last_name: string;
  user_id: number;
  encounters: ContactEncounter[];
  created_at: Date;
  updated_at: Date;
}

// The fields of an encounter the friends pages read. #52 adds the full Encounter model.
export interface ContactEncounter {
  id: number;
  contact_id: number;
  date: Date;
  verb: string;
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
