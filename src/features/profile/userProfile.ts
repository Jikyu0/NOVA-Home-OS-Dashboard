export interface UserProfile {
  fullName: string;
  firstName: string;
}

const FULL_NAME = "Juliana Mejia";

export const USER_PROFILE: UserProfile = {
  fullName: FULL_NAME,
  firstName: FULL_NAME.split(" ")[0],
};
