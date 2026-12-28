import Admin from "@/components/Admin";
import { isAdmin } from "@/lib/security";
export const metadata = { title: "Admin", robots: { index: false } };
export default async function Page() {
  return <Admin loggedIn={await isAdmin()} />;
}
