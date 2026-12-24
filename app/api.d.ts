export type Entry = {
  id: string;
  module: string;
  en: string;
  ar: string;
  status: "draft" | "published";
  fields: string;
  asset: string;
};
export type Inquiry = {
  name: string;
  email: string;
  message: string;
  topic: "contact" | "trade" | "distribution";
  language: "en" | "ar";
};
export interface Client {
  list(): Promise<Entry[]>;
  save(row: Entry): Promise<Entry>;
  remove(id: string): Promise<void>;
  inquire(data: Inquiry): Promise<Entry>;
}
export const api: Client;
export const groups: string[];
