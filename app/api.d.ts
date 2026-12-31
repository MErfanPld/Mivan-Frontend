export type Entry = {
  id: string;
  module: string;
  en: string;
  ar: string;
  fr: string;
  ru: string;
  status: "draft" | "published" | "archived" | "new" | "assigned" | "closed";
  fields: string;
  asset: string;
  version?: number;
  updatedAt?: string;
  createdAt?: string;
};
export type Inquiry = {
  name: string;
  email: string;
  message: string;
  topic: "contact" | "trade" | "distribution";
  language: "en" | "ar" | "fr" | "ru";
  tradeDetails?: {companyName:string;position:string;countryMarket:string;businessType:string;phoneNumber:string;estimatedOrderQuantity:string;productId:string;skuId:string};
};
export type Session = { id:string; email:string; permissions:string[]; roles:string[]; access:Record<string, string[]> };
export type Listing = { count:number; results:Entry[] };
export type ListOptions = { page?:number; pageSize?:number; search?:string; ordering?:string; status?:string; signal?:AbortSignal };
export class ApiError extends Error { status:number; fields:Record<string,string[]> | null; constructor(status:number,detail:string,fields?:Record<string,string[]>|null); }
export interface Client {
  csrf():Promise<void>;
  session(signal?:AbortSignal):Promise<Session>;
  login(email:string,password:string):Promise<Session>;
  logout():Promise<void>;
  list(module?:string, options?:ListOptions):Promise<Listing>;
  get(id:string,module:string,signal?:AbortSignal):Promise<Entry>;
  save(row:Entry):Promise<Entry>;
  transition(row:Entry,action:"publish"|"unpublish"):Promise<Entry>;
  remove(row:Entry):Promise<void>;
  upload(file:File,en:string,ar:string,fr?:string,ru?:string):Promise<Entry>;
  inquire(data:Inquiry):Promise<{id:string}>;
  overview(allowed:string[],signal?:AbortSignal):Promise<{counts:Record<string,number>;rows:Entry[];statusCounts:{draft:number;published:number}}>;
  search(term:string,allowed:string[],signal?:AbortSignal):Promise<Entry[]>;
}
export const api: Client;
export const groups:string[];
export const GRANTS:string[];
export function accountModule(module:string):boolean;
export function editorialModule(module:string):boolean;
export function allowedModules(permissions:string[],access?:Record<string,string[]>|null):string[];
