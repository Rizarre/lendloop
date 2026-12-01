import { literalUnion } from "../../lib/validators";
import { USER_ROLES } from "./constants";

export const userRoleValidator = literalUnion(USER_ROLES);
