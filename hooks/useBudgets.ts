"use client";

import { useEffect, useState } from "react";
import { Budget } from "@/types";
import { defaultBudgets } from "@/lib/constants";
import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";

export function useBudgets() {
  const [budgets, setBudgets] = useState<Budget[]>(
    isSupabaseConfigured ? [] : defaultBudgets
  );
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);

  const fetchBudgets = async () => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await supabase.from("budgets").select("*");

      if (error) {
        console.error("Error fetching budgets:", error);
      } else if (data && data.length > 0) {
        setBudgets(
          data.map((b: any) => ({
            id: b.id,
            category: b.category,
            limit: Number(b.limit),
            created_at: b.created_at,
          }))
        );
      }
    } catch (err) {
      console.error("Failed to fetch budgets", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgets();
  }, []);

  const addOrUpdateBudget = async (category: string, limit: number) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from("budgets")
        .upsert({ category, limit }, { onConflict: "category" })
        .select()
        .single();

      if (error) {
        console.error("Error upserting budget:", error);
      }
    }

    setBudgets((prev) => {
      const existingIdx = prev.findIndex(
        (b) => b.category.toLowerCase() === category.toLowerCase()
      );
      if (existingIdx >= 0) {
        const copy = [...prev];
        copy[existingIdx] = { ...copy[existingIdx], limit };
        return copy;
      }
      return [...prev, { id: Date.now(), category, limit }];
    });
  };

  const deleteBudget = async (category: string) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from("budgets")
        .delete()
        .eq("category", category);

      if (error) {
        console.error("Error deleting budget:", error);
      }
    }

    setBudgets((prev) =>
      prev.filter((b) => b.category.toLowerCase() !== category.toLowerCase())
    );
  };

  return {
    budgets,
    loading,
    addOrUpdateBudget,
    deleteBudget,
    refreshBudgets: fetchBudgets,
  };
}
