import { redirect } from "next/navigation";

export default function LegacyMonetizationRedirect() {
  redirect("/subscription");
}
