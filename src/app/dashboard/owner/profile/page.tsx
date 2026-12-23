import { ProfileForm } from "@/features/auth/components/profile-form";
import { currentUsers } from "@/mocks/data";

export default function OwnerProfilePage() {
  return <ProfileForm user={currentUsers.OWNER} />;
}
