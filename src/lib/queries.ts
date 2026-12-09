import { queryOptions } from "@tanstack/react-query";
import { getProfile, getRecipe, listRecipes } from "./recipes.functions";

export const profileQuery = () => queryOptions({ queryKey: ["profile"], queryFn: () => getProfile() });
export const recipesQuery = () => queryOptions({ queryKey: ["recipes"], queryFn: () => listRecipes() });
export const recipeQuery = (id: string) => queryOptions({ queryKey: ["recipe", id], queryFn: () => getRecipe({ data: { id } }) });
