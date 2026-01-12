import { redirect } from "next/navigation";

export default function Page() {
  redirect("/user/my-messages/buyer");
  return null;
}