import { Login } from "@/features/admin/login";
import { publicSchoolApi } from "@/lib/school-api";

export const metadata = { title: "Admin Login" };

export default function LoginPage() {
  return <Login available={Boolean(publicSchoolApi)} />;
}
