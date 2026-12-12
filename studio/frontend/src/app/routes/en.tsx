import { cafeLoader } from "../loader";
import { cafeMeta } from "../meta";
import { CafePage } from "../page";

export const loader = () => cafeLoader("en");
export const meta = cafeMeta;
export default CafePage;
