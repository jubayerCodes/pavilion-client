import { ProfileForm } from "@/features/auth/components/profile-form";
import { currentUsers } from "@/mocks/data";

export default function PlayerProfilePage() {
  return <ProfileForm user={currentUsers.PLAYER} />;
}
