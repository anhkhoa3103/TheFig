import { cafeLoader } from "../loader";
import { cafeMeta } from "../meta";
import { CafePage } from "../page";

export const loader = () => cafeLoader("vi");
export const meta = cafeMeta;
export default CafePage;
