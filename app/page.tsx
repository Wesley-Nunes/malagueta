import { redirect } from "next/navigation";
import { DEMO_RECIPE_SLUG } from "@/lib/recipes";

export default function Home(): never {
  redirect(`/meals/${DEMO_RECIPE_SLUG}`);
}
