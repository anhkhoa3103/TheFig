import { toLocalPhone } from "./format";

export const zaloUrl = (zalo: string) => `https://zalo.me/${toLocalPhone(zalo)}`;
export const telUrl = (phone: string) => `tel:${toLocalPhone(phone)}`;
