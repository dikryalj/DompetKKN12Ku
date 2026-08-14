"use client";

import { useEffect, useState } from "react";
import { Category } from "@/types";
import { defaultCategories } from "@/lib/constants";
import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>(
    isSupabaseConfigured ? [] : defaultCategories
  );
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);

  const fetchCategories = async () => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .order("name", { ascending: true });

      if (error) {
        console.error("Error fetching categories:", error);
        // Fallback to defaults if table doesn't exist yet
        setCategories(defaultCategories);
      } else if (data) {
        if (data.length === 0) {
          setCategories(defaultCategories);
        } else {
          setCategories(
            data.map((c: any) => ({
              id: c.id,
              name: c.name,
              type: c.type as 'income' | 'expense' | 'both',
              icon: c.icon || 'ph-tag',
              color: c.color,
              created_at: c.created_at,
            }))
          );
        }
      }
    } catch (err) {
      console.error("Failed to fetch categories:", err);
      setCategories(defaultCategories);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const addCategory = async (name: string, type: Category['type'], icon: string, color?: string): Promise<Category | null> => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from("categories")
        .insert([{ name: name.trim(), type, icon, color: color || '#FFE600' }])
        .select()
        .single();

      if (error) {
        console.error("Error inserting category:", error);
        if (error.code === '23505') {
          throw new Error(`Kategori "${name}" sudah ada!`);
        }
        throw new Error("Gagal menyimpan kategori.");
      }

      const created: Category = {
        id: data.id,
        name: data.name,
        type: data.type,
        icon: data.icon,
        color: data.color,
        created_at: data.created_at,
      };
      setCategories(prev => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
      return created;
    }

    // Offline fallback
    const created: Category = {
      id: Date.now(),
      name: name.trim(),
      type,
      icon,
      color: color || '#FFE600',
    };
    setCategories(prev => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
    return created;
  };

  const updateCategory = async (id: number, fields: Partial<Pick<Category, 'name' | 'type' | 'icon' | 'color'>>) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from("categories")
        .update({ ...fields })
        .eq("id", id);

      if (error) {
        console.error("Error updating category:", error);
        throw new Error("Gagal memperbarui kategori.");
      }
    }

    setCategories(prev =>
      prev.map(c => (c.id === id ? { ...c, ...fields } : c))
        .sort((a, b) => a.name.localeCompare(b.name))
    );
  };

  const deleteCategory = async (id: number) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from("categories")
        .delete()
        .eq("id", id);

      if (error) {
        console.error("Error deleting category:", error);
        throw new Error("Gagal menghapus kategori.");
      }
    }

    setCategories(prev => prev.filter(c => c.id !== id));
  };

  // Derived lists for dropdowns
  const expenseCategories = categories.filter(c => c.type === 'expense' || c.type === 'both');
  const incomeCategories  = categories.filter(c => c.type === 'income'  || c.type === 'both');

  const getCategoryByName = (name: string) =>
    categories.find(c => c.name.toLowerCase() === name.toLowerCase());

  const getIconForCategory = (name: string): string =>
    getCategoryByName(name)?.icon ?? 'ph-tag';

  return {
    categories,
    expenseCategories,
    incomeCategories,
    loading,
    addCategory,
    updateCategory,
    deleteCategory,
    refreshCategories: fetchCategories,
    getCategoryByName,
    getIconForCategory,
  };
}
