// A meeting or call with a friend, as the API's EncounterSerializer sends it.
export interface Encounter {
  id: number;
  contact_id: number;
  // The reminder the encounter was logged from, if any.
  reminder_id: number | null;
  // Past tense: the API conjugates the verb it's given ("call" → "called").
  verb: string;
  details: string | null;
  // 1 to 5 hearts.
  rating: number;
  // "YYYY-MM-DD"
  date: string;
}

// The fields the encounter form sends to create one.
export interface EncounterParams {
  contact_id: number;
  // Undefined when the user leaves it empty; the API then responds 500 (a known backend defect).
  verb?: string;
  details: string;
  rating: number;
  date: string;
  reminder_id?: number;
}
